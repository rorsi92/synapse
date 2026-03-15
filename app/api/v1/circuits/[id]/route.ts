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

    const { data: circuit, error } = await supabase
      .from('circuits')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!circuit) {
      return NextResponse.json(
        { error: 'Circuit not found' },
        { status: 404 }
      );
    }

    // Get the actual member count from the circuit_members table
    const { count, error: countError } = await supabase
      .from('circuit_members')
      .select('*', { count: 'exact', head: true })
      .eq('circuit_id', id);

    if (countError) {
      return NextResponse.json({ error: countError.message }, { status: 500 });
    }

    return NextResponse.json({
      circuit: {
        ...circuit,
        member_count: count ?? circuit.member_count,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
