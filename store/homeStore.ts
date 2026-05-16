import { create } from 'zustand';
import { useSettingsStore } from './settingsStore';
import { useAlertStore } from './alertStore';

export interface HomeState {
  kitchen:    { gas_ok: boolean; flame_ok: boolean; water_ok: boolean; temperature: number | null; humidity: number | null };
  bathroom:   { gas_ok: boolean; water_ok: boolean; faucet_closed: boolean };
  main_room:  { flame_ok: boolean };
  front_gate: { motion: boolean; led_on: boolean; person_count: number; last_access: any };
  windows:    { window_1_open: boolean; window_2_open: boolean };
  alarms:     { fire: boolean; gas: boolean; water: boolean; reason: string[] };
  otp:        { active: boolean; code: string | null; expires_in: number | null; used: boolean };
  updated_at: number | null;
}

interface StoreState {
  state: HomeState | null;
  connected: boolean;
  lastUpdated: number | null;
  error: string | null;
  fetch: () => Promise<void>;
}

const DEFAULT_STATE: HomeState = {
  kitchen:    { gas_ok: true, flame_ok: true, water_ok: true, temperature: null, humidity: null },
  bathroom:   { gas_ok: true, water_ok: true, faucet_closed: false },
  main_room:  { flame_ok: true },
  front_gate: { motion: false, led_on: false, person_count: 0, last_access: null },
  windows:    { window_1_open: false, window_2_open: false },
  alarms:     { fire: false, gas: false, water: false, reason: [] },
  otp:        { active: false, code: null, expires_in: null, used: false },
  updated_at: null,
};

export const useHomeStore = create<StoreState>((set, get) => ({
  state: null,
  connected: false,
  lastUpdated: null,
  error: null,

  fetch: async () => {
    const { serverIp, port } = useSettingsStore.getState();
    const addAlert = useAlertStore.getState().addAlert;
    const prev = get().state;

    try {
      const r = await fetch(`http://${serverIp}:${port}/api/status`, {
        signal: AbortSignal.timeout(4000),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const data: HomeState = await r.json();

      // Detect new alarm transitions and push to alert store
      if (prev) {
        if (data.alarms.fire && !prev.alarms.fire)
          addAlert({ kind: 'fire', title: '🔥 Fire Alert', body: data.alarms.reason.filter(r => r.includes('Flame')).join(', ') || 'Flame detected' });
        if (data.alarms.gas && !prev.alarms.gas)
          addAlert({ kind: 'gas', title: '⚠️ Gas Alert', body: data.alarms.reason.filter(r => r.includes('Gas')).join(', ') || 'Gas detected' });
        if (data.alarms.water && !prev.alarms.water)
          addAlert({ kind: 'water', title: '💧 Water Leak', body: 'Water sensor triggered' });
        if (data.front_gate.motion && !prev.front_gate.motion)
          addAlert({ kind: 'motion', title: '🚶 Motion at Gate', body: 'Movement detected at the front gate' });
        if (data.front_gate.person_count > 0 && prev.front_gate.person_count === 0)
          addAlert({ kind: 'person', title: '👤 Person Detected', body: `${data.front_gate.person_count} person(s) at the gate`, location: 'Front Gate' });
      }

      set({ state: data, connected: true, lastUpdated: Date.now(), error: null });
    } catch (e: any) {
      set({ connected: false, error: e.message });
    }
  },
}));
