import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { C } from '../theme';
import { useApp } from '../AppContext';
import WorldArt from '../components/WorldArt';
import { Header } from '../components/common';

export default function WorldsScreen({ playerId, onBack }) {
  const { engine } = useApp();
  const { width } = useWindowDimensions();
  const { current, worlds } = engine.worlds(playerId);
  const w = Math.min(width, 640) - 32;
  return (
    <View style={{ flex: 1 }}>
      <Header title="Aura Kingdom" onBack={onBack} />
      <ScrollView contentContainerStyle={st.wrap}>
        {worlds.map((wd) => (
          <View key={wd.id} style={[st.card, { borderColor: wd.unlocked ? wd.palette.glow : C.locked }]}>
            <View>
              <WorldArt world={wd} width={w} height={w * 0.5} locked={!wd.unlocked} />
              {!wd.unlocked && <View style={st.lock}><Text style={{ fontSize: 40 }}>🔒</Text><Text style={st.lockText}>REACH LEVEL {wd.unlock.minLevel}</Text></View>}
              {wd.id === current.id && <View style={st.here}><Text style={st.hereText}>📍 YOU ARE HERE</Text></View>}
            </View>
            <View style={{ padding: 12 }}>
              <Text style={st.name}>{wd.name}</Text>
              <Text style={st.desc}>{wd.description}</Text>
              <Text style={st.reward}>🎁 {wd.rewards.join(' · ')}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40, width: '100%', maxWidth: 640, alignSelf: 'center' },
  card: { backgroundColor: C.panel, borderRadius: 18, borderWidth: 2, overflow: 'hidden', marginBottom: 14 },
  lock: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  lockText: { color: C.gold, fontWeight: '900', letterSpacing: 2, marginTop: 4 },
  here: { position: 'absolute', top: 10, right: 10, backgroundColor: C.gold, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  hereText: { color: C.navy, fontWeight: '900', fontSize: 11 },
  name: { color: C.white, fontSize: 20, fontWeight: '900' },
  desc: { color: C.muted, fontSize: 14, marginTop: 4 },
  reward: { color: C.gold, fontSize: 13, fontWeight: '700', marginTop: 6 },
});
