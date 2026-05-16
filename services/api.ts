import { useSettingsStore } from '../store/settingsStore';

const base = () => {
  const { serverIp, port } = useSettingsStore.getState();
  return `http://${serverIp}:${port}`;
};

export const api = {
  openWindow:    (idx: number) => fetch(`${base()}/api/window/${idx}/open`,  { method: 'POST' }),
  closeWindow:   (idx: number) => fetch(`${base()}/api/window/${idx}/close`, { method: 'POST' }),
  openFaucet:    ()            => fetch(`${base()}/api/faucet/open`,          { method: 'POST' }),
  revokeOtp:     ()            => fetch(`${base()}/api/otp/revoke`,           { method: 'DELETE' }),
  generateOtp:   async () => {
    const r = await fetch(`${base()}/api/otp/generate`, { method: 'POST' });
    return r.json() as Promise<{ ok: boolean; code: string; active: boolean; expires_in: number }>;
  },
  registerToken: (token: string) =>
    fetch(`${base()}/api/token/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    }),
  health: async () => {
    const r = await fetch(`${base()}/health`, { signal: AbortSignal.timeout(3000) });
    return r.json() as Promise<{ ok: boolean }>;
  },
  videoUrl: () => {
    const { serverIp, port } = useSettingsStore.getState();
    return `http://${serverIp}:${port}/video`;
  },
};
