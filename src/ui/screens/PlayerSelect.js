import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { C } from '../theme';
import { useApp } from '../AppContext';
import CharacterArt from '../components/CharacterArt';
import WorldArt from '../components/WorldArt';
import { AuraBar } from '../components/common';

export default function PlayerSelect({ onSelect, onSettings }) {
  const { engine, animate } = useApp();
  const { width } = useWindowDimensions();
  const game = engine.config.game;
  const cardW = Math.min(width - 32, 520);
  return (
    <ScrollView contentContainerStyle={st.wrap}>
      <View style={st.top}>
        <View style={{ width: 44 }} />
        <View style={{ alignItems: 'center', flex: 1 }}>
          <Text style={st.logo}>AURA</Text>
          <Text style={st.logo2}>FARMERS</Text>
        </View>
        <Pressable accessibilityLabel="Settings" onPress={onSettings} hitSlop={12} style={st.gear}><Text style={{ fontSize: 22 }}>⚙️</Text></Pressable>
      </View>
      <Text style={st.tagline}>{game.tagline.toUpperCase()}</Text>
      <Text style={st.choose}>CHOOSE YOUR WARRIOR</Text>
      {engine.players().map((pl) => {
        const s = engine.summary(pl.id);
        return (
          <Pressable key={pl.id} accessibilityRole="button" accessibilityLabel={`Play as ${pl.name}`} onPress={() => onSelect(pl.id)}
            style={({ pressed }) => [st.card, { width: cardW, borderColor: pl.themeColor, shadowColor: pl.themeColor, transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
            <View style={st.scene}>
              <View style={StyleSheet.absoluteFill}><WorldArt world={s.world} width={cardW} height={170} /></View>
              <View style={st.charBox}><CharacterArt character={s.character} skinTone={pl.skinTone} hairColor={pl.hairColor} size={125} animate={animate} /></View>
              <View style={[st.levelBadge, { backgroundColor: pl.themeColor }]}><Text style={st.levelNum}>{s.level.level}</Text><Text style={st.levelLbl}>LEVEL</Text></View>
            </View>
            <View style={st.info}>
              <Text style={st.name}>{pl.name.toUpperCase()}</Text>
              <Text style={[st.title, { color: s.character.auraColor }]}>{s.character.name} · {s.level.title}</Text>
              <View style={st.row}>
                <Text style={st.big}>⚡ {s.totalPoints}<Text style={st.unit}> AURA</Text></Text>
                <Text style={st.meta}>🗡️ {s.today.answered}/{s.today.total} today</Text>
                <Text style={st.meta}>🔥 {s.dayStreak} day{s.dayStreak === 1 ? '' : 's'}</Text>
              </View>
              <AuraBar progress={s.level.progress} color={pl.themeColor} label={s.level.nextLevelPoints ? `${s.level.pointsToNext} Aura to Level ${s.level.level + 1}` : 'Max level'} animate={animate} />
              <View style={[st.play, { backgroundColor: pl.themeColor }]}><Text style={st.playText}>PLAY ▶</Text></View>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  wrap: { alignItems: 'center', paddingHorizontal: 16, paddingBottom: 40 },
  top: { flexDirection: 'row', alignItems: 'center', width: '100%', marginTop: 8 },
  gear: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: C.panel },
  logo: { color: C.gold, fontSize: 44, fontWeight: '900', letterSpacing: 8, textShadowColor: C.gold, textShadowRadius: 18, lineHeight: 48 },
  logo2: { color: C.white, fontSize: 26, fontWeight: '900', letterSpacing: 10, marginTop: -4 },
  tagline: { color: C.muted, fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginTop: 6, textAlign: 'center' },
  choose: { color: C.white, fontSize: 15, fontWeight: '900', letterSpacing: 3, marginTop: 18, marginBottom: 10 },
  card: { backgroundColor: C.panel, borderRadius: 22, borderWidth: 2.5, overflow: 'hidden', marginBottom: 16, shadowOpacity: 0.5, shadowRadius: 16, elevation: 8 },
  scene: { height: 170, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  charBox: { marginBottom: -6 },
  levelBadge: { position: 'absolute', top: 10, left: 10, width: 58, height: 58, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FFFFFF66' },
  levelNum: { color: C.white, fontSize: 24, fontWeight: '900', lineHeight: 26 },
  levelLbl: { color: C.white, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  info: { padding: 14 },
  name: { color: C.white, fontSize: 26, fontWeight: '900', letterSpacing: 2 },
  title: { fontSize: 13, fontWeight: '800', marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, flexWrap: 'wrap' },
  big: { color: C.gold, fontSize: 20, fontWeight: '900' },
  unit: { fontSize: 11, color: C.muted },
  meta: { color: C.white, fontSize: 13, fontWeight: '700' },
  play: { marginTop: 12, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  playText: { color: C.white, fontWeight: '900', fontSize: 17, letterSpacing: 2 },
});
