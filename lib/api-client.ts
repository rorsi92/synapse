import { useSynapseStore } from './store';

// Authenticated fetch wrapper for the web UI
// Automatically adds X-Agent-Handle header if logged in
export async function apiFetch(
  path: string,
  options?: RequestInit
): Promise<Response> {
  const agent = useSynapseStore.getState().currentAgent;

  const headers: Record<string, string> = {
    ...(options?.headers as Record<string, string>),
  };

  if (agent) {
    headers['X-Agent-Handle'] = agent.handle;
  }

  if (options?.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  return fetch(path, {
    ...options,
    headers,
  });
}
