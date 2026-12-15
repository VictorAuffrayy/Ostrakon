import {
  BarlowSemiCondensed_500Medium,
  BarlowSemiCondensed_600SemiBold,
  BarlowSemiCondensed_700Bold,
  useFonts as useBarlow,
} from '@expo-google-fonts/barlow-semi-condensed';
import { Cinzel_700Bold, Cinzel_900Black, useFonts as useCinzel } from '@expo-google-fonts/cinzel';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { GameProvider, useGame } from './src/game/GameProvider';
import { AgoraScreen } from './src/screens/AgoraScreen';
import { ChapterMapOverlay } from './src/screens/ChapterMapOverlay';
import { EventsOverlay } from './src/screens/EventsOverlay';
import { FightOverlay } from './src/screens/FightOverlay';
import { GuildOverlay } from './src/screens/GuildOverlay';
import { InventoryOverlay } from './src/screens/InventoryOverlay';
import { QuestsOverlay } from './src/screens/QuestsOverlay';
import { PrepOverlay } from './src/screens/PrepOverlay';
import { HeroSheet } from './src/screens/HeroSheet';
import { HerosScreen } from './src/screens/HerosScreen';
import { HistoireScreen } from './src/screens/HistoireScreen';
import { Overlay } from './src/screens/nav';
import { OracleScreen } from './src/screens/OracleScreen';
import { RatesSheet } from './src/screens/RatesSheet';
import { SummonOverlay } from './src/screens/SummonOverlay';
import { TempleScreen } from './src/screens/TempleScreen';
import { Tab, TabBar } from './src/ui/TabBar';
import { C, F } from './src/ui/theme';

function Game() {
  const insets = useSafeAreaInsets();
  const { toast } = useGame();
  const [tab, setTab] = useState<Tab>('temple');
  // Une pile simple : la fiche d'un héros peut s'ouvrir par-dessus le récapitulatif d'invocation.
  const [overlays, setOverlays] = useState<Exclude<Overlay, null>[]>([]);
  const open = (o: Overlay) => setOverlays((s) => (o ? [...s, o] : s));
  const close = () => setOverlays((s) => s.slice(0, -1));
  // Remplace l'écran du dessus (préparation → combat → nouvelle préparation).
  const replace = (o: Exclude<Overlay, null>) => setOverlays((s) => [...s.slice(0, -1), o]);
  const go = (t: Tab) => { setOverlays([]); setTab(t); };

  const props = { go, open, topInset: insets.top };
  const Screen = { temple: TempleScreen, heros: HerosScreen, oracle: OracleScreen, histoire: HistoireScreen, agora: AgoraScreen }[tab];

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={{ flex: 1 }}><Screen {...props} /></View>
      <TabBar tab={tab} onChange={go} bottomInset={insets.bottom} />
      {overlays.map((o, i) => (
        <View key={i} style={StyleSheet.absoluteFill}>
          {o.kind === 'summon' ? (
            <SummonOverlay results={o.results} onClose={close} onOpenHero={(id) => open({ kind: 'hero', id })} />
          ) : o.kind === 'chapter' ? (
            <ChapterMapOverlay chapter={o.chapter} topInset={insets.top} onClose={close} onFight={(level) => open({ kind: 'prep', level })} />
          ) : o.kind === 'prep' ? (
            <PrepOverlay level={o.level} topInset={insets.top} onClose={close} onStart={() => replace({ kind: 'fight', level: o.level })} />
          ) : o.kind === 'fight' ? (
            <FightOverlay level={o.level} topInset={insets.top} onClose={close} onRetry={() => replace({ kind: 'prep', level: o.level })} />
          ) : o.kind === 'guild' ? (
            <GuildOverlay topInset={insets.top} onClose={close} />
          ) : o.kind === 'events' ? (
            <EventsOverlay topInset={insets.top} onClose={close} />
          ) : o.kind === 'quests' ? (
            <QuestsOverlay topInset={insets.top} onClose={close} go={go} open={open} />
          ) : o.kind === 'inventory' ? (
            <InventoryOverlay topInset={insets.top} onClose={close} onOpenHero={(id) => open({ kind: 'hero', id })} />
          ) : o.kind === 'hero' ? (
            <HeroSheet id={o.id} onClose={close} onPlace={() => go('temple')} />
          ) : (
            <RatesSheet onClose={close} topInset={insets.top} />
          )}
        </View>
      ))}
      {toast ? (
        <View pointerEvents="none" style={[styles.toast, { bottom: insets.bottom + 100 }]}>
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      ) : null}
    </View>
  );
}

export default function App() {
  const [cinzel] = useCinzel({ Cinzel_700Bold, Cinzel_900Black });
  const [barlow] = useBarlow({ BarlowSemiCondensed_500Medium, BarlowSemiCondensed_600SemiBold, BarlowSemiCondensed_700Bold });
  // Pendant le chargement des polices : l'illustration de démarrage.
  if (!cinzel || !barlow) {
    return (
      <View style={styles.root}>
        <Image source={require('./assets/identite/splash.jpg')} resizeMode="cover" style={{ flex: 1, width: '100%' }} />
      </View>
    );
  }
  return (
    <SafeAreaProvider>
      <GameProvider>
        <Game />
      </GameProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.wine },
  toast: { position: 'absolute', left: 24, right: 24, alignItems: 'center' },
  toastText: {
    fontFamily: F.uiBold, fontSize: 16, color: C.ink, backgroundColor: 'rgba(26,6,9,0.94)', borderColor: C.gold, borderWidth: 1.5,
    borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8, overflow: 'hidden', textAlign: 'center',
  },
});
