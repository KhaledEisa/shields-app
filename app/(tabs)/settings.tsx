import React, { useEffect, useState } from 'react';
import {
  ScrollView, StyleSheet, Switch, Text,
  TextInput, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Spacing } from '../../constants/theme';
import { api } from '../../services/api';
import { registerForPushNotifications } from '../../services/notifications';
import { useSettingsStore } from '../../store/settingsStore';

export default function SettingsScreen() {
  const {
    serverIp, port, tempAlertC, notificationsEnabled,
    setServerIp, setPort, setTempAlertC, setNotificationsEnabled,
  } = useSettingsStore();

  const [ipInput,   setIpInput]   = useState(serverIp);
  const [portInput, setPortInput] = useState(String(port));
  const [tempInput, setTempInput] = useState(String(tempAlertC));
  const [connStatus, setConnStatus] = useState<'idle' | 'ok' | 'error'>('idle');
  const [pushToken,  setPushToken]  = useState<string | null>(null);

  const saveIp = () => {
    setServerIp(ipInput.trim());
    setPort(parseInt(portInput) || 8000);
    setConnStatus('idle');
  };

  const testConn = async () => {
    setConnStatus('idle');
    try {
      const r = await api.health();
      setConnStatus(r.ok ? 'ok' : 'error');
    } catch {
      setConnStatus('error');
    }
  };

  const enablePush = async () => {
    const token = await registerForPushNotifications();
    if (token) {
      setPushToken(token);
      setNotificationsEnabled(true);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>⚙️ Settings</Text>

        {/* Server */}
        <Text style={styles.sectionTitle}>SERVER CONNECTION</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Pi IP Address</Text>
          <TextInput
            style={styles.input}
            value={ipInput}
            onChangeText={setIpInput}
            keyboardType="decimal-pad"
            placeholder="192.168.1.100"
            placeholderTextColor={Colors.text2}
            autoCapitalize="none"
          />
          <Text style={styles.label}>Port</Text>
          <TextInput
            style={styles.input}
            value={portInput}
            onChangeText={setPortInput}
            keyboardType="number-pad"
            placeholderTextColor={Colors.text2}
          />
          <View style={styles.btnRow}>
            <TouchableOpacity style={[styles.btn, styles.btnPrimary]} onPress={saveIp}>
              <Text style={[styles.btnText, { color: Colors.accent }]}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btn} onPress={testConn}>
              <Text style={styles.btnText}>Test Connection</Text>
            </TouchableOpacity>
          </View>
          {connStatus !== 'idle' && (
            <View style={[styles.connResult, { borderColor: connStatus === 'ok' ? Colors.green : Colors.red }]}>
              <Text style={{ color: connStatus === 'ok' ? Colors.green : Colors.red, fontSize: 13, fontWeight: '600' }}>
                {connStatus === 'ok' ? '🟢 Connected' : '🔴 Cannot reach server'}
              </Text>
            </View>
          )}
        </View>

        {/* Notifications */}
        <Text style={styles.sectionTitle}>PUSH NOTIFICATIONS</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Enable Notifications</Text>
            <Switch
              value={notificationsEnabled}
              onValueChange={(v) => { if (v) enablePush(); else setNotificationsEnabled(false); }}
              trackColor={{ false: Colors.border, true: Colors.accent }}
              thumbColor="#fff"
            />
          </View>
          {pushToken && (
            <Text style={styles.tokenText} numberOfLines={1}>{pushToken}</Text>
          )}
          {!notificationsEnabled && (
            <Text style={styles.hint}>Enable to receive fire, gas, water, and motion alerts on your phone.</Text>
          )}
        </View>

        {/* Thresholds */}
        <Text style={styles.sectionTitle}>ALERT THRESHOLDS</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Temperature Alert (°C)</Text>
          <View style={styles.row}>
            <TextInput
              style={[styles.input, { flex: 1, marginBottom: 0 }]}
              value={tempInput}
              onChangeText={setTempInput}
              keyboardType="decimal-pad"
              placeholderTextColor={Colors.text2}
            />
            <TouchableOpacity
              style={[styles.btn, styles.btnPrimary, { marginLeft: 10 }]}
              onPress={() => setTempAlertC(parseFloat(tempInput) || 35)}
            >
              <Text style={[styles.btnText, { color: Colors.accent }]}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Tailscale info */}
        <Text style={styles.sectionTitle}>REMOTE ACCESS</Text>
        <View style={styles.card}>
          <Text style={styles.tailscaleTitle}>🔒 Using Tailscale</Text>
          <Text style={styles.hint}>
            Install Tailscale on your Pi and phone, then enter your Pi's Tailscale IP (100.x.x.x) in the IP field above. This gives you secure remote access from anywhere — no port forwarding needed.
          </Text>
        </View>

        {/* About */}
        <Text style={styles.sectionTitle}>ABOUT</Text>
        <View style={styles.card}>
          <Text style={styles.rowLabel}>Shields Smart Home Security</Text>
          <Text style={styles.hint}>Version 1.0.0 · Expo SDK 54</Text>
          <Text style={styles.hint}>github.com/KhaledEisa/shields-es</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: Colors.bg },
  scroll:       { padding: Spacing.md, paddingBottom: 32 },
  title:        { fontSize: 22, fontWeight: '800', color: Colors.text, marginBottom: Spacing.md },
  sectionTitle: { fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', color: Colors.text2, marginBottom: 8, marginTop: 4 },
  card:         { backgroundColor: Colors.card, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md, marginBottom: Spacing.md },
  label:        { fontSize: 12, color: Colors.text2, marginBottom: 6, marginTop: 4 },
  input:        { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: Radius.sm, borderWidth: 1, borderColor: Colors.border, color: Colors.text, fontSize: 14, padding: 10, marginBottom: 10 },
  btnRow:       { flexDirection: 'row', gap: 10, marginTop: 4 },
  btn:          { paddingHorizontal: 16, paddingVertical: 9, borderRadius: Radius.sm, borderWidth: 1, borderColor: Colors.border, backgroundColor: 'rgba(255,255,255,0.05)' },
  btnPrimary:   { borderColor: 'rgba(79,195,247,0.45)', backgroundColor: 'rgba(79,195,247,0.12)' },
  btnText:      { fontSize: 13, fontWeight: '700', color: Colors.text },
  connResult:   { marginTop: 10, borderRadius: Radius.sm, borderWidth: 1, padding: 8, alignItems: 'center' },
  row:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  rowLabel:     { fontSize: 14, color: Colors.text, fontWeight: '500', flex: 1 },
  tokenText:    { fontSize: 10, color: Colors.text2, marginTop: 6 },
  hint:         { fontSize: 12, color: Colors.text2, marginTop: 8, lineHeight: 18 },
  tailscaleTitle:{ fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 6 },
});
