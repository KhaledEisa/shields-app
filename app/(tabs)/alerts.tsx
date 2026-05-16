import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ALERT_ICONS, useAlertStore } from '../../store/alertStore';
import { Colors, Radius, Spacing } from '../../constants/theme';

function timeAgo(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60)   return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400)return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const KIND_COLOR: Record<string, string> = {
  fire:        Colors.red,
  gas:         Colors.amber,
  water:       Colors.accent,
  motion:      Colors.amber,
  person:      Colors.accent,
  access_ok:   Colors.green,
  access_fail: Colors.red,
  temp:        Colors.amber,
};

export default function AlertsScreen() {
  const { alerts, clear } = useAlertStore();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>🔔 Alerts</Text>
        {alerts.length > 0 && (
          <TouchableOpacity style={styles.clearBtn} onPress={clear}>
            <Text style={styles.clearText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {alerts.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🔕</Text>
          <Text style={styles.emptyText}>No alerts yet</Text>
          <Text style={styles.emptyHint}>Alerts appear here when sensors trigger</Text>
        </View>
      ) : (
        <FlatList
          data={alerts}
          keyExtractor={(a) => a.id}
          contentContainerStyle={{ padding: Spacing.md }}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          renderItem={({ item }) => (
            <View style={[styles.card, { borderLeftColor: KIND_COLOR[item.kind] ?? Colors.text2 }]}>
              <View style={styles.cardTop}>
                <Text style={styles.icon}>{ALERT_ICONS[item.kind]}</Text>
                <View style={styles.cardBody}>
                  <Text style={styles.alertTitle}>{item.title}</Text>
                  <Text style={styles.alertBody}>{item.body}</Text>
                  {item.location && (
                    <View style={[styles.locBadge, { borderColor: KIND_COLOR[item.kind] }]}>
                      <Text style={[styles.locText, { color: KIND_COLOR[item.kind] }]}>{item.location}</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.time}>{timeAgo(item.timestamp)}</Text>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: Colors.bg },
  header:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.md },
  title:      { fontSize: 22, fontWeight: '800', color: Colors.text },
  clearBtn:   { backgroundColor: 'rgba(255,68,68,0.12)', borderRadius: Radius.sm, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: 'rgba(255,68,68,0.3)' },
  clearText:  { color: Colors.red, fontWeight: '700', fontSize: 12 },
  empty:      { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  emptyIcon:  { fontSize: 48 },
  emptyText:  { fontSize: 18, fontWeight: '700', color: Colors.text },
  emptyHint:  { fontSize: 13, color: Colors.text2 },
  card:       { backgroundColor: Colors.card, borderRadius: Radius.md, padding: Spacing.md, borderLeftWidth: 3, borderWidth: 1, borderColor: Colors.border },
  cardTop:    { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  icon:       { fontSize: 22, marginTop: 2 },
  cardBody:   { flex: 1 },
  alertTitle: { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  alertBody:  { fontSize: 12, color: Colors.text2 },
  locBadge:   { marginTop: 4, alignSelf: 'flex-start', borderRadius: Radius.full, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 2 },
  locText:    { fontSize: 10, fontWeight: '700' },
  time:       { fontSize: 10, color: Colors.text2, marginTop: 2 },
});
