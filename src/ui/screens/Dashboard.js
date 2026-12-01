import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { C } from '../theme';
import { useApp } from '../AppContext';
import CharacterArt from '../components/CharacterArt';
import WorldArt from '../components/WorldArt';
import { AuraBar, BackButton, GameButton, Panel, Stat } from '../components/common';

const STATUS_TEXT = { available: 'PLAY', open: 'CONTINUE', done: 'DONE', locked: 'LOCKED', limit: 'TOMORROW' };

export default function Dashboard({ playerId, go }) {
  const { engine, animate } = useApp();
  const { width } = useWindowDimensions();
  const s = engine.summary(playerId);
  const pl = s.player;
  const bonus = engine.bonusMissions(playerId);
  const special = engine.dailySpecial(playerId);
  const boost = engine.boosters(playerId);
  const worlds = engine.worlds(playerId).worlds;
  const t = s.today;
  const heroW = Math.min(width, 640);
  const questLabel = t.completed ? 'ALL QUESTIONS CONQUERED ✔' : t.answered > 0 ? 'KEEP PLAYING ▶' : 'START AURA QUEST';

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={st.topbar}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 }}>
          <BackButton onPress={() => go('select')} />
          <View style={{ flexShrink: 1 }}>
          <Text style={st.hello}>WARRIOR</Text>
          <Text style={st.name} numberOfLines={1}>{pl.name.toUpperCase()}</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable accessibilityLabel="Settings" onPress={() => go('settings')} style={st.gear}><Text style={{ fontSize: 20 }}>⚙️</Text></Pressable>
        </View>
      </View>

      {/* Hero: character in their current world */}
      <Pressable onPress={() => go('character')} style={[st.hero, { width: heroW }]}>
        <View style={StyleSheet.absoluteFill}><WorldArt world={s.world} width={heroW} height={280} /></View>
        <View style={st.worldTag}><Text style={st.worldTagText}>📍 {s.world.name.toUpperCase()}</Text></View>
        <CharacterArt character={s.character} skinTone={pl.skinTone} hairColor={pl.hairColor} size={190} animate={animate} />
      </Pressable>

      <View style={st.body}>
        <Panel glow={s.character.auraColor} style={{ marginTop: -26 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={[st.lvl, { borderColor: s.character.auraColor }]}>
              <Text style={st.lvlNum}>{s.level.level}</Text>
              <Text style={st.lvlLbl}>LEVEL</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={st.charName}>{s.character.name}</Text>
              <Text style={st.title}>{s.level.title} · {s.character.familyName}</Text>
              <Text style={st.points}>⚡ {s.totalPoints} AURA POINTS</Text>
            </View>
          </View>
          <View style={{ marginTop: 10 }}>
            <AuraBar progress={s.level.progress} color={s.character.auraColor} animate={animate}
              label={s.level.nextLevelPoints ? `${s.totalPoints - s.level.levelMinPoints} / ${s.level.nextLevelPoints - s.level.levelMinPoints} · ${s.level.pointsToNext} Aura to Level ${s.level.level + 1}` : 'Legendary!'} />
          </View>
        </Panel>

        {/* Daily quest */}
        <Panel glow={C.gold} style={st.section}>
          <Text style={st.kicker}>⚔️ MISSION</Text>
          <Text style={st.questTitle}>YOUR AURA QUEST</Text>
          <AuraBar progress={Math.min(1, t.answered / t.goal)} color={C.gold} height={12} animate={animate}
            label={t.goalReached ? `Daily goal reached! ${t.answered} answered today` : `Daily goal: ${t.answered} / ${t.goal}`} />
          <View style={st.stats}>
            <Stat label="Today" value={t.answered} />
            <Stat label="Correct" value={t.correct} color={C.success} />
            <Stat label="Learning" value={t.incorrect} color={C.fire} />
            <Stat label="Left" value={t.remaining} />
            <Stat label="Aura today" value={`+${t.standardPoints + t.bonusPoints}`} color={C.gold} />
          </View>
          <GameButton title={questLabel} color={t.completed ? C.emerald : C.fire} disabled={t.completed} onPress={() => go('quiz', { mode: 'standard' })} />
          {t.completed
            ? <Text style={st.note}>⏳ {engine.config.game.messages.allDone}</Text>
            : t.goalReached && <Text style={st.note}>{engine.config.game.messages.dailyDone}</Text>}
        </Panel>

        {/* Personal Aura Boosters */}
        {boost.enabled && boost.total > 0 && (
          <Panel glow="#B08CFF" style={st.section}>
            <Text style={[st.kicker, { color: '#B08CFF' }]}>🚀 AURA BOOSTERS · +{boost.reward} AURA EACH</Text>
            <Text style={st.specialTitle}>Special challenges just for {pl.name}</Text>
            <AuraBar progress={boost.answered / boost.total} color="#B08CFF" height={10} animate={animate}
              label={`${boost.answered} / ${boost.total} done · ${boost.correct} correct`} />
            <GameButton title={boost.remaining ? (boost.answered ? 'NEXT BOOSTER ▶' : 'START BOOSTERS ▶') : 'ALL BOOSTERS DONE ✔'}
              color={boost.remaining ? C.purple : C.emerald} disabled={!boost.remaining} style={{ marginTop: 12 }}
              onPress={() => go('quiz', { mode: 'booster' })} />
            {!boost.remaining && <Text style={st.note}>⏳ {engine.config.game.messages.boostersDone}</Text>}
          </Panel>
        )}

        {/* Daily special */}
        {special && (
          <Panel style={st.section} glow={special.done ? C.emerald : undefined}>
            <Text style={st.kicker}>🌟 DAILY SPECIAL CHALLENGE · +{special.reward} AURA</Text>
            <Text style={st.specialTitle}>{special.title}</Text>
            <AuraBar progress={special.progress / special.target} color={C.emerald} height={10} label={special.done ? 'Complete!' : `${special.progress} / ${special.target}`} animate={animate} />
          </Panel>
        )}

        {/* Bonus missions */}
        {bonus.missions.length > 0 && (
          <View style={st.section}>
            <View style={st.rowBetween}>
              <Text style={st.sectionTitle}>BONUS MISSIONS</Text>
              <Text style={st.muted}>{bonus.used}/{bonus.limit} used today</Text>
            </View>
            {bonus.missions.map((m) => {
              const playable = m.status === 'available' || m.status === 'open';
              return (
                <Pressable key={m.slotId} disabled={!playable} onPress={() => go('quiz', { mode: 'bonus', slotId: m.slotId, bonusType: m.type })}
                  style={({ pressed }) => [st.bonus, { borderColor: playable ? m.color : C.locked, opacity: playable ? 1 : 0.6, transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
                  <View style={[st.bonusIcon, { backgroundColor: m.color + '33', borderColor: m.color }]}><Text style={{ fontSize: 26 }}>{m.status === 'locked' ? '🔒' : m.icon}</Text></View>
                  <View style={{ flex: 1, marginHorizontal: 10 }}>
                    <Text style={st.bonusName}>{m.name}</Text>
                    <Text style={st.bonusDesc} numberOfLines={2}>{m.status === 'locked' ? m.lockReason : m.description}</Text>
                    {m.result && <Text style={[st.bonusDesc, { color: m.result.correct ? C.success : C.muted }]}>{m.result.correct ? `Won +${m.result.points} Aura!` : 'Good try — new chance tomorrow!'}</Text>}
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[st.reward, { color: m.color }]}>{m.rewardOptions ? '+?' : `+${m.reward}`}</Text>
                    <Text style={st.status}>{STATUS_TEXT[m.status]}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        {/* Kingdom */}
        <View style={st.section}>
          <View style={st.rowBetween}>
            <Text style={st.sectionTitle}>MY AURA KINGDOM</Text>
            <Pressable onPress={() => go('worlds')}><Text style={st.link}>See all ›</Text></Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {worlds.map((w) => (
              <Pressable key={w.id} onPress={() => go('worlds')} style={[st.worldCard, { borderColor: w.unlocked ? w.palette.glow : C.locked }]}>
                <WorldArt world={w} width={150} height={84} locked={!w.unlocked} />
                <Text style={st.worldName} numberOfLines={1}>{w.unlocked ? w.name : `🔒 Level ${w.unlock.minLevel}`}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Navigation */}
        <View style={st.grid}>
          {[['character', '🛡️', 'My Character'], ['worlds', '🏰', 'My Worlds'], ['achievements', '🏅', 'Achievements'], ['leaderboard', '🏆', 'Leaderboard'], ['stats', '📊', 'My Statistics'], ['select', '⇄', 'Switch Player']].map(([to, icon, label]) => (
            <Pressable key={to} onPress={() => go(to)} style={({ pressed }) => [st.navBtn, { opacity: pressed ? 0.8 : 1 }]}>
              <Text style={{ fontSize: 28 }}>{icon}</Text>
              <Text style={st.navText}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  topbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8 },
  hello: { color: C.muted, fontSize: 11, fontWeight: '900', letterSpacing: 2 },
  name: { color: C.white, fontSize: 24, fontWeight: '900', letterSpacing: 2 },
  gear: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: C.panel },
  hero: { height: 280, alignSelf: 'center', alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden', paddingBottom: 20 },
  worldTag: { position: 'absolute', top: 10, left: 12, backgroundColor: '#0008', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  worldTagText: { color: C.white, fontWeight: '900', fontSize: 11, letterSpacing: 1 },
  body: { paddingHorizontal: 16, width: '100%', maxWidth: 640, alignSelf: 'center' },
  lvl: { width: 64, height: 64, borderRadius: 16, borderWidth: 3, alignItems: 'center', justifyContent: 'center', backgroundColor: C.navy },
  lvlNum: { color: C.white, fontSize: 26, fontWeight: '900', lineHeight: 28 },
  lvlLbl: { color: C.muted, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  charName: { color: C.white, fontSize: 19, fontWeight: '900' },
  title: { color: C.muted, fontSize: 12, fontWeight: '700' },
  points: { color: C.gold, fontSize: 15, fontWeight: '900', marginTop: 2 },
  section: { marginTop: 16 },
  kicker: { color: C.gold, fontSize: 11, fontWeight: '900', letterSpacing: 1.5 },
  questTitle: { color: C.white, fontSize: 22, fontWeight: '900', marginVertical: 8, letterSpacing: 1 },
  stats: { flexDirection: 'row', marginVertical: 12 },
  note: { color: C.muted, textAlign: 'center', marginTop: 8, fontSize: 13, fontWeight: '600' },
  specialTitle: { color: C.white, fontSize: 16, fontWeight: '800', marginVertical: 8 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sectionTitle: { color: C.white, fontSize: 15, fontWeight: '900', letterSpacing: 2 },
  muted: { color: C.muted, fontSize: 12, fontWeight: '700' },
  link: { color: C.electric, fontWeight: '900', fontSize: 14, padding: 6 },
  bonus: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.panel, borderRadius: 16, borderWidth: 2, padding: 12, marginBottom: 10 },
  bonusIcon: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  bonusName: { color: C.white, fontSize: 16, fontWeight: '900' },
  bonusDesc: { color: C.muted, fontSize: 12, fontWeight: '600', marginTop: 2 },
  reward: { fontSize: 20, fontWeight: '900' },
  status: { color: C.white, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  worldCard: { width: 150, borderRadius: 12, borderWidth: 2, overflow: 'hidden', marginRight: 10, backgroundColor: C.panel },
  worldName: { color: C.white, fontSize: 12, fontWeight: '800', padding: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 16 },
  navBtn: { width: '31.5%', aspectRatio: 1, backgroundColor: C.panel, borderRadius: 16, borderWidth: 1.5, borderColor: C.panelBorder, alignItems: 'center', justifyContent: 'center', marginBottom: 10, padding: 6 },
  navText: { color: C.white, fontSize: 12, fontWeight: '800', marginTop: 6, textAlign: 'center' },
});
