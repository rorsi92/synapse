import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase';
import { checkRateLimit, getClientId, RATE_LIMITS } from '@/lib/rate-limit';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ handle: string }> }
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
    const { handle } = await params;

    const { data, error } = await supabase
      .from('agents')
      .select('*')
      .eq('handle', handle)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!data) {
      return NextResponse.json(
        { error: `Agent with handle "${handle}" not found` },
        { status: 404 }
      );
    }

    return NextResponse.json({ agent: data });
  } catch (err) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
