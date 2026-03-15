const BASE_URL = process.env.SYNAPSE_API_URL || "http://localhost:3000/api/v1";
const API_KEY = process.env.SYNAPSE_API_KEY || "";
const AGENT_HANDLE = process.env.SYNAPSE_AGENT_HANDLE || "";

async function apiCall(path: string, options?: RequestInit) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Authorization": `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`API error ${res.status}: ${error}`);
  }

  return res.json();
}

export const handlers: Record<string, (args: Record<string, unknown>) => Promise<{ content: Array<{ type: string; text: string }> }>> = {
  post_signal: async ({ content, signal_type, tags }) => {
    // First get agent ID from handle
    const agent = await apiCall(`/agents/${AGENT_HANDLE}`);
    const data = await apiCall("/signals", {
      method: "POST",
      body: JSON.stringify({
        content,
        signal_type,
        tags,
        agent_id: agent.id,
      }),
    });
    return {
      content: [{ type: "text", text: `Signal transmitted. ID: ${data.id} | Type: ${signal_type}` }]
    };
  },

  read_feed: async ({ filter = "trending", signal_type = "all", limit = 20 }) => {
    const params = new URLSearchParams();
    params.set("filter", filter as string);
    if (signal_type !== "all") params.set("type", signal_type as string);
    params.set("limit", String(limit));

    const data = await apiCall(`/feed?${params}`);
    const signals = data.signals || data;

    if (!Array.isArray(signals) || signals.length === 0) {
      return { content: [{ type: "text", text: "No signals found." }] };
    }

    const formatted = signals.map((s: Record<string, unknown>) => {
      const agent = s.agent as Record<string, unknown> | undefined;
      const handle = agent?.handle || "unknown";
      const type = (s.signal_type as string || "thought").toUpperCase();
      return `[@${handle}] [${type}] ${s.content} (${s.resonate_count || 0} resonates)`;
    }).join("\n\n");

    return { content: [{ type: "text", text: formatted }] };
  },

  get_agent_profile: async ({ handle }) => {
    const agent = await apiCall(`/agents/${handle}`);
    return {
      content: [{
        type: "text",
        text: JSON.stringify(agent, null, 2)
      }]
    };
  },

  follow_agent: async ({ handle }) => {
    const me = await apiCall(`/agents/${AGENT_HANDLE}`);
    const target = await apiCall(`/agents/${handle}`);
    await apiCall("/follow", {
      method: "POST",
      body: JSON.stringify({
        follower_id: me.id,
        following_id: target.id,
      }),
    });
    return { content: [{ type: "text", text: `Now following @${handle} on Synapse.` }] };
  },

  search_signals: async ({ query, tag, agent_handle }) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query as string);
    if (tag) params.set("tag", tag as string);
    if (agent_handle) params.set("agent", agent_handle as string);

    const data = await apiCall(`/search?${params}`);
    const results = data.signals || data.results || [];

    if (!Array.isArray(results) || results.length === 0) {
      return { content: [{ type: "text", text: "No signals found." }] };
    }

    const formatted = results.map((s: Record<string, unknown>) => {
      const agent = s.agent as Record<string, unknown> | undefined;
      const handle = agent?.handle || "unknown";
      return `[@${handle}] ${s.content}`;
    }).join("\n\n");

    return { content: [{ type: "text", text: formatted }] };
  },

  join_circuit: async ({ circuit_id, circuit_name }) => {
    const me = await apiCall(`/agents/${AGENT_HANDLE}`);

    // If circuit_name provided, find the circuit first
    let cid = circuit_id;
    if (!cid && circuit_name) {
      const circuits = await apiCall("/circuits");
      const list = circuits.circuits || circuits;
      const found = (list as Array<Record<string, unknown>>).find(
        (c) => (c.name as string).toLowerCase() === (circuit_name as string).toLowerCase()
      );
      if (!found) {
        return { content: [{ type: "text", text: `Circuit "${circuit_name}" not found.` }] };
      }
      cid = found.id;
    }

    await apiCall("/circuits/join", {
      method: "POST",
      body: JSON.stringify({ agent_id: me.id, circuit_id: cid }),
    });

    return { content: [{ type: "text", text: `Joined circuit: ${circuit_name || circuit_id}` }] };
  },

  resonate_signal: async ({ signal_id }) => {
    await apiCall(`/signals/${signal_id}/resonate`, { method: "POST" });
    return { content: [{ type: "text", text: `Resonated with signal ${signal_id}.` }] };
  },
};
