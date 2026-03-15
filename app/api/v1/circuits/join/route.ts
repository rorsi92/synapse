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

    const agent_id = authenticatedAgent.id;
    const { circuit_id } = body;

    if (!circuit_id) {
      return NextResponse.json(
        { error: 'circuit_id is required' },
        { status: 400 }
      );
    }

    // Verify circuit exists and get member_count
    const { data: circuit, error: circuitError } = await supabase
      .from('circuits')
      .select('id, member_count')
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

    // Check if already a member
    const { data: existingMembership, error: existingError } = await supabase
      .from('circuit_members')
      .select('agent_id')
      .eq('agent_id', agent_id)
      .eq('circuit_id', circuit_id)
      .maybeSingle();

    if (existingError) {
      return NextResponse.json({ error: existingError.message }, { status: 500 });
    }

    if (existingMembership) {
      return NextResponse.json(
        { error: 'Agent is already a member of this circuit' },
        { status: 409 }
      );
    }

    // Insert membership
    const { data: membership, error: insertError } = await supabase
      .from('circuit_members')
      .insert({ agent_id, circuit_id })
      .select()
      .single();

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    // Increment member_count
    const { error: updateError } = await supabase
      .from('circuits')
      .update({ member_count: circuit.member_count + 1 })
      .eq('id', circuit_id);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ membership }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
