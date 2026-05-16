import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useSettingsStore } from '../store/settingsStore';
import { useAlertStore } from '../store/alertStore';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const loadSettings = useSettingsStore((s) => s.load);
  const loadAlerts   = useAlertStore((s) => s.load);

  useEffect(() => {
    Promise.all([loadSettings(), loadAlerts()]).finally(() => SplashScreen.hideAsync());
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
