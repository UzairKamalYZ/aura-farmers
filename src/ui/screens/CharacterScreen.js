import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { C } from '../theme';
import { useApp } from '../AppContext';
import CharacterArt, { CharacterSvg } from '../components/CharacterArt';
import { AuraBar, Header, Panel } from '../components/common';

export default function CharacterScreen({ playerId, onBack }) {
  const { engine, animate } = useApp();
  const pl = engine.player(playerId);
  const { family, current, path, level } = engine.character(playerId);
  return (
    <View style={{ flex: 1 }}>
      <Header title="My Character" onBack={onBack} />
      <ScrollView contentContainerStyle={st.wrap}>
        <View style={[st.hero, { shadowColor: current.auraColor }]}>
          <CharacterArt character={current} skinTone={pl.skinTone} hairColor={pl.hairColor} size={230} animate={animate} />
        </View>
        <Text style={st.name}>{current.name}</Text>
        <Text style={[st.family, { color: current.auraColor }]}>{family.name.toUpperCase()} · {current.stageName}</Text>
        <Text style={st.desc}>{family.description}</Text>
        <Panel style={{ marginTop: 14 }}>
          <Text style={st.label}>LEVEL {level.level} · {level.title}</Text>
          <AuraBar progress={level.progress} color={current.auraColor} animate={animate} label={level.nextLevelPoints ? `${level.pointsToNext} Aura to Level ${level.level + 1}` : 'Max'} />
          <Text style={[st.label, { marginTop: 12 }]}>EQUIPMENT</Text>
          <View style={st.tags}>
            {current.accessories.map((a) => <Text key={a} style={st.tag}>{a.replace(/-/g, ' ')}</Text>)}
          </View>
        </Panel>
        <Text style={st.section}>EVOLUTION PATH</Text>
        {path.map((c) => (
          <View key={c.id} style={[st.row, { borderColor: c.unlocked ? c.auraColor : C.locked }, c.id === current.id && { backgroundColor: '#22345A' }]}>
            <CharacterSvg character={c} skinTone={pl.skinTone} hairColor={pl.hairColor} size={70} silhouette={!c.unlocked} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={st.rowName}>{c.unlocked ? c.name : '??? Locked'}</Text>
              <Text style={st.rowSub}>{c.stageName} · Level {c.minLevel}+</Text>
              {!c.unlocked && <Text style={st.rowHint}>Keep learning to reveal this form!</Text>}
            </View>
            <Text style={{ fontSize: 22 }}>{c.id === current.id ? '⭐' : c.unlocked ? '✅' : '🔒'}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40, alignItems: 'stretch', width: '100%', maxWidth: 640, alignSelf: 'center' },
  hero: { alignItems: 'center', shadowOpacity: 0.8, shadowRadius: 30 },
  name: { color: C.white, fontSize: 28, fontWeight: '900', textAlign: 'center' },
  family: { fontSize: 13, fontWeight: '900', textAlign: 'center', letterSpacing: 1 },
  desc: { color: C.muted, textAlign: 'center', marginTop: 6, fontSize: 15 },
  label: { color: C.white, fontWeight: '900', marginBottom: 6, letterSpacing: 1 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { color: C.white, backgroundColor: C.navy, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, fontSize: 12, fontWeight: '700', textTransform: 'capitalize', overflow: 'hidden' },
  section: { color: C.white, fontWeight: '900', letterSpacing: 2, marginTop: 20, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.panel, borderRadius: 14, borderWidth: 2, padding: 8, marginBottom: 8 },
  rowName: { color: C.white, fontWeight: '900', fontSize: 16 },
  rowSub: { color: C.muted, fontWeight: '700', fontSize: 12 },
  rowHint: { color: C.gold, fontSize: 12, marginTop: 2 },
});
