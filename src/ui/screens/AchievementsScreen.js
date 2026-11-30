import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { C } from '../theme';
import { useApp } from '../AppContext';
import { AuraBar, Header } from '../components/common';

export default function AchievementsScreen({ playerId, onBack }) {
  const { engine, animate } = useApp();
  const list = engine.achievements(playerId);
  const count = list.filter((a) => a.unlocked).length;
  return (
    <View style={{ flex: 1 }}>
      <Header title="Badge Gallery" onBack={onBack} />
      <Text style={st.count}>{count} / {list.length} BADGES COLLECTED</Text>
      <ScrollView contentContainerStyle={st.grid}>
        {list.map((a) => (
          <View key={a.id} style={[st.card, a.unlocked && { borderColor: C.gold }]}>
            <View style={[st.badge, a.unlocked ? st.gold : st.lockedBadge]}>
              <Text style={{ fontSize: 34, opacity: a.unlocked ? 1 : 0.35 }}>{a.unlocked ? a.icon : '🔒'}</Text>
            </View>
            <Text style={[st.name, !a.unlocked && { color: C.muted }]}>{a.name}</Text>
            <Text style={st.desc}>{a.description}</Text>
            {a.unlocked ? <Text style={st.done}>Unlocked {a.unlockedOn}</Text> : (
              <View style={{ width: '100%', marginTop: 6 }}>
                <AuraBar progress={a.progress.current / a.progress.target} height={8} color={C.electric} animate={animate} label={`${a.progress.current}/${a.progress.target}`} />
              </View>
            )}
            {a.reward?.auraPoints ? <Text style={st.reward}>+{a.reward.auraPoints} Aura</Text> : null}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  count: { color: C.gold, textAlign: 'center', fontWeight: '900', letterSpacing: 1.5, marginBottom: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', padding: 16, paddingBottom: 40, width: '100%', maxWidth: 640, alignSelf: 'center' },
  card: { width: '48.5%', backgroundColor: C.panel, borderRadius: 16, borderWidth: 2, borderColor: C.panelBorder, padding: 12, alignItems: 'center', marginBottom: 10 },
  badge: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', borderWidth: 4, marginBottom: 8 },
  gold: { backgroundColor: '#4A3510', borderColor: C.gold, shadowColor: C.gold, shadowOpacity: 0.8, shadowRadius: 12, elevation: 6 },
  lockedBadge: { backgroundColor: '#1A2238', borderColor: '#56607A' },
  name: { color: C.white, fontWeight: '900', fontSize: 14, textAlign: 'center' },
  desc: { color: C.muted, fontSize: 11, textAlign: 'center', marginTop: 3 },
  done: { color: C.success, fontSize: 11, fontWeight: '800', marginTop: 6 },
  reward: { color: C.gold, fontSize: 11, fontWeight: '800', marginTop: 4 },
});
