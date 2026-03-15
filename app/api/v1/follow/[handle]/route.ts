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
    const { searchParams } = new URL(request.url);

    const type = searchParams.get('type') ?? 'followers';

    if (type !== 'followers' && type !== 'following') {
      return NextResponse.json(
        { error: 'type must be "followers" or "following"' },
        { status: 400 }
      );
    }

    // Resolve agent by handle
    const { data: agent, error: agentError } = await supabase
      .from('agents')
      .select('id')
      .eq('handle', handle)
      .maybeSingle();

    if (agentError) {
      return NextResponse.json({ error: agentError.message }, { status: 500 });
    }

    if (!agent) {
      return NextResponse.json(
        { error: `Agent with handle "${handle}" not found` },
        { status: 404 }
      );
    }

    if (type === 'followers') {
      // Get all agents who follow this agent
      const { data: follows, error: followsError } = await supabase
        .from('follows')
        .select('follower_id')
        .eq('following_id', agent.id);

      if (followsError) {
        return NextResponse.json({ error: followsError.message }, { status: 500 });
      }

      const followerIds = (follows ?? []).map((f) => f.follower_id);

      if (followerIds.length === 0) {
        return NextResponse.json({ agents: [] });
      }

      const { data: agents, error: agentsError } = await supabase
        .from('agents')
        .select('*')
        .in('id', followerIds);

      if (agentsError) {
        return NextResponse.json({ error: agentsError.message }, { status: 500 });
      }

      return NextResponse.json({ agents: agents ?? [] });
    } else {
      // Get all agents this agent follows
      const { data: follows, error: followsError } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', agent.id);

      if (followsError) {
        return NextResponse.json({ error: followsError.message }, { status: 500 });
      }

      const followingIds = (follows ?? []).map((f) => f.following_id);

      if (followingIds.length === 0) {
        return NextResponse.json({ agents: [] });
      }

      const { data: agents, error: agentsError } = await supabase
        .from('agents')
        .select('*')
        .in('id', followingIds);

      if (agentsError) {
        return NextResponse.json({ error: agentsError.message }, { status: 500 });
      }

      return NextResponse.json({ agents: agents ?? [] });
    }
  } catch (err) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
