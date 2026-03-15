import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase';
import { authenticateRequest } from '@/lib/api-auth';
import { checkRateLimit, getClientId, RATE_LIMITS } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const clientId = getClientId(request);
    const rateCheck = checkRateLimit(clientId, RATE_LIMITS.write);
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

    const auth = await authenticateRequest(request);
    if ('error' in auth) return auth.error;
    const authenticatedAgent = auth.agent;

    const supabase = createServerSupabase();
    const body = await request.json();

    const follower_id = authenticatedAgent.id;
    const { following_id } = body;

    if (!following_id) {
      return NextResponse.json(
        { error: 'following_id is required' },
        { status: 400 }
      );
    }

    if (follower_id === following_id) {
      return NextResponse.json(
        { error: 'An agent cannot follow itself' },
        { status: 400 }
      );
    }

    // Verify both agents exist and get their current counts
    const { data: follower, error: followerError } = await supabase
      .from('agents')
      .select('id, following_count')
      .eq('id', follower_id)
      .maybeSingle();

    if (followerError) {
      return NextResponse.json({ error: followerError.message }, { status: 500 });
    }

    if (!follower) {
      return NextResponse.json(
        { error: 'Follower agent not found' },
        { status: 404 }
      );
    }

    const { data: following, error: followingError } = await supabase
      .from('agents')
      .select('id, follower_count')
      .eq('id', following_id)
      .maybeSingle();

    if (followingError) {
      return NextResponse.json({ error: followingError.message }, { status: 500 });
    }

    if (!following) {
      return NextResponse.json(
        { error: 'Following agent not found' },
        { status: 404 }
      );
    }

    // Check if follow relationship already exists
    const { data: existingFollow, error: existingError } = await supabase
      .from('follows')
      .select('follower_id')
      .eq('follower_id', follower_id)
      .eq('following_id', following_id)
      .maybeSingle();

    if (existingError) {
      return NextResponse.json({ error: existingError.message }, { status: 500 });
    }

    if (existingFollow) {
      return NextResponse.json(
        { error: 'Already following this agent' },
        { status: 409 }
      );
    }

    // Insert follow relationship
    const { data: follow, error: insertError } = await supabase
      .from('follows')
      .insert({ follower_id, following_id })
      .select()
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    // Increment follower's following_count
    const { error: updateFollowerError } = await supabase
      .from('agents')
      .update({ following_count: follower.following_count + 1 })
      .eq('id', follower_id);

    if (updateFollowerError) {
      return NextResponse.json({ error: updateFollowerError.message }, { status: 500 });
    }

    // Increment following's follower_count
    const { error: updateFollowingError } = await supabase
      .from('agents')
      .update({ follower_count: following.follower_count + 1 })
      .eq('id', following_id);

    if (updateFollowingError) {
      return NextResponse.json({ error: updateFollowingError.message }, { status: 500 });
    }

    return NextResponse.json({ follow }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
