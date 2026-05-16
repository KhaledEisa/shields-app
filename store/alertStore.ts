import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type AlertKind = 'fire' | 'gas' | 'water' | 'motion' | 'person' | 'access_ok' | 'access_fail' | 'temp';

export interface Alert {
  id: string;
  kind: AlertKind;
  title: string;
  body: string;
  location?: string;
  timestamp: number;
}

interface AlertState {
  alerts: Alert[];
  addAlert: (a: Omit<Alert, 'id' | 'timestamp'>) => void;
  clear: () => void;
  load: () => Promise<void>;
}

const KEY = 'shields_alerts';
const MAX = 50;

export const useAlertStore = create<AlertState>((set, get) => ({
  alerts: [],

  addAlert: (a) => {
    const alert: Alert = { ...a, id: Date.now().toString(), timestamp: Date.now() };
    const alerts = [alert, ...get().alerts].slice(0, MAX);
    set({ alerts });
    AsyncStorage.setItem(KEY, JSON.stringify(alerts));
  },

  clear: () => {
    set({ alerts: [] });
    AsyncStorage.removeItem(KEY);
  },

  load: async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      if (raw) set({ alerts: JSON.parse(raw) });
    } catch {}
  },
}));

export const ALERT_ICONS: Record<AlertKind, string> = {
  fire:        '🔥',
  gas:         '⚠️',
  water:       '💧',
  motion:      '🚶',
  person:      '👤',
  access_ok:   '✅',
  access_fail: '🚨',
  temp:        '🌡️',
};
