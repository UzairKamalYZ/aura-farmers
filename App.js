// Aura Farmers - Learn. Play. Evolve. Rule Your Aura Kingdom.
// Expo app (iPhone + Android). Game logic lives in src/core, content in src/config + src/data.
import { useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useKeepAwake } from 'expo-keep-awake';
import { AppProvider } from './src/ui/AppContext';
import { createEngine } from './src/ui/createEngine';
import { C } from './src/ui/theme';
import PlayerSelect from './src/ui/screens/PlayerSelect';
import Dashboard from './src/ui/screens/Dashboard';
import Quiz from './src/ui/screens/Quiz';
import CharacterScreen from './src/ui/screens/CharacterScreen';
import WorldsScreen from './src/ui/screens/WorldsScreen';
import AchievementsScreen from './src/ui/screens/AchievementsScreen';
import LeaderboardScreen from './src/ui/screens/LeaderboardScreen';
import StatsScreen from './src/ui/screens/StatsScreen';
import SettingsScreen from './src/ui/screens/SettingsScreen';

function Game() {
  const [nav, setNav] = useState({ screen: 'select', playerId: null, params: {} });
  const [tick, setTick] = useState(0); // re-read engine state after returning to a screen
  const go = (screen, params = {}, playerId = nav.playerId) => { setTick((t) => t + 1); setNav({ screen, playerId, params, from: nav.screen }); };
  const home = () => go(nav.playerId ? 'dashboard' : 'select');
  const pid = nav.playerId;

  // Phone back button / back gesture (Android): go back one step inside the game
  // instead of closing it. Only the player-select screen lets the phone handle it.
  const backRef = useRef(null);
  backRef.current = () => {
    if (nav.screen === 'select') return false;
    if (nav.screen === 'dashboard' || !nav.playerId) go('select');
    else home();
    return true;
  };
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => backRef.current());
    return () => sub.remove();
  }, []);

  let body;
  switch (nav.screen) {
    case 'select': body = <PlayerSelect onSelect={(id) => go('dashboard', {}, id)} onSettings={() => go('settings')} />; break;
    case 'dashboard': body = <Dashboard playerId={pid} go={go} />; break;
    case 'quiz': body = <Quiz key={`${nav.params.mode}:${nav.params.slotId || ''}:${tick}`} playerId={pid} {...nav.params} onExit={home} />; break;
    case 'character': body = <CharacterScreen playerId={pid} onBack={home} />; break;
    case 'worlds': body = <WorldsScreen playerId={pid} onBack={home} />; break;
    case 'achievements': body = <AchievementsScreen playerId={pid} onBack={home} />; break;
    case 'leaderboard': body = <LeaderboardScreen onBack={home} />; break;
    case 'stats': body = <StatsScreen playerId={pid} onBack={home} />; break;
    case 'settings': body = <SettingsScreen onBack={home} />; break;
    default: body = null;
  }
  return <View key={tick} style={{ flex: 1 }}>{body}</View>;
}

export default function App() {
  useKeepAwake();
  const state = useMemo(() => {
    try { return { engine: createEngine() }; } catch (e) { return { error: e }; }
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <StatusBar style="light" />
        {state.error ? (
          <ScrollView contentContainerStyle={{ padding: 20 }}>
            <Text style={styles.errTitle}>⚠️ Content problem</Text>
            <Text style={styles.err}>{state.error.message}</Text>
          </ScrollView>
        ) : (
          <AppProvider engine={state.engine}><Game /></AppProvider>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.navy },
  errTitle: { color: C.gold, fontSize: 22, fontWeight: '900', marginBottom: 10 },
  err: { color: C.white, fontSize: 14, lineHeight: 20 },
});
