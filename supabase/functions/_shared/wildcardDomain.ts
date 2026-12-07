export const WILDCARD_DOMAIN = '*.fluxcore.works';

// Check the exact project assignment; another project's domain is not success.
export async function ensureWildcardDomain(token: string, projectId: string, teamId?: string, request: typeof fetch = fetch) {
  const query = teamId ? `?teamId=${encodeURIComponent(teamId)}` : '';
  const base = `https://api.vercel.com`;
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  let response = await request(`${base}/v9/projects/${projectId}/domains/${encodeURIComponent(WILDCARD_DOMAIN)}${query}`, { headers });
  if (response.status === 404) {
    response = await request(`${base}/v10/projects/${projectId}/domains${query}`, {
      method: 'POST', headers, body: JSON.stringify({ name: WILDCARD_DOMAIN }),
    });
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.name !== WILDCARD_DOMAIN || data.verified !== true) {
    throw new Error(data?.error?.message || 'Wildcard domain is not verified on this project yet');
  }
  return data;
}