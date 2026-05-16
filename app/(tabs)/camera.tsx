import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import WebView from 'react-native-webview';
import { Colors, Spacing } from '../../constants/theme';
import { api } from '../../services/api';
import { useHomeStore } from '../../store/homeStore';

export default function CameraScreen() {
  const [key, setKey]         = useState(0);
  const [error, setError]     = useState(false);
  const [loading, setLoading] = useState(true);
  const personCount           = useHomeStore((s) => s.state?.front_gate.person_count ?? 0);
  const videoUrl              = api.videoUrl();

  // Reload stream when server IP changes
  useEffect(() => { setKey((k) => k + 1); setError(false); }, [videoUrl]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>📷 Front Gate Camera</Text>
        {personCount > 0 && (
          <View style={styles.personBadge}>
            <Text style={styles.personText}>👤 {personCount}</Text>
          </View>
        )}
      </View>

      <View style={styles.camBox}>
        {!error ? (
          <>
            <WebView
              key={key}
              source={{ uri: videoUrl }}
              style={styles.webview}
              onLoad={() => setLoading(false)}
              onError={() => { setError(true); setLoading(false); }}
              scrollEnabled={false}
              bounces={false}
              allowsInlineMediaPlayback
              mediaPlaybackRequiresUserAction={false}
            />
            {loading && (
              <View style={styles.overlay}>
                <ActivityIndicator color={Colors.accent} size="large" />
                <Text style={styles.overlayText}>Connecting to camera…</Text>
              </View>
            )}
            <View style={styles.liveDot}>
              <Text style={styles.liveText}>● LIVE</Text>
            </View>
          </>
        ) : (
          <View style={styles.errorBox}>
            <Text style={styles.errorIcon}>📷</Text>
            <Text style={styles.errorText}>Camera offline</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => { setError(false); setLoading(true); setKey((k) => k + 1); }}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.infoText}>Stream: {videoUrl}</Text>
        <Text style={styles.infoText}>MJPEG · Person detection {personCount > 0 ? `active (${personCount})` : 'idle'}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: Colors.bg },
  header:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.md },
  title:       { fontSize: 18, fontWeight: '700', color: Colors.text },
  personBadge: { backgroundColor: 'rgba(79,195,247,0.2)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  personText:  { color: Colors.accent, fontWeight: '700', fontSize: 13 },
  camBox:      { flex: 1, backgroundColor: '#000', marginHorizontal: Spacing.md, borderRadius: 14, overflow: 'hidden', position: 'relative' },
  webview:     { flex: 1, backgroundColor: '#000' },
  overlay:     { ...StyleSheet.absoluteFillObject, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', gap: 12 },
  overlayText: { color: Colors.text2, fontSize: 13 },
  liveDot:     { position: 'absolute', top: 10, left: 10, backgroundColor: 'rgba(255,68,68,0.85)', borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3 },
  liveText:    { color: '#fff', fontSize: 10, fontWeight: '700', letterSpacing: 1.5 },
  errorBox:    { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  errorIcon:   { fontSize: 48 },
  errorText:   { color: Colors.text2, fontSize: 14 },
  retryBtn:    { backgroundColor: 'rgba(79,195,247,0.18)', borderRadius: 8, paddingHorizontal: 20, paddingVertical: 8, borderWidth: 1, borderColor: 'rgba(79,195,247,0.4)' },
  retryText:   { color: Colors.accent, fontWeight: '700', fontSize: 13 },
  info:        { padding: Spacing.md, gap: 4 },
  infoText:    { color: Colors.text2, fontSize: 11 },
});
