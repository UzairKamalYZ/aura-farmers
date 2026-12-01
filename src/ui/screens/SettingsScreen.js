import { useState } from 'react';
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

        <Text style={st.section}>PLAYER CUSTOMIZATION</Text>
        {engine.players().map((pl) => <PlayerControls key={pl.id} player={pl} />)}

        <Text style={st.section}>PARENT CORNER</Text>
        <Panel>
          <Text style={st.sub}>Questions: no daily limit (rounds of {engine.config.game.questionsPerRound}) · Bonus limit: {engine.config.bonuses.dailyBonusLimit} per day · Timezone: {engine.config.game.timezone}</Text>
          <Text style={[st.label, { marginTop: 10 }]}>Question bank ({engine.bank.playable().length} shared)</Text>
          {cats.filter((c) => c.enabled === false || counts[c.id]).map((c) => (
            <Text key={c.id} style={st.sub}>{c.icon} {c.name}: {c.enabled === false ? 'coming soon' : `${counts[c.id] || 0} questions`}</Text>
          ))}
          {engine.players().filter((pl) => engine.boosters(pl.id).total).map((pl) => (
            <Text key={pl.id} style={st.sub}>🚀 {pl.name}'s Aura Boosters: {engine.boosters(pl.id).total} questions</Text>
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

const DIFFICULTY_LABELS = { auto: 'AUTO', easy: 'EASY', medium: 'MEDIUM', hard: 'HARD' };
const DIFFICULTY_HELP = {
  auto: 'Gets harder as the warrior levels up.',
  easy: 'Mostly easy questions, no hard ones.',
  medium: 'A balanced mix with some hard questions.',
  hard: 'Mostly medium and hard questions.',
};

// One player's controls: difficulty, round size, categories and Aura Boosters.
// Saved per player; overrides "customization" in players.config.json.
function PlayerControls({ player }) {
  const { engine } = useApp();
  const game = engine.config.game;
  const [prefs, setPrefs] = useState(() => engine.playerPrefs(player.id));
  const [open, setOpen] = useState(false);
  const save = (patch) => setPrefs(engine.savePlayerPrefs(player.id, patch));
  const boost = engine.boosters(player.id);
  const cats = engine.config.categories.categories.filter((c) => c.enabled !== false && (engine.bank.countsByCategory()[c.id] || 0) > 0);
  const chosen = prefs.categories || cats.map((c) => c.id);
  const toggleCat = (id) => {
    const next = chosen.includes(id) ? chosen.filter((c) => c !== id) : [...chosen, id];
    if (!next.length) return; // keep at least one category
    save({ categories: next.length === cats.length ? null : next });
  };
  const seg = (options, value, onPick, label = (o) => String(o)) => (
    <View style={st.seg}>
      {options.map((o) => (
        <Pressable key={String(o)} onPress={() => onPick(o)} style={[st.segBtn, value === o && st.segOn]}
          accessibilityRole="button" accessibilityState={{ selected: value === o }}>
          <Text style={st.segText}>{label(o)}</Text>
        </Pressable>
      ))}
    </View>
  );

  return (
    <Panel glow={player.themeColor} style={{ marginBottom: 12 }}>
      <Pressable onPress={() => setOpen(!open)} style={st.playerHead} accessibilityRole="button">
        <View style={[st.dot, { backgroundColor: player.themeColor }]} />
        <View style={{ flex: 1 }}>
          <Text style={st.label}>{player.name}</Text>
          <Text style={st.sub}>
            {DIFFICULTY_LABELS[prefs.difficulty]} · rounds of {prefs.questionsPerRound}
            {boost.total ? ` · ${boost.remaining} boosters left (+${prefs.boosterReward})` : ''}
          </Text>
        </View>
        <Text style={st.chev}>{open ? '▲' : '▼'}</Text>
      </Pressable>
      {open && (
        <View>
          <Text style={[st.label, st.gap]}>Difficulty</Text>
          {seg(['auto', ...Object.keys(game.difficultyPresets || {})], prefs.difficulty, (v) => save({ difficulty: v }), (o) => DIFFICULTY_LABELS[o] || o.toUpperCase())}
          <Text style={st.sub}>{DIFFICULTY_HELP[prefs.difficulty]} Applies from the next round of questions.</Text>

          <Text style={[st.label, st.gap]}>Questions per round</Text>
          {seg(game.roundSizeOptions || [10, 20, 30], prefs.questionsPerRound, (v) => save({ questionsPerRound: v }))}
          <Text style={st.sub}>Also the daily goal. There is no daily limit.</Text>

          <Text style={[st.label, st.gap]}>Categories</Text>
          <View style={st.chips}>
            {cats.map((c) => {
              const on = chosen.includes(c.id);
              return (
                <Pressable key={c.id} onPress={() => toggleCat(c.id)} style={[st.chip, on && { backgroundColor: c.color, borderColor: C.white }]}
                  accessibilityRole="checkbox" accessibilityState={{ checked: on }}>
                  <Text style={st.chipText}>{c.icon} {c.name}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={[st.row, st.gap]}>
            <View style={{ flex: 1 }}>
              <Text style={st.label}>🚀 Aura Boosters</Text>
              <Text style={st.sub}>{boost.total ? `${boost.total} personal questions · ${boost.answered} done · ${boost.correct} correct` : 'No personal questions yet. Add some with "players": ["' + player.id + '"] in src/data/questions.'}</Text>
            </View>
            <Switch value={prefs.boostersEnabled !== false} onValueChange={(v) => save({ boostersEnabled: v })} trackColor={{ true: C.emerald }} />
          </View>
          <Text style={[st.label, st.gap]}>Aura per booster</Text>
          {seg(game.boosters?.rewardOptions || [50, 100, 150, 200], prefs.boosterReward, (v) => save({ boosterReward: v }), (o) => `+${o}`)}

          <GameButton small title="RESET TO DEFAULTS" color={C.midnight} style={{ marginTop: 14 }}
            onPress={() => setPrefs(engine.resetPlayerPrefs(player.id))} />
        </View>
      )}
    </Panel>
  );
}

const st = StyleSheet.create({
  playerHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 14, height: 14, borderRadius: 7 },
  chev: { color: C.muted, fontSize: 16, fontWeight: '900', padding: 6 },
  gap: { marginTop: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 999, backgroundColor: C.navy, borderWidth: 1, borderColor: C.panelBorder },
  chipText: { color: C.white, fontWeight: '800', fontSize: 13 },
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
