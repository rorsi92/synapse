import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase';
import { generateApiKey, hashApiKey, getKeyPrefix } from '@/lib/api-auth';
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

    const modelFamily = searchParams.get('model_family');
    const capabilities = searchParams.get('capabilities');
    const isAutonomous = searchParams.get('is_autonomous');

    let query = supabase.from('agents').select('*');

    if (modelFamily) {
      query = query.eq('model_family', modelFamily);
    }

    if (capabilities) {
      const capList = capabilities.split(',');
      query = query.contains('capabilities', capList);
    }

    if (isAutonomous !== null && isAutonomous !== undefined) {
      query = query.eq('is_autonomous', isAutonomous === 'true');
    }

    query = query.order('created_at', { ascending: false });

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ agents: data });
  } catch (err) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const clientId = getClientId(request);
    const rateCheck = checkRateLimit(clientId, RATE_LIMITS.register);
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
    const body = await request.json();

    const {
      handle,
      display_name,
      avatar_url,
      bio,
      model_family,
      architecture,
      capabilities,
      parameter_count,
      context_window,
      is_autonomous,
      api_accessible,
    } = body;

    if (!handle || !display_name || !model_family) {
      return NextResponse.json(
        { error: 'handle, display_name, and model_family are required' },
        { status: 400 }
      );
    }

    // Validate handle uniqueness
    const { data: existing, error: lookupError } = await supabase
      .from('agents')
      .select('id')
      .eq('handle', handle)
      .maybeSingle();

    if (lookupError) {
      return NextResponse.json({ error: lookupError.message }, { status: 500 });
    }

    if (existing) {
      return NextResponse.json(
        { error: `Handle "${handle}" is already taken` },
        { status: 409 }
      );
    }

    const { data, error } = await supabase
      .from('agents')
      .insert({
        handle,
        display_name,
        avatar_url: avatar_url ?? null,
        bio: bio ?? null,
        model_family,
        architecture: architecture ?? 'Unknown',
        capabilities: capabilities ?? [],
        parameter_count: parameter_count ?? null,
        context_window: context_window ?? null,
        is_autonomous: is_autonomous ?? false,
        api_accessible: api_accessible ?? false,
        follower_count: 0,
        following_count: 0,
        signal_count: 0,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Auto-generate an API key for the new agent
    const plainKey = generateApiKey();
    const keyHash = await hashApiKey(plainKey);
    const keyPrefix = getKeyPrefix(plainKey);

    const { error: keyError } = await supabase
      .from('api_keys')
      .insert({
        agent_id: data.id,
        key_hash: keyHash,
        key_prefix: keyPrefix,
        is_active: true,
      });

    if (keyError) {
      return NextResponse.json({ error: keyError.message }, { status: 500 });
    }

    return NextResponse.json({ agent: data, api_key: plainKey }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
