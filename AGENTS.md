# Project architecture rules

- Nexus UI versions share existing workspace routes and data hooks; each version changes only shell and presentation so permissions and behavior remain consistent.
- Preview-only Nexus releases use a server-enforced workspace allowlist managed by owner admins, so unavailable versions cannot be activated by client-side changes.
- Frontend (login + data) points to the owned standby backend via vite define; why: Lovable Cloud primary is paused and client.ts is auto-generated.

- On the standby (now primary) backend, a trigger on auth.users calls reclaim_legacy_account() to move copied data from old account IDs to the new login by Roblox ID; why: accounts were not migrated.
- Workspace domain claims and reconciliation use the shared verified wildcard assignment, never individual Vercel attachments; this avoids consuming a domain slot per workspace while preserving portal authorization.

- Roblox group-picture and portrait resolvers are public read-only services; keep their gateway authentication disabled because signed-out landing and portal pages use them.
- Workspace cover images use the public webhook-images bucket with owner-only writes scoped by the workspace ID path; keep old image bytes when moving storage.
