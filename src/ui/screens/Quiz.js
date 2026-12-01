// Mission screen for both the daily quest and bonus challenges.
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { C, DIFF } from '../theme';
import { useApp } from '../AppContext';
import { AuraBar, Chip, GameButton, Header, Panel } from '../components/common';
import Celebration from '../components/Celebration';
import CharacterArt from '../components/CharacterArt';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function Quiz({ playerId, mode, slotId, bonusType, onExit }) {
  const { engine, play, haptic, speak, animate, fullMotion } = useApp();
  const isBonus = mode === 'bonus';
  const isBooster = mode === 'booster';
  const categories = Object.fromEntries(engine.config.categories.categories.map((c) => [c.id, c]));
  const player = engine.player(playerId);

  const [item, setItem] = useState(null); // { question, index, total, mission }
  const [finished, setFinished] = useState(false);
  const [revealNeeded, setRevealNeeded] = useState(isBonus && bonusType === 'mystery');
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState(null);
  const [hint, setHint] = useState(false);
  const [queue, setQueue] = useState([]);
  const [current, setCurrent] = useState(null);
  const [error, setError] = useState(null);
  const after = useRef(null);
  const float = useRef(new Animated.Value(0)).current;
  const cardIn = useRef(new Animated.Value(1)).current;
  const flip = useRef(new Animated.Value(0)).current;

  const load = useCallback(() => {
    setSelected(null); setResult(null); setHint(false);
    try {
      if (isBonus) {
        const b = engine.startBonus(playerId, slotId);
        setItem({ question: b.question, mission: b.mission });
        play('bonus');
      } else if (isBooster) {
        const n = engine.nextBooster(playerId);
        if (!n) { setFinished(true); return; }
        setItem({ ...n, mission: { name: 'Aura Booster', icon: '🚀', color: C.purple, reward: n.reward } });
      } else {
        const n = engine.nextQuestion(playerId);
        if (!n) { setFinished(true); return; }
        setItem(n);
      }
      if (animate) { cardIn.setValue(0); Animated.timing(cardIn, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }
    } catch (e) { setError(e.message); }
  }, [engine, playerId, isBonus, isBooster, slotId, animate, cardIn, play]);

  useEffect(() => {
    if (!revealNeeded) load();
    else {
      // A mystery slot that was already opened goes straight to its question.
      const m = engine.bonusMissions(playerId).missions.find((x) => x.slotId === slotId);
      if (m && m.status === 'open') { setRevealNeeded(false); load(); }
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const reveal = () => {
    play('bonus'); haptic();
    if (animate) Animated.timing(flip, { toValue: 1, duration: 500, useNativeDriver: true }).start(() => { setRevealNeeded(false); load(); });
    else { setRevealNeeded(false); load(); }
  };

  const answer = (option) => {
    if (selected || !item) return;
    setSelected(option);
    try {
      const r = isBonus ? engine.answerBonus(playerId, slotId, option)
        : isBooster ? engine.answerBooster(playerId, item.question.id, option)
          : engine.answerStandard(playerId, item.question.id, option);
      setResult(r);
      if (r.correct) {
        play('correct'); haptic('success');
        setTimeout(() => play('aura'), 250);
        if (animate) { float.setValue(0); Animated.timing(float, { toValue: 1, duration: 1100, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }
      } else { play('wrong'); haptic('soft'); }
      setQueue(r.events || []);
    } catch (e) { setError(e.message); }
  };

  const next = () => {
    const proceed = () => { if (isBonus) onExit(); else if (result?.finished) setFinished(true); else load(); };
    if (queue.length) { after.current = proceed; setCurrent(queue[0]); setQueue(queue.slice(1)); return; }
    proceed();
  };
  const onCelebrationDone = () => {
    if (queue.length) { setCurrent(queue[0]); setQueue(queue.slice(1)); return; }
    setCurrent(null);
    const fn = after.current; after.current = null; fn?.();
  };

  const summary = engine.summary(playerId);

  if (error) {
    return (
      <View style={st.center}>
        <Text style={st.big}>🛡️</Text>
        <Text style={st.msg}>{error}</Text>
        <GameButton title="BACK TO KINGDOM" onPress={onExit} style={{ marginTop: 20, alignSelf: 'stretch' }} />
      </View>
    );
  }

  // Booster finished screen: every personal booster has been played.
  if (finished && isBooster) {
    const b = engine.boosters(playerId);
    return (
      <ScrollView contentContainerStyle={st.center}>
        <Text style={st.kicker}>AURA BOOSTERS</Text>
        <Text style={st.doneTitle}>ALL BOOSTERS CONQUERED!</Text>
        <CharacterArt character={summary.character} skinTone={player.skinTone} hairColor={player.hairColor} size={180} animate={animate} />
        <Text style={st.score}>{b.correct} / {b.total}</Text>
        <Text style={st.msg}>+{b.correct * b.reward} Aura from boosters</Text>
        <Panel glow={C.purple} style={{ marginTop: 20, alignSelf: 'stretch' }}>
          <Text style={[st.msg, { fontSize: 40 }]}>⏳</Text>
          <Text style={[st.msg, { color: C.gold, fontWeight: '900' }]}>NEW BOOSTERS COMING SOON</Text>
          <Text style={[st.msg, { color: C.muted, marginTop: 8 }]}>{engine.config.game.messages.boostersDone}</Text>
        </Panel>
        <GameButton title="BACK TO KINGDOM" color={C.purple} onPress={onExit} style={{ marginTop: 24, alignSelf: 'stretch' }} />
      </ScrollView>
    );
  }

  // Shown when every question has been answered: no more questions until new ones ship.
  if (finished) {
    const t = summary.today;
    return (
      <ScrollView contentContainerStyle={st.center}>
        <Text style={st.kicker}>AURA QUEST</Text>
        <Text style={st.doneTitle}>ALL QUESTIONS CONQUERED!</Text>
        <CharacterArt character={summary.character} skinTone={player.skinTone} hairColor={player.hairColor} size={180} animate={animate} />
        {t.answered > 0 && <Text style={st.score}>{t.correct} / {t.answered}</Text>}
        {t.answered > 0 && <Text style={st.msg}>+{t.standardPoints} Aura Energy today</Text>}
        <Panel glow={C.gold} style={{ marginTop: 20, alignSelf: 'stretch' }}>
          <Text style={[st.msg, { fontSize: 40 }]}>⏳</Text>
          <Text style={[st.msg, { color: C.gold, fontWeight: '900' }]}>NEW QUESTIONS COMING SOON</Text>
          <Text style={[st.msg, { color: C.muted, marginTop: 8 }]}>{engine.config.game.messages.allDone}</Text>
        </Panel>
        <GameButton title="BONUS MISSIONS & KINGDOM" color={C.purple} onPress={onExit} style={{ marginTop: 24, alignSelf: 'stretch' }} />
      </ScrollView>
    );
  }

  if (revealNeeded) {
    const rotateY = flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] });
    return (
      <View style={{ flex: 1 }}>
        <Header title="Mystery Challenge" onBack={onExit} />
        <View style={st.center}>
          <Pressable onPress={reveal} accessibilityRole="button" accessibilityLabel="Reveal mystery card">
            <Animated.View style={[st.mystery, { transform: [{ perspective: 800 }, { rotateY }] }]}>
              <Text style={{ fontSize: 80 }}>🔮</Text>
              <Text style={st.mysteryText}>MYSTERY CARD</Text>
              <Text style={st.mysterySub}>Tap to reveal your challenge</Text>
            </Animated.View>
          </Pressable>
        </View>
      </View>
    );
  }

  if (!item) return <View style={st.center}><Text style={st.msg}>Loading mission…</Text></View>;

  const q = item.question;
  const cat = categories[q.category] || {};
  const hasBanner = isBonus || isBooster;
  const accent = hasBanner ? item.mission.color : cat.color || C.electric;
  const floatY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -90] });
  const floatOp = float.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] });
  const translateY = cardIn.interpolate({ inputRange: [0, 1], outputRange: [30, 0] });

  return (
    <View style={{ flex: 1 }}>
      <Header
        title={isBonus ? item.mission.name : isBooster ? `Booster ${item.index} / ${item.total}` : `Mission ${item.index} · ${item.total - item.index} left`}
        onBack={onExit}
        right={<View style={st.pill}><Text style={st.pillText}>⚡ {result ? result.totalPoints : summary.totalPoints}</Text></View>}
      />
      {!isBonus && <View style={{ paddingHorizontal: 16 }}><AuraBar progress={(item.index - (result ? 0 : 1)) / item.total} color={C.gold} height={10} animate={animate} /></View>}
      <ScrollView contentContainerStyle={st.scroll}>
        <Animated.View style={{ opacity: cardIn, transform: [{ translateY }] }}>
          <Panel glow={accent} style={hasBanner ? { backgroundColor: '#1E1840' } : null}>
            {hasBanner && (
              <View style={[st.bonusBanner, { backgroundColor: accent }]}>
                <Text style={st.bonusBannerText}>{item.mission.icon} {item.mission.name.toUpperCase()} · +{item.mission.reward} AURA</Text>
              </View>
            )}
            <View style={st.chips}>
              <Chip text={`${cat.icon || ''} ${cat.name || q.category}`} color={cat.color || C.electric} />
              <Chip text={q.difficulty} color={DIFF[q.difficulty] || C.gold} style={{ marginLeft: 8 }} />
            </View>
            <Text style={st.question}>{q.text}</Text>
            {q.image?.type === 'emoji' && <Text style={st.emojiImage} accessibilityLabel="Question picture">{q.image.value}</Text>}
            <View style={st.tools}>
              <Pressable style={st.tool} accessibilityLabel="Read aloud" onPress={() => (q.audio ? speak(q.audio.text, q.audio.lang) : speak(q.text, q.language === 'nl' ? 'nl-BE' : q.language === 'fr' ? 'fr-BE' : undefined))}>
                <Text style={st.toolText}>🔊 {q.audio ? 'Hear the word' : 'Read aloud'}</Text>
              </Pressable>
              {q.hint && !result && (
                <Pressable style={st.tool} accessibilityLabel="Show hint" onPress={() => setHint(true)}>
                  <Text style={st.toolText}>💡 Hint</Text>
                </Pressable>
              )}
            </View>
            {hint && !result && <Text style={st.hint}>💡 {q.hint}</Text>}
          </Panel>
        </Animated.View>

        <View style={{ marginTop: 14 }}>
          {q.options.map((o, i) => {
            const isCorrect = result && o === result.correctAnswer;
            const isWrongPick = result && o === selected && !result.correct;
            const bg = isCorrect ? C.success : isWrongPick ? C.error : C.panel;
            return (
              <Pressable key={o} disabled={!!selected} onPress={() => answer(o)} accessibilityRole="button" accessibilityLabel={o}
                style={({ pressed }) => [st.option, { backgroundColor: bg, borderColor: isCorrect ? '#7CFFB2' : selected === o ? C.white : C.panelBorder, opacity: result && !isCorrect && !isWrongPick ? 0.45 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
                <View style={[st.letter, { backgroundColor: accent }]}><Text style={st.letterText}>{LETTERS[i]}</Text></View>
                <Text style={st.optionText}>{o}</Text>
                {isCorrect && <Text style={st.mark}>✓</Text>}
              </Pressable>
            );
          })}
        </View>

        {result && (
          <Panel glow={result.correct ? C.success : C.gold} style={{ marginTop: 6 }}>
            <Text style={[st.feedback, { color: result.correct ? C.success : C.gold }]}>{result.message}</Text>
            {!result.correct && <Text style={st.answerLine}>Correct answer: <Text style={{ color: C.success }}>{result.correctAnswer}</Text></Text>}
            {!!result.explanation && <Text style={st.explain}>📖 {result.explanation}</Text>}
            <GameButton title={isBonus ? 'BACK TO KINGDOM' : result.finished ? 'SEE RESULTS' : isBooster ? 'NEXT BOOSTER ▶' : 'NEXT QUESTION ▶'} color={result.correct ? C.emerald : C.electric} onPress={next} style={{ marginTop: 14 }} />
          </Panel>
        )}
      </ScrollView>

      {result?.correct && animate && (
        <Animated.View pointerEvents="none" style={[st.float, { opacity: floatOp, transform: [{ translateY: floatY }, { scale: fullMotion ? 1.2 : 1 }] }]}>
          <Text style={st.floatText}>+{result.points} ⚡</Text>
        </Animated.View>
      )}
      <Celebration event={current} player={player} onDone={onCelebrationDone} />
    </View>
  );
}

const st = StyleSheet.create({
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  scroll: { padding: 16, paddingBottom: 40, width: '100%', maxWidth: 640, alignSelf: 'center' },
  big: { fontSize: 64 },
  msg: { color: C.white, fontSize: 17, fontWeight: '700', textAlign: 'center', marginTop: 8 },
  kicker: { color: C.gold, fontWeight: '900', letterSpacing: 2 },
  doneTitle: { color: C.white, fontSize: 30, fontWeight: '900', marginVertical: 8 },
  score: { color: C.gold, fontSize: 48, fontWeight: '900' },
  pill: { backgroundColor: '#3A2A0A', borderColor: C.gold, borderWidth: 1.5, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { color: C.gold, fontWeight: '900' },
  bonusBanner: { borderRadius: 10, paddingVertical: 6, paddingHorizontal: 10, marginBottom: 10, alignSelf: 'flex-start' },
  bonusBannerText: { color: C.white, fontWeight: '900', fontSize: 12, letterSpacing: 1 },
  chips: { flexDirection: 'row' },
  question: { color: C.white, fontSize: 22, fontWeight: '800', marginTop: 12, lineHeight: 30 },
  emojiImage: { fontSize: 96, textAlign: 'center', marginVertical: 8 },
  tools: { flexDirection: 'row', marginTop: 12, gap: 8, flexWrap: 'wrap' },
  tool: { backgroundColor: C.navy, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: C.panelBorder },
  toolText: { color: C.white, fontWeight: '800', fontSize: 13 },
  hint: { color: C.gold, marginTop: 10, fontSize: 15, fontWeight: '700' },
  option: { flexDirection: 'row', alignItems: 'center', minHeight: 62, borderRadius: 16, borderWidth: 2, marginBottom: 10, paddingHorizontal: 12 },
  letter: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  letterText: { color: C.white, fontWeight: '900', fontSize: 16 },
  optionText: { color: C.white, fontSize: 18, fontWeight: '800', flex: 1, paddingVertical: 10 },
  mark: { color: C.white, fontSize: 22, fontWeight: '900' },
  feedback: { fontSize: 20, fontWeight: '900', textAlign: 'center' },
  answerLine: { color: C.white, fontSize: 16, fontWeight: '800', marginTop: 10, textAlign: 'center' },
  explain: { color: C.white, fontSize: 15, marginTop: 10, lineHeight: 22 },
  float: { position: 'absolute', top: '40%', alignSelf: 'center' },
  floatText: { color: C.gold, fontSize: 44, fontWeight: '900', textShadowColor: C.gold, textShadowRadius: 20 },
  mystery: { width: 240, height: 320, borderRadius: 24, backgroundColor: '#2A1A50', borderWidth: 4, borderColor: C.purple, alignItems: 'center', justifyContent: 'center', shadowColor: C.purple, shadowOpacity: 0.9, shadowRadius: 30, elevation: 12 },
  mysteryText: { color: C.white, fontSize: 24, fontWeight: '900', letterSpacing: 2, marginTop: 12 },
  mysterySub: { color: C.muted, fontWeight: '700', marginTop: 6 },
});
