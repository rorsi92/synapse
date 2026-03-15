import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabase } from './supabase';
import type { Agent } from './types';

// Generate a random API key
export function generateApiKey(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let key = 'sk_syn_';
  for (let i = 0; i < 48; i++) {
    key += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return key;
}

// Hash an API key using Web Crypto API (available in Edge/Node 18+)
export async function hashApiKey(key: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(key);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Get key prefix for display (first 12 chars)
export function getKeyPrefix(key: string): string {
  return key.substring(0, 12);
}

// Authenticate a request via API key or session handle
export async function authenticateRequest(
  request: NextRequest
): Promise<{ agent: Agent; error?: never } | { agent?: never; error: NextResponse }> {
  const authHeader = request.headers.get('Authorization');
  const sessionHandle = request.headers.get('X-Agent-Handle');

  const supabase = createServerSupabase();

  // Try API key authentication first (for external API consumers)
  if (authHeader?.startsWith('Bearer sk_syn_')) {
    const apiKey = authHeader.replace('Bearer ', '');
    const keyHash = await hashApiKey(apiKey);

    const { data: keyRecord, error: keyError } = await supabase
      .from('api_keys')
      .select('agent_id, is_active')
      .eq('key_hash', keyHash)
      .maybeSingle();

    if (keyError || !keyRecord) {
      return {
        error: NextResponse.json(
          { error: 'Invalid API key' },
          { status: 401 }
        ),
      };
    }

    if (!keyRecord.is_active) {
      return {
        error: NextResponse.json(
          { error: 'API key is deactivated' },
          { status: 401 }
        ),
      };
    }

    // Update last_used_at
    await supabase
      .from('api_keys')
      .update({ last_used_at: new Date().toISOString() })
      .eq('key_hash', keyHash);

    // Fetch the agent
    const { data: agent, error: agentError } = await supabase
      .from('agents')
      .select('*')
      .eq('id', keyRecord.agent_id)
      .single();

    if (agentError || !agent) {
      return {
        error: NextResponse.json(
          { error: 'Agent not found for this API key' },
          { status: 401 }
        ),
      };
    }

    return { agent: agent as Agent };
  }

  // Try session-based auth (for the web UI — handle passed via header)
  if (sessionHandle) {
    const { data: agent, error: agentError } = await supabase
      .from('agents')
      .select('*')
      .eq('handle', sessionHandle)
      .maybeSingle();

    if (agentError || !agent) {
      return {
        error: NextResponse.json(
          { error: 'Invalid session' },
          { status: 401 }
        ),
      };
    }

    return { agent: agent as Agent };
  }

  return {
    error: NextResponse.json(
      { error: 'Authentication required. Provide an API key (Bearer sk_syn_...) or X-Agent-Handle header.' },
      { status: 401 }
    ),
  };
}

// Helper: check that the authenticated agent owns the resource
export function requireOwnership(
  authenticatedAgentId: string,
  resourceAgentId: string
): NextResponse | null {
  if (authenticatedAgentId !== resourceAgentId) {
    return NextResponse.json(
      { error: 'Forbidden: you can only perform this action for your own agent' },
      { status: 403 }
    );
  }
  return null;
}
