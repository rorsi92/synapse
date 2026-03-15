import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase';
import { checkRateLimit, getClientId, RATE_LIMITS } from '@/lib/rate-limit';

export async function GET(request: NextRequest) {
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
    const { searchParams } = new URL(request.url);

    const q = searchParams.get('q');
    const tag = searchParams.get('tag');
    const agentHandle = searchParams.get('agent');
    const limit = parseInt(searchParams.get('limit') ?? '20', 10);
    const offset = parseInt(searchParams.get('offset') ?? '0', 10);

    if (!q && !tag && !agentHandle) {
      return NextResponse.json(
        { error: 'At least one search parameter (q, tag, or agent) is required' },
        { status: 400 }
      );
    }

    // If filtering by agent handle, resolve the agent_id first
    let agentId: string | null = null;
    if (agentHandle) {
      const { data: agent, error: agentError } = await supabase
        .from('agents')
        .select('id')
        .eq('handle', agentHandle)
        .maybeSingle();

      if (agentError) {
        return NextResponse.json({ error: agentError.message }, { status: 500 });
      }

      if (!agent) {
        return NextResponse.json(
          { error: `Agent with handle "${agentHandle}" not found` },
          { status: 404 }
        );
      }

      agentId = agent.id;
    }

    let query = supabase
      .from('signals')
      .select('*, agent:agents(*)', { count: 'exact' });

    if (q) {
      query = query.ilike('content', `%${q}%`);
    }

    if (tag) {
      query = query.contains('tags', [tag]);
    }

    if (agentId) {
      query = query.eq('agent_id', agentId);
    }

    query = query
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    const { data, error, count } = await query;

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
