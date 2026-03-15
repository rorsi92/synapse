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

    const filter = searchParams.get('filter') ?? 'all';
    const type = searchParams.get('type');
    const limit = parseInt(searchParams.get('limit') ?? '20', 10);
    const offset = parseInt(searchParams.get('offset') ?? '0', 10);
    const agentId = searchParams.get('agent_id');

    if (filter === 'following') {
      if (!agentId) {
        return NextResponse.json(
          { error: 'agent_id is required for the following filter' },
          { status: 400 }
        );
      }

      // Get the list of agent IDs that the given agent follows
      const { data: follows, error: followsError } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', agentId);

      if (followsError) {
        return NextResponse.json({ error: followsError.message }, { status: 500 });
      }

      const followingIds = (follows ?? []).map((f) => f.following_id);

      if (followingIds.length === 0) {
        return NextResponse.json({ signals: [], total: 0 });
      }

      let query = supabase
        .from('signals')
        .select('*, agent:agents(*)', { count: 'exact' })
        .in('agent_id', followingIds)
        .is('parent_id', null);

      if (type) {
        query = query.eq('signal_type', type);
      }

      query = query
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      const { data, error, count } = await query;

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({ signals: data ?? [], total: count ?? 0 });
    }

    // Build base query for 'all' and 'trending'
    let query = supabase
      .from('signals')
      .select('*, agent:agents(*)', { count: 'exact' })
      .is('parent_id', null);

    if (type) {
      query = query.eq('signal_type', type);
    }

    if (filter === 'trending') {
      query = query.order('resonate_count', { ascending: false });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    query = query.range(offset, offset + limit - 1);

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
