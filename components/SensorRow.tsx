import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing } from '../constants/theme';
import { StatusDot } from './StatusDot';

interface Props {
  icon: string;
  label: string;
  ok: boolean | null;
  okText?: string;
  alertText?: string;
}

export function SensorRow({ icon, label, ok, okText = 'OK', alertText = 'ALERT' }: Props) {
  const bg  = ok === false ? 'rgba(255,68,68,0.10)'  : ok === true ? 'rgba(0,230,118,0.06)' : 'transparent';
  const bdr = ok === false ? 'rgba(255,68,68,0.30)'  : Colors.border;

  return (
    <View style={[styles.row, { backgroundColor: bg, borderColor: bdr }]}>
      <View style={styles.left}>
        <StatusDot ok={ok} />
        <Text style={styles.icon}>{icon}</Text>
        <Text style={styles.label}>{label}</Text>
      </View>
      <View style={[styles.badge, ok === false ? styles.badgeAlert : ok === true ? styles.badgeOk : styles.badgeNeutral]}>
        <Text style={[styles.badgeText, { color: ok === false ? Colors.red : ok === true ? Colors.green : Colors.text2 }]}>
          {ok === null ? '—' : ok ? okText : alertText}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.sm + 2,
    borderRadius: Radius.sm,
    borderWidth: 1,
    marginBottom: Spacing.xs,
  },
  left:      { flexDirection: 'row', alignItems: 'center', flex: 1 },
  icon:      { fontSize: 16, marginRight: Spacing.xs },
  label:     { fontSize: 13, color: Colors.text, fontWeight: '500' },
  badge:     { paddingHorizontal: 10, paddingVertical: 3, borderRadius: Radius.full },
  badgeOk:   { backgroundColor: 'rgba(0,230,118,0.15)' },
  badgeAlert:{ backgroundColor: 'rgba(255,68,68,0.18)' },
  badgeNeutral:{ backgroundColor: 'rgba(255,255,255,0.07)' },
  badgeText: { fontSize: 11, fontWeight: '700' },
});
