import React, { useCallback, useEffect, useRef } from 'react';
import {
  ActivityIndicator, AppState, ScrollView,
  StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AlarmBanner } from '../../components/AlarmBanner';
import { SensorRow }   from '../../components/SensorRow';
import { ZoneCard }    from '../../components/ZoneCard';
import { Colors, Radius, Spacing } from '../../constants/theme';
import { api }          from '../../services/api';
import { useHomeStore } from '../../store/homeStore';

export default function DashboardScreen() {
  const { state, connected, lastUpdated, fetch } = useHomeStore();
  const appState = useRef(AppState.currentState);

  // Poll every 2 s; pause when app is backgrounded
  useEffect(() => {
    fetch();
    const id = setInterval(fetch, 2000);
    const sub = AppState.addEventListener('change', (next) => {
      if (appState.current.match(/inactive|background/) && next === 'active') fetch();
      appState.current = next;
    });
    return () => { clearInterval(id); sub.remove(); };
  }, []);

  const cmd = useCallback(async (fn: () => Promise<any>) => {
    try { await fn(); } catch {}
    setTimeout(fetch, 400);
  }, []);

  const k = state?.kitchen;
  const b = state?.bathroom;
  const m = state?.main_room;
  const g = state?.front_gate;
  const w = state?.windows;
  const a = state?.alarms;

  const updatedText = lastUpdated
    ? `Updated ${Math.round((Date.now() - lastUpdated) / 1000)}s ago`
    : 'Connecting…';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>🛡️ Shields</Text>
            <Text style={styles.sub}>Smart Home Security</Text>
          </View>
          <View style={[styles.connDot, { backgroundColor: connected ? Colors.green : Colors.red }]} />
        </View>

        {/* Alarm banner */}
        <AlarmBanner active={!!a?.fire || !!a?.gas || !!a?.water} reasons={a?.reason ?? []} />

        {!state && (
          <View style={styles.loading}>
            <ActivityIndicator color={Colors.accent} />
            <Text style={styles.loadText}>Connecting to server…</Text>
          </View>
        )}

        {state && <>
          {/* Kitchen */}
          <ZoneCard title="🍳 Kitchen">
            <SensorRow icon="💨" label="Gas / Smoke"  ok={k?.gas_ok   ?? null} alertText="GAS ⚠️" />
            <SensorRow icon="🔥" label="Flame"        ok={k?.flame_ok ?? null} alertText="FLAME 🔥" />
            <SensorRow icon="💧" label="Water"        ok={k?.water_ok ?? null} alertText="LEAK 💧" />

            {k?.temperature != null && (
              <View style={styles.tempRow}>
                <View style={styles.tempBlock}>
                  <Text style={styles.tempLabel}>Temperature</Text>
                  <Text style={[styles.tempVal, k.temperature >= 35 && { color: Colors.red }]}>
                    {k.temperature.toFixed(1)} °C
                  </Text>
                </View>
                <View style={styles.tempBlock}>
                  <Text style={styles.tempLabel}>Humidity</Text>
                  <Text style={styles.tempVal}>{k.humidity?.toFixed(0)} %</Text>
                </View>
              </View>
            )}

            <Text style={styles.ctrlLabel}>Window 1</Text>
            <View style={styles.btnRow}>
              <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={() => cmd(() => api.openWindow(1))}>
                <Text style={[styles.btnText, { color: Colors.accent }]}>Open</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btn} onPress={() => cmd(() => api.closeWindow(1))}>
                <Text style={styles.btnText}>Close</Text>
              </TouchableOpacity>
              <View style={[styles.winBadge, { backgroundColor: w?.window_1_open ? 'rgba(0,230,118,0.15)' : 'rgba(255,255,255,0.07)' }]}>
                <Text style={[styles.winText, { color: w?.window_1_open ? Colors.green : Colors.text2 }]}>
                  {w?.window_1_open ? 'OPEN' : 'CLOSED'}
                </Text>
              </View>
            </View>
          </ZoneCard>

          {/* Bathroom */}
          <ZoneCard title="🚿 Bathroom">
            <SensorRow icon="💨" label="Gas / Smoke" ok={b?.gas_ok   ?? null} alertText="GAS ⚠️" />
            <SensorRow icon="💧" label="Water"       ok={b?.water_ok ?? null} alertText="LEAK 💧" />

            <View style={styles.btnRow}>
              <Text style={[styles.ctrlLabel, { marginRight: 8 }]}>
                Faucet: <Text style={{ color: b?.faucet_closed ? Colors.red : Colors.green }}>
                  {b?.faucet_closed ? 'CLOSED (leak)' : 'Open'}
                </Text>
              </Text>
              {b?.faucet_closed && (
                <TouchableOpacity style={[styles.btn, styles.btnDanger]} onPress={() => cmd(api.openFaucet)}>
                  <Text style={[styles.btnText, { color: Colors.red }]}>Re-open</Text>
                </TouchableOpacity>
              )}
            </View>
          </ZoneCard>

          {/* Main Room */}
          <ZoneCard title="🏠 Main Room">
            <SensorRow icon="🔥" label="Flame" ok={m?.flame_ok ?? null} alertText="FLAME 🔥" />
          </ZoneCard>

          {/* Front Gate */}
          <ZoneCard title="🚪 Front Gate">
            <SensorRow
              icon="👁️" label="Motion"
              ok={g?.motion === true ? null : true}
              okText="Clear"
              alertText="MOTION"
            />
            {(g?.person_count ?? 0) > 0 && (
              <Text style={styles.personBadge}>👤 {g!.person_count} person(s) detected</Text>
            )}
            <SensorRow icon="💡" label="Gate LED" ok={g?.led_on ?? false} okText="ON" alertText="OFF" />

            <Text style={styles.ctrlLabel}>Window 2</Text>
            <View style={styles.btnRow}>
              <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={() => cmd(() => api.openWindow(2))}>
                <Text style={[styles.btnText, { color: Colors.accent }]}>Open</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btn} onPress={() => cmd(() => api.closeWindow(2))}>
                <Text style={styles.btnText}>Close</Text>
              </TouchableOpacity>
              <View style={[styles.winBadge, { backgroundColor: w?.window_2_open ? 'rgba(0,230,118,0.15)' : 'rgba(255,255,255,0.07)' }]}>
                <Text style={[styles.winText, { color: w?.window_2_open ? Colors.green : Colors.text2 }]}>
                  {w?.window_2_open ? 'OPEN' : 'CLOSED'}
                </Text>
              </View>
            </View>

            {g?.last_access && (
              <View style={styles.lastAccess}>
                <Text style={styles.lastAccessText}>
                  {g.last_access.result === 'authorized' ? '✅' : '🚨'}{' '}
                  {g.last_access.detail} · {g.last_access.method}
                </Text>
              </View>
            )}
          </ZoneCard>
        </>}

        <Text style={styles.footer}>{updatedText}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: Colors.bg },
  scroll:     { padding: Spacing.md, paddingBottom: 32 },
  header:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.md },
  brand:      { fontSize: 22, fontWeight: '800', color: Colors.text },
  sub:        { fontSize: 12, color: Colors.text2, marginTop: 2 },
  connDot:    { width: 10, height: 10, borderRadius: 5, marginTop: 6 },
  loading:    { alignItems: 'center', paddingVertical: 40, gap: 12 },
  loadText:   { color: Colors.text2, fontSize: 13 },
  tempRow:    { flexDirection: 'row', gap: 24, marginTop: Spacing.sm, marginBottom: Spacing.sm },
  tempBlock:  {},
  tempLabel:  { fontSize: 10, color: Colors.text2, textTransform: 'uppercase', letterSpacing: 0.5 },
  tempVal:    { fontSize: 28, fontWeight: '700', color: Colors.text, marginTop: 2 },
  ctrlLabel:  { fontSize: 11, color: Colors.text2, textTransform: 'uppercase', letterSpacing: 0.5, marginTop: Spacing.sm, marginBottom: 6 },
  btnRow:     { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  btn:        { paddingHorizontal: 14, paddingVertical: 7, borderRadius: Radius.sm, borderWidth: 1, borderColor: Colors.border, backgroundColor: 'rgba(255,255,255,0.06)' },
  btnPrimary: { borderColor: 'rgba(79,195,247,0.5)', backgroundColor: 'rgba(79,195,247,0.12)' },
  btnDanger:  { borderColor: 'rgba(255,68,68,0.4)',  backgroundColor: 'rgba(255,68,68,0.12)' },
  btnText:    { fontSize: 12, fontWeight: '700', color: Colors.text },
  winBadge:   { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full },
  winText:    { fontSize: 11, fontWeight: '700' },
  personBadge:{ backgroundColor: 'rgba(79,195,247,0.15)', borderRadius: Radius.sm, padding: Spacing.sm, marginBottom: Spacing.xs, color: Colors.accent, fontSize: 13, fontWeight: '600' },
  lastAccess: { marginTop: Spacing.sm, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: Radius.sm, padding: Spacing.sm },
  lastAccessText: { fontSize: 12, color: Colors.text2 },
  footer:     { textAlign: 'center', color: Colors.text2, fontSize: 11, marginTop: Spacing.sm },
});
