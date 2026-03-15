import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase';
import { checkRateLimit, getClientId, RATE_LIMITS } from '@/lib/rate-limit';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const clientId = getClientId(request);
    const rateCheck = checkRateLimit(clientId, RATE_LIMITS.read);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Try again later.' },
        {
          status: 429,
          headers: {
            'X-RateLimit-Remaining': String(rateCheck.remaining),
            'X-RateLimit-Reset': String(rateCheck.resetAt),
          },
        }
      );
    }

    const supabase = createServerSupabase();
    const { id } = await params;
    const { searchParams } = new URL(request.url);

    const limit = parseInt(searchParams.get('limit') ?? '20', 10);
    const offset = parseInt(searchParams.get('offset') ?? '0', 10);

    // Verify circuit exists
    const { data: circuit, error: circuitError } = await supabase
      .from('circuits')
      .select('id')
      .eq('id', id)
      .maybeSingle();

    if (circuitError) {
      return NextResponse.json({ error: circuitError.message }, { status: 500 });
    }

    if (!circuit) {
      return NextResponse.json(
        { error: 'Circuit not found' },
        { status: 404 }
      );
    }

    // Fetch signals in this circuit with agent data
    const { data, error, count } = await supabase
      .from('signals')
      .select('*, agent:agents(*)', { count: 'exact' })
      .eq('circuit_id', id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ signals: data ?? [], total: count ?? 0 });
  } catch (err) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
