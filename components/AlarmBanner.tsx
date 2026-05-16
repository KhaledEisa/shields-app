import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Spacing } from '../constants/theme';

interface Props {
  active: boolean;
  reasons: string[];
}

export function AlarmBanner({ active, reasons }: Props) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (active) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 0.6, duration: 700, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1,   duration: 700, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulse.stopAnimation();
      pulse.setValue(1);
    }
  }, [active]);

  if (!active) {
    return (
      <View style={[styles.banner, styles.ok]}>
        <Text style={[styles.text, { color: Colors.green }]}>● All Clear</Text>
      </View>
    );
  }

  return (
    <Animated.View style={[styles.banner, styles.alarm, { opacity: pulse }]}>
      <Text style={[styles.text, { color: Colors.red }]}>
        🚨 ALARM: {reasons.join(', ')}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.full,
    alignItems: 'center',
    marginBottom: Spacing.md,
    borderWidth: 1,
  },
  ok: {
    backgroundColor: 'rgba(0,230,118,0.08)',
    borderColor: 'rgba(0,230,118,0.25)',
  },
  alarm: {
    backgroundColor: 'rgba(255,68,68,0.15)',
    borderColor: 'rgba(255,68,68,0.45)',
  },
  text: { fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },
});
