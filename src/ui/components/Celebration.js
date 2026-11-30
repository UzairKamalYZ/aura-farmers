// Full-screen celebration for level-ups, evolutions, world unlocks, achievements and specials.
import { useEffect, useRef } from 'react';
import { Animated, Easing, Modal, StyleSheet, Text, View } from 'react-native';
import { C } from '../theme';
import { useApp } from '../AppContext';
import CharacterArt from './CharacterArt';
import WorldArt from './WorldArt';
import { GameButton } from './common';

export default function Celebration({ event, player, onDone }) {
  const { animate, fullMotion, play, haptic } = useApp();
  const scale = useRef(new Animated.Value(animate ? 0.6 : 1)).current;
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!event) return undefined;
    play(event.type === 'evolved' ? 'evolve' : event.type === 'achievement' || event.type === 'special' || event.type === 'streakUnlocked' ? 'bonus' : 'levelup');
    haptic('success');
    if (!animate) { scale.setValue(1); return undefined; }
    scale.setValue(0.6);
    Animated.spring(scale, { toValue: 1, friction: 5, useNativeDriver: true }).start();
    const loop = fullMotion ? Animated.loop(Animated.timing(spin, { toValue: 1, duration: 6000, easing: Easing.linear, useNativeDriver: true })) : null;
    loop?.start();
    return () => loop?.stop();
  }, [event, animate, fullMotion, play, haptic, scale, spin]);

  if (!event) return null;
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const isLevel = event.type === 'levelUp' || event.type === 'evolved';
  const accent = event.type === 'evolved' ? C.purple : event.type === 'achievement' ? C.gold : event.type === 'special' ? C.emerald : event.type === 'streakUnlocked' ? C.fire : C.electric;

  return (
    <Modal transparent animationType="fade" visible onRequestClose={onDone}>
      <View style={st.backdrop}>
        <Animated.View style={[st.rays, { borderColor: accent, transform: [{ rotate }] }]} />
        <Animated.View style={[st.card, { borderColor: accent, transform: [{ scale }] }]}>
          <Text style={[st.title, { color: accent === C.gold ? C.gold : C.white }]}>{event.title}</Text>
          {isLevel && (
            <>
              <Text style={st.level}>LEVEL {event.level}</Text>
              <Text style={st.sub}>{event.levelTitle}</Text>
              <CharacterArt character={event.character} skinTone={player?.skinTone} hairColor={player?.hairColor} size={170} animate={animate} />
              <Text style={st.charName}>{event.character.name}</Text>
              {(event.worlds || []).map((w) => (
                <View key={w.id} style={st.world}>
                  <WorldArt world={w} width={260} height={110} />
                  <Text style={st.worldText}>NEW WORLD: {w.name.toUpperCase()}</Text>
                </View>
              ))}
            </>
          )}
          {event.type === 'achievement' && (
            <>
              <View style={st.badge}><Text style={{ fontSize: 56 }}>{event.icon}</Text></View>
              <Text style={st.level}>{event.name}</Text>
              <Text style={st.sub}>{event.message}</Text>
            </>
          )}
          {(event.type === 'special' || event.type === 'streakUnlocked') && (
            <>
              <Text style={{ fontSize: 64, marginVertical: 8 }}>{event.type === 'special' ? '🌟' : '🔥'}</Text>
              <Text style={st.sub}>{event.message}</Text>
            </>
          )}
          {event.points ? <Text style={st.points}>+{event.points} AURA ENERGY</Text> : null}
          <GameButton title="AWESOME!" color={accent} onPress={onDone} style={{ alignSelf: 'stretch', marginTop: 14 }} />
        </Animated.View>
      </View>
    </Modal>
  );
}

const st = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#050A16EE', alignItems: 'center', justifyContent: 'center', padding: 20 },
  rays: { position: 'absolute', width: 520, height: 520, borderRadius: 260, borderWidth: 30, borderStyle: 'dashed', opacity: 0.25 },
  card: { width: '100%', maxWidth: 380, backgroundColor: C.midnight, borderRadius: 24, borderWidth: 3, padding: 20, alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '900', textAlign: 'center', letterSpacing: 1 },
  level: { color: C.gold, fontSize: 28, fontWeight: '900', marginTop: 8, textAlign: 'center' },
  sub: { color: C.muted, fontSize: 16, fontWeight: '700', textAlign: 'center', marginTop: 4 },
  charName: { color: C.white, fontSize: 18, fontWeight: '900' },
  world: { marginTop: 10, borderRadius: 12, overflow: 'hidden', alignItems: 'center' },
  worldText: { color: C.gold, fontWeight: '900', marginTop: 6 },
  badge: { width: 110, height: 110, borderRadius: 55, backgroundColor: '#3A2A0A', borderWidth: 5, borderColor: C.gold, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  points: { color: C.gold, fontSize: 20, fontWeight: '900', marginTop: 10 },
});
