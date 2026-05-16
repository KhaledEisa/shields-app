import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SettingsState {
  serverIp: string;
  port: number;
  tempAlertC: number;
  notificationsEnabled: boolean;
  setServerIp: (ip: string) => void;
  setPort: (port: number) => void;
  setTempAlertC: (c: number) => void;
  setNotificationsEnabled: (v: boolean) => void;
  load: () => Promise<void>;
}

const KEY = 'shields_settings';

export const useSettingsStore = create<SettingsState>((set, get) => ({
  serverIp: '192.168.1.100',
  port: 8000,
  tempAlertC: 35,
  notificationsEnabled: false,

  setServerIp: (serverIp) => {
    set({ serverIp });
    AsyncStorage.setItem(KEY, JSON.stringify({ ...get(), serverIp }));
  },
  setPort: (port) => {
    set({ port });
    AsyncStorage.setItem(KEY, JSON.stringify({ ...get(), port }));
  },
  setTempAlertC: (tempAlertC) => {
    set({ tempAlertC });
    AsyncStorage.setItem(KEY, JSON.stringify({ ...get(), tempAlertC }));
  },
  setNotificationsEnabled: (notificationsEnabled) => {
    set({ notificationsEnabled });
    AsyncStorage.setItem(KEY, JSON.stringify({ ...get(), notificationsEnabled }));
  },

  load: async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        set({
          serverIp: saved.serverIp ?? '192.168.1.100',
          port: saved.port ?? 8000,
          tempAlertC: saved.tempAlertC ?? 35,
          notificationsEnabled: saved.notificationsEnabled ?? false,
        });
      }
    } catch {}
  },
}));
