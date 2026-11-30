// App-wide services: engine, settings, sound effects, music, speech, haptics.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

const SOUNDS = {
  correct: require('../assets/sounds/correct.wav'),
  wrong: require('../assets/sounds/wrong.wav'),
  aura: require('../assets/sounds/aura.wav'),
  bonus: require('../assets/sounds/bonus.wav'),
  levelup: require('../assets/sounds/levelup.wav'),
  evolve: require('../assets/sounds/evolve.wav'),
  tap: require('../assets/sounds/tap.wav'),
};
const MUSIC = require('../assets/sounds/music.wav');

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ engine, children }) {
  const [settings, setSettingsState] = useState(() => engine.settings());
  const [reduceMotion, setReduceMotion] = useState(false);
  const players = useRef({});
  const music = useRef(null);

  useEffect(() => {
    // Respect the iPhone silent switch (playsInSilentMode false) and other apps' audio.
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
    AccessibilityInfo.isReduceMotionEnabled?.().then((v) => setReduceMotion(!!v)).catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (v) => setReduceMotion(!!v));
    return () => sub?.remove?.();
  }, []);

  const setSettings = useCallback((patch) => {
    setSettingsState((s) => {
      const next = { ...s, ...patch };
      engine.saveSettings(next);
      return next;
    });
  }, [engine]);

  const play = useCallback((name) => {
    if (!settings.sound || !SOUNDS[name]) return;
    try {
      if (!players.current[name]) players.current[name] = createAudioPlayer(SOUNDS[name]);
      const p = players.current[name];
      p.seekTo(0);
      p.play();
    } catch (e) { /* audio unavailable */ }
  }, [settings.sound]);

  useEffect(() => {
    try {
      if (settings.music) {
        if (!music.current) {
          music.current = createAudioPlayer(MUSIC);
          music.current.loop = true;
          music.current.volume = 0.35;
        }
        music.current.play();
      } else if (music.current) music.current.pause();
    } catch (e) { /* audio unavailable */ }
  }, [settings.music]);

  const haptic = useCallback((kind) => {
    if (!settings.sound) return;
    const fn = kind === 'success' ? () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      : kind === 'soft' ? () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
        : () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    fn().catch(() => {});
  }, [settings.sound]);

  const speak = useCallback((text, language = 'en-GB') => {
    if (!settings.speech) return;
    Speech.stop();
    Speech.speak(text, { language, rate: 0.9 });
  }, [settings.speech]);

  // 'full' | 'reduced' | 'off'. The device's reduce-motion preference caps it at 'reduced'.
  const motion = settings.animations === 'off' ? 'off' : reduceMotion || settings.animations === 'reduced' ? 'reduced' : 'full';

  const value = useMemo(() => ({ engine, settings, setSettings, play, haptic, speak, motion, animate: motion !== 'off', fullMotion: motion === 'full' }),
    [engine, settings, setSettings, play, haptic, speak, motion]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
