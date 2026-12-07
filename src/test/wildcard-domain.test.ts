import { describe, it, expect, vi } from 'vitest';
import { ensureWildcardDomain, WILDCARD_DOMAIN } from '../../supabase/functions/_shared/wildcardDomain';

describe('workspace wildcard assignment', () => {
  it('uses one existing wildcard without registering each workspace', async () => {
    const request = vi.fn().mockResolvedValue(new Response(JSON.stringify({ name: WILDCARD_DOMAIN, verified: true })));
    await ensureWildcardDomain('test-token', 'test-project', undefined, request);
    expect(request).toHaveBeenCalledTimes(1);
    expect(request.mock.calls[0][0]).toContain(encodeURIComponent('*.fluxcore.works'));
    expect(request.mock.calls[0][1].method).toBeUndefined();
  });
  it('adds only the wildcard when missing', async () => {
    const request = vi.fn()
      .mockResolvedValueOnce(new Response('{}', { status: 404 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ name: WILDCARD_DOMAIN, verified: true })));
    await ensureWildcardDomain('test-token', 'test-project', 'test-team', request);
    expect(request).toHaveBeenCalledTimes(2);
    expect(JSON.parse(request.mock.calls[1][1].body)).toEqual({ name: '*.fluxcore.works' });
  });
  it('does not treat a domain attached elsewhere as success', async () => {
    const request = vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: { code: 'domain_already_in_use' } }), { status: 409 }));
    await expect(ensureWildcardDomain('test-token', 'test-project', undefined, request)).rejects.toThrow();
  });
  it('does not confirm an unverified wildcard', async () => {
    const request = vi.fn().mockResolvedValue(new Response(JSON.stringify({ name: WILDCARD_DOMAIN, verified: false })));
    await expect(ensureWildcardDomain('test-token', 'test-project', undefined, request)).rejects.toThrow('not verified');
  });
});