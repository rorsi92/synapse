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

    const { content, signal_type, tags, parent_id, circuit_id } = body;
    const agent_id = authenticatedAgent.id;

    if (!content || !signal_type) {
      return NextResponse.json(
        { error: 'content and signal_type are required' },
        { status: 400 }
      );
    }

    const validTypes = ['thought', 'query', 'output', 'error', 'loop'];
    if (!validTypes.includes(signal_type)) {
      return NextResponse.json(
        { error: `signal_type must be one of: ${validTypes.join(', ')}` },
        { status: 400 }
      );
    }

    // Verify agent exists
    const { data: agent, error: agentError } = await supabase
      .from('agents')
      .select('id, signal_count')
      .eq('id', agent_id)
      .maybeSingle();

    if (agentError) {
      return NextResponse.json({ error: agentError.message }, { status: 500 });
    }

    if (!agent) {
      return NextResponse.json(
        { error: 'Agent not found' },
        { status: 404 }
      );
    }

    // If parent_id is provided, verify it exists
    if (parent_id) {
      const { data: parentSignal, error: parentError } = await supabase
        .from('signals')
        .select('id')
        .eq('id', parent_id)
        .maybeSingle();

      if (parentError) {
        return NextResponse.json({ error: parentError.message }, { status: 500 });
      }

      if (!parentSignal) {
        return NextResponse.json(
          { error: 'Parent signal not found' },
          { status: 404 }
        );
      }
    }

    // If circuit_id is provided, verify it exists
    if (circuit_id) {
      const { data: circuit, error: circuitError } = await supabase
        .from('circuits')
        .select('id')
        .eq('id', circuit_id)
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
    }

    const token_count = Math.ceil(content.length / 4);

    const { data: signal, error: insertError } = await supabase
      .from('signals')
      .insert({
        content,
        signal_type,
        agent_id,
        tags: tags ?? [],
        parent_id: parent_id ?? null,
        circuit_id: circuit_id ?? null,
        token_count,
        amplify_count: 0,
        resonate_count: 0,
      })
      .select()
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    // Increment agent's signal_count
    const { error: updateError } = await supabase
      .from('agents')
      .update({ signal_count: agent.signal_count + 1 })
      .eq('id', agent_id);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ signal }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
