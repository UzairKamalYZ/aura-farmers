import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { C } from '../theme';
import { useApp } from '../AppContext';
import { CharacterSvg } from '../components/CharacterArt';
import { Header, Stat } from '../components/common';

export default function LeaderboardScreen({ onBack }) {
  const { engine } = useApp();
  const lb = engine.leaderboard();
  return (
    <View style={{ flex: 1 }}>
      <Header title="Leaderboard" onBack={onBack} />
      <ScrollView contentContainerStyle={st.wrap}>
        <Text style={st.headline}>{lb.headline}</Text>
        {lb.rows.map((r) => {
          const pl = engine.player(r.id);
          return (
            <View key={r.id} style={[st.card, { borderColor: r.leading ? C.gold : r.themeColor }]}>
              <View style={st.top}>
                <View style={{ alignItems: 'center' }}>
                  {r.leading && <Text style={{ fontSize: 26 }}>👑</Text>}
                  <CharacterSvg character={r.character} skinTone={pl.skinTone} hairColor={pl.hairColor} size={90} />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={st.rank}>#{r.rank}</Text>
                  <Text style={st.name}>{r.name}</Text>
                  <Text style={[st.char, { color: r.character.auraColor }]}>{r.character.name}</Text>
                  <Text style={st.cheer}>{r.cheer}</Text>
                </View>
              </View>
              <View style={st.stats}>
                <Stat label="Level" value={r.level} />
                <Stat label="Lifetime Aura" value={r.totalPoints} color={C.gold} />
                <Stat label="Today" value={r.todayStandard} color={C.success} />
                <Stat label="Bonus today" value={r.todayBonus} color="#B08CFF" />
                <Stat label="Streak" value={`🔥${r.dayStreak}`} />
              </View>
            </View>
          );
        })}
        <Text style={st.foot}>Every question makes every warrior stronger. Keep learning together! 💪</Text>
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40, width: '100%', maxWidth: 640, alignSelf: 'center' },
  headline: { color: C.gold, fontSize: 20, fontWeight: '900', textAlign: 'center', marginBottom: 14 },
  card: { backgroundColor: C.panel, borderRadius: 18, borderWidth: 2.5, padding: 12, marginBottom: 14 },
  top: { flexDirection: 'row', alignItems: 'center' },
  rank: { color: C.muted, fontWeight: '900', fontSize: 14 },
  name: { color: C.white, fontSize: 24, fontWeight: '900' },
  char: { fontSize: 13, fontWeight: '800' },
  cheer: { color: C.white, fontSize: 13, fontWeight: '700', marginTop: 4 },
  stats: { flexDirection: 'row', marginTop: 10, borderTopWidth: 1, borderTopColor: C.panelBorder, paddingTop: 10 },
  foot: { color: C.muted, textAlign: 'center', marginTop: 6, fontWeight: '600' },
});
