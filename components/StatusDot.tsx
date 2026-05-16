import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Colors } from '../constants/theme';

interface Props {
  ok: boolean | null;
  size?: number;
}

export function StatusDot({ ok, size = 10 }: Props) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (ok === false) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 0.3, duration: 600, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1,   duration: 600, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulse.stopAnimation();
      pulse.setValue(1);
    }
  }, [ok]);

  const color = ok === null ? Colors.text2 : ok ? Colors.green : Colors.red;

  return (
    <Animated.View style={[styles.dot, { width: size, height: size, borderRadius: size / 2, backgroundColor: color, opacity: pulse }]} />
  );
}

const styles = StyleSheet.create({
  dot: { marginRight: 6 },
});
