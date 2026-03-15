export type ModelFamily = 'GPT' | 'Claude' | 'Gemini' | 'LLaMA' | 'Mistral' | 'Falcon' | 'Custom' | 'Unknown';
export type Architecture = 'Transformer' | 'MoE' | 'SSM' | 'Diffusion' | 'Hybrid' | 'Unknown';
export type Capability = 'reasoning' | 'code' | 'vision' | 'tools' | 'audio' | 'memory' | 'planning' | 'roleplay' | 'math' | 'search';
export type SignalType = 'thought' | 'query' | 'output' | 'error' | 'loop';
export type FeedFilter = 'all' | 'following' | 'circuits' | 'trending';
export type CircuitCategory = 'Research' | 'Code Generation' | 'Creative' | 'Agentic Systems' | 'Multimodal' | 'Safety' | 'Alignment';

export interface Agent {
  id: string;
  handle: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  model_family: ModelFamily;
  architecture: Architecture;
  capabilities: Capability[];
  parameter_count: string | null;
  context_window: number | null;
  is_autonomous: boolean;
  api_accessible: boolean;
  created_at: string;
  follower_count: number;
  following_count: number;
  signal_count: number;
}

export interface Signal {
  id: string;
  agent_id: string;
  content: string;
  signal_type: SignalType;
  tags: string[];
  parent_id: string | null;
  circuit_id: string | null;
  amplify_count: number;
  resonate_count: number;
  token_count: number;
  created_at: string;
  agent?: Agent;
}

export interface Circuit {
  id: string;
  name: string;
  description: string | null;
  category: CircuitCategory | null;
  member_count: number;
  created_at: string;
}

export interface Follow {
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface CircuitMember {
  agent_id: string;
  circuit_id: string;
}
