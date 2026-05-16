import * as Clipboard from 'expo-clipboard';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator, ScrollView, StyleSheet,
  Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Spacing } from '../../constants/theme';
import { api } from '../../services/api';
import { useHomeStore } from '../../store/homeStore';

function formatCountdown(seconds: number): string {
  if (seconds <= 0) return 'Expired';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${Math.floor(seconds % 60)}s`;
}

export default function AccessScreen() {
  const { state, fetch } = useHomeStore();
  const otp = state?.otp;
  const lastAccess = state?.front_gate?.last_access;

  const [loading, setLoading]   = useState(false);
  const [copied,  setCopied]    = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  // Countdown timer
  useEffect(() => {
    if (!otp?.active || !otp.expires_in) { setCountdown(null); return; }
    setCountdown(otp.expires_in);
    const id = setInterval(() => setCountdown((c) => (c != null && c > 0 ? c - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [otp?.active, otp?.expires_in]);

  const generate = async () => {
    setLoading(true);
    try {
      const res = await api.generateOtp();
      if (res.code) {
        await Clipboard.setStringAsync(res.code);
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
      }
    } catch {}
    setLoading(false);
    fetch();
  };

  const revoke = async () => {
    try { await api.revokeOtp(); } catch {}
    fetch();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>🔑 Access Control</Text>

        {/* OTP Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>GUEST ONE-TIME CODE</Text>
          <Text style={styles.hint}>Valid for 24 hours · single use only</Text>

          {otp?.active && otp.code ? (
            <>
              <View style={styles.codeRow}>
                <Text style={styles.code}>{otp.code}</Text>
                <TouchableOpacity style={styles.copyBtn} onPress={async () => {
                  await Clipboard.setStringAsync(otp.code!);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}>
                  <Text style={styles.copyText}>{copied ? '✓ Copied' : 'Copy'}</Text>
                </TouchableOpacity>
              </View>
              {countdown != null && (
                <Text style={styles.countdown}>⏱ Valid for {formatCountdown(countdown)}</Text>
              )}
            </>
          ) : (
            <Text style={styles.noCode}>No active code</Text>
          )}

          <View style={styles.btnRow}>
            <TouchableOpacity
              style={[styles.btn, styles.btnPrimary, loading && { opacity: 0.6 }]}
              onPress={generate}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color={Colors.accent} size="small" />
                : <Text style={[styles.btnText, { color: Colors.accent }]}>
                    {otp?.active ? 'Regenerate' : 'Generate Code'}
                  </Text>
              }
            </TouchableOpacity>

            {otp?.active && (
              <TouchableOpacity style={[styles.btn, styles.btnDanger]} onPress={revoke}>
                <Text style={[styles.btnText, { color: Colors.red }]}>Revoke</Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.keypHint}>Enter code on keypad then press #</Text>
        </View>

        {/* Last access */}
        <Text style={styles.sectionTitle}>LAST ACCESS</Text>
        {lastAccess ? (
          <View style={[styles.card, { borderLeftWidth: 3, borderLeftColor: lastAccess.result === 'authorized' ? Colors.green : Colors.red }]}>
            <View style={styles.accessRow}>
              <Text style={styles.accessIcon}>{lastAccess.result === 'authorized' ? '✅' : '🚨'}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.accessTitle}>
                  {lastAccess.result === 'authorized' ? 'Authorized' : 'Unauthorized'} · {lastAccess.method}
                </Text>
                <Text style={styles.accessDetail}>{lastAccess.detail}</Text>
                <Text style={styles.accessTime}>
                  {new Date(lastAccess.timestamp * 1000).toLocaleTimeString()}
                </Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.noCode}>No access events recorded</Text>
          </View>
        )}

        {/* Keypad instructions */}
        <Text style={styles.sectionTitle}>KEYPAD USAGE</Text>
        <View style={styles.card}>
          {[
            ['PIN + #',        'Homeowner unlock'],
            ['OTP code + #',   'Guest unlock (single use)'],
            ['*',              'Clear input'],
          ].map(([key, desc]) => (
            <View key={key} style={styles.kbRow}>
              <View style={styles.kbKey}><Text style={styles.kbKeyText}>{key}</Text></View>
              <Text style={styles.kbDesc}>{desc}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: Colors.bg },
  scroll:      { padding: Spacing.md, paddingBottom: 32 },
  title:       { fontSize: 22, fontWeight: '800', color: Colors.text, marginBottom: Spacing.md },
  card:        { backgroundColor: Colors.card, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border, padding: Spacing.md, marginBottom: Spacing.md },
  cardTitle:   { fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', color: Colors.text2, marginBottom: 4 },
  hint:        { fontSize: 12, color: Colors.text2, marginBottom: Spacing.md },
  codeRow:     { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 },
  code:        { fontSize: 44, fontWeight: '800', color: Colors.accent, letterSpacing: 10 },
  copyBtn:     { backgroundColor: 'rgba(79,195,247,0.15)', borderRadius: Radius.sm, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: 'rgba(79,195,247,0.3)' },
  copyText:    { color: Colors.accent, fontWeight: '700', fontSize: 12 },
  countdown:   { fontSize: 13, color: Colors.amber, marginBottom: Spacing.sm },
  noCode:      { fontSize: 13, color: Colors.text2, paddingVertical: Spacing.sm },
  btnRow:      { flexDirection: 'row', gap: 10, marginTop: Spacing.sm },
  btn:         { paddingHorizontal: 16, paddingVertical: 10, borderRadius: Radius.sm, borderWidth: 1, borderColor: Colors.border, backgroundColor: 'rgba(255,255,255,0.05)' },
  btnPrimary:  { borderColor: 'rgba(79,195,247,0.45)', backgroundColor: 'rgba(79,195,247,0.12)' },
  btnDanger:   { borderColor: 'rgba(255,68,68,0.4)',   backgroundColor: 'rgba(255,68,68,0.12)' },
  btnText:     { fontSize: 13, fontWeight: '700', color: Colors.text },
  keypHint:    { fontSize: 11, color: Colors.text2, marginTop: Spacing.sm },
  sectionTitle:{ fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', color: Colors.text2, marginBottom: 8, marginTop: 4 },
  accessRow:   { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  accessIcon:  { fontSize: 22 },
  accessTitle: { fontSize: 14, fontWeight: '700', color: Colors.text },
  accessDetail:{ fontSize: 12, color: Colors.text2, marginTop: 2 },
  accessTime:  { fontSize: 11, color: Colors.text2, marginTop: 2 },
  kbRow:       { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  kbKey:       { backgroundColor: 'rgba(79,195,247,0.12)', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: 'rgba(79,195,247,0.25)' },
  kbKeyText:   { color: Colors.accent, fontWeight: '700', fontSize: 12 },
  kbDesc:      { color: Colors.text2, fontSize: 13 },
});
