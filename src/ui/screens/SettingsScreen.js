import { Pressable, ScrollView, Share, StyleSheet, Switch, Text, View } from 'react-native';
import { C } from '../theme';
import { useApp } from '../AppContext';
import { GameButton, Header, Panel } from '../components/common';

export default function SettingsScreen({ onBack }) {
  const { engine, settings, setSettings, motion } = useApp();
  const counts = engine.bank.countsByCategory();
  const cats = engine.config.categories.categories;
  const toggle = (key, label, sub) => (
    <View style={st.row}>
      <View style={{ flex: 1 }}>
        <Text style={st.label}>{label}</Text>
        {sub ? <Text style={st.sub}>{sub}</Text> : null}
      </View>
      <Switch value={!!settings[key]} onValueChange={(v) => setSettings({ [key]: v })} trackColor={{ true: C.emerald }} />
    </View>
  );
  return (
    <View style={{ flex: 1 }}>
      <Header title="Settings" onBack={onBack} />
      <ScrollView contentContainerStyle={st.wrap}>
        <Panel>
          {toggle('sound', 'Sound effects & vibration', 'Follows the phone\'s silent switch')}
          {toggle('music', 'Adventure music')}
          {toggle('speech', 'Read aloud button', 'Hear questions and Flemish / French words')}
          <Text style={[st.label, { marginTop: 12 }]}>Animations</Text>
          <View style={st.seg}>
            {['full', 'reduced', 'off'].map((m) => (
              <Pressable key={m} onPress={() => setSettings({ animations: m })} style={[st.segBtn, settings.animations === m && st.segOn]}>
                <Text style={st.segText}>{m.toUpperCase()}</Text>
              </Pressable>
            ))}
          </View>
          {motion !== settings.animations && <Text style={st.sub}>Reduce Motion is on in the phone settings, so effects are reduced.</Text>}
        </Panel>

        <Text style={st.section}>PARENT CORNER</Text>
        <Panel>
          <Text style={st.sub}>Questions: no daily limit (rounds of {engine.config.game.questionsPerRound}) · Bonus limit: {engine.config.bonuses.dailyBonusLimit} per day · Timezone: {engine.config.game.timezone}</Text>
          <Text style={[st.label, { marginTop: 10 }]}>Question bank ({engine.bank.playable().length} active)</Text>
          {cats.map((c) => (
            <Text key={c.id} style={st.sub}>{c.icon} {c.name}: {c.enabled === false ? 'coming soon' : `${counts[c.id] || 0} questions`}</Text>
          ))}
          <Text style={[st.sub, { marginTop: 10 }]}>Content (players, questions, characters, worlds, levels, bonuses) is edited in the JSON files in src/config and src/data/questions.</Text>
          <GameButton small title="EXPORT PROGRESS (JSON)" color={C.midnight} style={{ marginTop: 12 }}
            onPress={() => Share.share({ message: JSON.stringify(engine.exportData()) }).catch(() => {})} />
        </Panel>
        <Text style={st.version}>Aura Farmers v1.0 · No ads · No purchases · Works offline</Text>
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40, width: '100%', maxWidth: 640, alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.panelBorder },
  label: { color: C.white, fontWeight: '800', fontSize: 16 },
  sub: { color: C.muted, fontSize: 13, marginTop: 2 },
  seg: { flexDirection: 'row', marginTop: 8, gap: 8 },
  segBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, backgroundColor: C.navy, alignItems: 'center', borderWidth: 1, borderColor: C.panelBorder },
  segOn: { backgroundColor: C.electric, borderColor: C.white },
  segText: { color: C.white, fontWeight: '900' },
  section: { color: C.white, fontWeight: '900', letterSpacing: 2, marginTop: 18, marginBottom: 8 },
  version: { color: C.muted, textAlign: 'center', marginTop: 20, fontSize: 12 },
});
