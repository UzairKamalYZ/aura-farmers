import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { C, font } from '../theme';
import { useApp } from '../AppContext';

export function GameButton({ title, onPress, color = C.electric, textColor = C.white, disabled, style, icon, small }) {
  const { play } = useApp();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => { play('tap'); onPress?.(); }}
      style={({ pressed }) => [s.btn, small && s.btnSmall, { backgroundColor: disabled ? C.locked : color, borderColor: disabled ? C.locked : lighten(color), opacity: pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }, style]}
    >
      <Text style={[s.btnText, small && { fontSize: 14 }, { color: textColor }]}>{icon ? `${icon}  ` : ''}{title}</Text>
    </Pressable>
  );
}

function lighten(hex) {
  const n = parseInt(hex.slice(1, 7), 16);
  const r = Math.min(255, ((n >> 16) & 255) + 60), g = Math.min(255, ((n >> 8) & 255) + 60), b = Math.min(255, (n & 255) + 60);
  return `rgb(${r},${g},${b})`;
}

export function Panel({ children, style, glow }) {
  return <View style={[s.panel, glow && { borderColor: glow, shadowColor: glow, shadowOpacity: 0.6, shadowRadius: 12, elevation: 6 }, style]}>{children}</View>;
}

export function AuraBar({ progress, color = C.gold, height = 14, label, animate = true }) {
  const v = useRef(new Animated.Value(progress)).current;
  useEffect(() => {
    if (!animate) { v.setValue(progress); return; }
    Animated.timing(v, { toValue: progress, duration: 700, useNativeDriver: false }).start();
  }, [progress, animate, v]);
  const width = v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return (
    <View>
      <View style={[s.barTrack, { height, borderRadius: height / 2 }]}>
        <Animated.View style={[s.barFill, { width, backgroundColor: color, borderRadius: height / 2, shadowColor: color }]} />
      </View>
      {label ? <Text style={s.barLabel}>{label}</Text> : null}
    </View>
  );
}

export function Chip({ text, color = C.electric, style }) {
  return (
    <View style={[s.chip, { borderColor: color, backgroundColor: color + '33' }, style]}>
      <Text style={[s.chipText, { color: C.white }]}>{text}</Text>
    </View>
  );
}

export function BackButton({ onPress, label = 'Back' }) {
  const { play } = useApp();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => { play('tap'); onPress(); }} hitSlop={12}
      style={({ pressed }) => [s.back, { opacity: pressed ? 0.75 : 1 }]}>
      <Text style={s.backArrow}>‹</Text>
      <Text style={s.backText}>{label.toUpperCase()}</Text>
    </Pressable>
  );
}

export function Header({ title, onBack, right }) {
  return (
    <View style={s.header}>
      <View style={s.headerSide}>{onBack ? <BackButton onPress={onBack} /> : null}</View>
      <Text style={s.headerTitle} numberOfLines={1}>{title}</Text>
      <View style={[s.headerSide, { alignItems: 'flex-end' }]}>{right}</View>
    </View>
  );
}

export function Stat({ label, value, color = C.white }) {
  return (
    <View style={s.stat}>
      <Text style={[s.statValue, { color }]}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  btn: { minHeight: 56, borderRadius: 14, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderBottomWidth: 5 },
  btnSmall: { minHeight: 44, borderRadius: 12, paddingHorizontal: 14, borderBottomWidth: 3 },
  btnText: { fontSize: 18, fontWeight: '900', letterSpacing: 1 },
  panel: { backgroundColor: C.panel, borderRadius: 18, borderWidth: 1.5, borderColor: C.panelBorder, padding: 16 },
  barTrack: { backgroundColor: '#0A1224', borderWidth: 1, borderColor: C.panelBorder, overflow: 'hidden' },
  barFill: { height: '100%', shadowOpacity: 0.9, shadowRadius: 8 },
  barLabel: { color: C.muted, fontSize: font.small, marginTop: 4, fontWeight: '600' },
  chip: { borderWidth: 1.5, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  chipText: { fontSize: 12, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8 },
  headerSide: { width: 96 },
  back: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', height: 44, paddingLeft: 10, paddingRight: 14, borderRadius: 22, backgroundColor: C.panel, borderWidth: 1.5, borderColor: C.panelBorder },
  backArrow: { color: C.white, fontSize: 28, fontWeight: '700', marginTop: -4, marginRight: 4 },
  backText: { color: C.white, fontSize: 13, fontWeight: '900', letterSpacing: 1 },
  headerTitle: { color: C.white, fontSize: font.h2, fontWeight: '900', letterSpacing: 1.5, textTransform: 'uppercase', flex: 1, textAlign: 'center' },
  stat: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 22, fontWeight: '900' },
  statLabel: { color: C.muted, fontSize: 11, fontWeight: '700', textTransform: 'uppercase', marginTop: 2, textAlign: 'center' },
});
