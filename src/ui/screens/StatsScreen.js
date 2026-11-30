import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { C } from '../theme';
import { useApp } from '../AppContext';
import { Header, Panel, Stat } from '../components/common';

const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function StatsScreen({ playerId, onBack }) {
  const { engine } = useApp();
  const s = engine.stats(playerId);
  const maxPts = Math.max(1, ...s.last7Days.map((d) => d.points));
  return (
    <View style={{ flex: 1 }}>
      <Header title="My Statistics" onBack={onBack} />
      <ScrollView contentContainerStyle={st.wrap}>
        <Panel>
          <View style={st.row}>
            <Stat label="Answered" value={s.totalAnswered} />
            <Stat label="Correct" value={s.totalCorrect} color={C.success} />
            <Stat label="Learning" value={s.totalIncorrect} color={C.fire} />
            <Stat label="Accuracy" value={`${s.accuracy}%`} color={C.gold} />
          </View>
        </Panel>
        <Panel style={st.gap}>
          <View style={st.row}>
            <Stat label="Standard Aura" value={s.standardPoints} />
            <Stat label="Bonus Aura" value={s.bonusPoints} color="#B08CFF" />
            <Stat label="Lifetime Aura" value={s.totalPoints} color={C.gold} />
          </View>
          <View style={[st.row, { marginTop: 14 }]}>
            <Stat label="Level" value={s.level} />
            <Stat label="Highest level" value={s.highestLevel} />
            <Stat label="Day streak" value={`🔥${s.currentStreak}`} />
            <Stat label="Longest streak" value={s.longestStreak} />
          </View>
          <View style={[st.row, { marginTop: 14 }]}>
            <Stat label="Best combo" value={`⚡${s.bestAnswerStreak}`} />
            <Stat label="Days played" value={s.daysPlayed} />
          </View>
        </Panel>

        <Text style={st.section}>LAST 7 DAYS · AURA EARNED</Text>
        <Panel>
          <View style={st.chart}>
            {s.last7Days.map((d) => {
              const [y, m, dd] = d.day.split('-').map(Number);
              const wd = WEEKDAY[new Date(Date.UTC(y, m - 1, dd)).getUTCDay()];
              return (
                <View key={d.day} style={st.barCol}>
                  <Text style={st.barVal}>{d.points || ''}</Text>
                  <View style={[st.bar, { height: Math.max(4, (d.points / maxPts) * 110), backgroundColor: d.points ? C.gold : C.locked }]} />
                  <Text style={st.barLbl}>{wd}</Text>
                </View>
              );
            })}
          </View>
          <Text style={st.week}>This week: <Text style={{ color: C.gold }}>{s.thisWeekPoints}</Text>   ·   Last week: {s.lastWeekPoints}</Text>
        </Panel>

        <Text style={st.section}>CATEGORY POWER</Text>
        <Panel>
          {s.categories.map((c) => (
            <View key={c.id} style={{ marginBottom: 12 }}>
              <View style={st.catTop}>
                <Text style={st.catName}>{c.icon} {c.name}</Text>
                <Text style={st.catVal}>{c.correct}/{c.answered} · {c.accuracy}%</Text>
              </View>
              <View style={st.track}><View style={[st.fill, { width: `${c.accuracy}%`, backgroundColor: c.color }]} /></View>
            </View>
          ))}
        </Panel>
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40, width: '100%', maxWidth: 640, alignSelf: 'center' },
  row: { flexDirection: 'row' },
  gap: { marginTop: 12 },
  section: { color: C.white, fontWeight: '900', letterSpacing: 2, marginTop: 18, marginBottom: 8 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 150, justifyContent: 'space-between' },
  barCol: { alignItems: 'center', flex: 1 },
  bar: { width: 22, borderRadius: 6 },
  barVal: { color: C.gold, fontSize: 11, fontWeight: '800', marginBottom: 2 },
  barLbl: { color: C.muted, fontSize: 11, fontWeight: '700', marginTop: 4 },
  week: { color: C.white, textAlign: 'center', marginTop: 10, fontWeight: '700' },
  catTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  catName: { color: C.white, fontWeight: '800' },
  catVal: { color: C.muted, fontWeight: '700', fontSize: 12 },
  track: { height: 10, borderRadius: 5, backgroundColor: '#0A1224', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
});
