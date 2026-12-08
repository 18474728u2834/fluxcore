import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { RobloxAvatar } from './RobloxAvatar';

afterEach(() => { cleanup(); localStorage.clear(); vi.unstubAllGlobals(); });

it('re-resolves an expired cached portrait instead of keeping initials forever', async () => {
  localStorage.setItem('rbx_av_v1:id:987654321', 'https://example.com/expired.png');
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ url: 'https://example.com/fresh.png' }) });
  vi.stubGlobal('fetch', fetchMock);
  render(<RobloxAvatar username="TestPlayer" userId="987654321" />);
  fireEvent.error(screen.getByRole('img', { name: 'TestPlayer' }));
  await waitFor(() => expect(screen.getByRole('img', { name: 'TestPlayer' })).toHaveAttribute('src', 'https://example.com/fresh.png'));
  expect(fetchMock).toHaveBeenCalledTimes(1);
  fireEvent.error(screen.getByRole('img', { name: 'TestPlayer' }));
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
