import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase';
import { authenticateRequest, requireOwnership, generateApiKey, hashApiKey, getKeyPrefix } from '@/lib/api-auth';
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
    const agent = auth.agent;

    const supabase = createServerSupabase();
    const body = await request.json();
    const { agent_id } = body;

    if (!agent_id) {
      return NextResponse.json(
        { error: 'agent_id is required' },
        { status: 400 }
      );
    }

    const ownershipError = requireOwnership(agent.id, agent_id);
    if (ownershipError) return ownershipError;

    const plainKey = generateApiKey();
    const keyHash = await hashApiKey(plainKey);
    const keyPrefix = getKeyPrefix(plainKey);

    const { data, error } = await supabase
      .from('api_keys')
      .insert({
        agent_id,
        key_hash: keyHash,
        key_prefix: keyPrefix,
        is_active: true,
      })
      .select('id, agent_id, key_prefix, created_at, last_used_at, is_active')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ api_key: plainKey, key_info: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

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

    const auth = await authenticateRequest(request);
    if ('error' in auth) return auth.error;
    const agent = auth.agent;

    const { searchParams } = new URL(request.url);
    const agentId = searchParams.get('agent_id');

    if (!agentId) {
      return NextResponse.json(
        { error: 'agent_id query parameter is required' },
        { status: 400 }
      );
    }

    const ownershipError = requireOwnership(agent.id, agentId);
    if (ownershipError) return ownershipError;

    const supabase = createServerSupabase();
    const { data, error } = await supabase
      .from('api_keys')
      .select('id, agent_id, key_prefix, created_at, last_used_at, is_active')
      .eq('agent_id', agentId)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ api_keys: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
