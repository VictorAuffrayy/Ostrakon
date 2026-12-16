import {
  BarlowSemiCondensed_500Medium,
  BarlowSemiCondensed_600SemiBold,
  BarlowSemiCondensed_700Bold,
  useFonts as useBarlow,
} from '@expo-google-fonts/barlow-semi-condensed';
import { Cinzel_700Bold, Cinzel_900Black, useFonts as useCinzel } from '@expo-google-fonts/cinzel';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { GameProvider, useGame } from './src/game/GameProvider';
import { heroesReady, oracleReady, tutoStep, TutoStep } from './src/game/logic';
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
import { SettingsOverlay } from './src/screens/SettingsOverlay';
import { SummonOverlay } from './src/screens/SummonOverlay';
import { TempleScreen } from './src/screens/TempleScreen';
import { ReducedMotion } from './src/ui/anim';
import { CoachBubble, CoachIntro, CoachTarget } from './src/ui/Coach';
import { configureSound, setMusic } from './src/ui/sound';
import { Tab, TabBar } from './src/ui/TabBar';
import { C, F } from './src/ui/theme';

type CoachHint = { target: string | null; text: string; place: 'top' | 'bottom'; end?: boolean };

/** Conseil du tutoriel selon l'étape, l'onglet et l'écran du dessus. */
function coachFor(step: TutoStep | null, tab: Tab, top: string | null): CoachHint | null {
  if (!step || step === 'intro') return null;
  if (step === 'fight') {
    if (top === 'prep') return { target: 'prep-start', place: 'top', text: 'Votre équipe est prête : quatre héros, un Gardien devant. Touchez Combattre !' };
    if (top === 'fight') return { target: null, place: 'top', text: 'Vos héros combattent seuls. Leurs ultimes partent dès que la jauge dorée est pleine.' };
    if (top === 'chapter') return { target: 'map-fight', place: 'top', text: 'Touchez Combattre pour préparer la première étape.' };
    if (top) return null;
    if (tab === 'temple') return { target: 'temple-fight', place: 'top', text: 'Voici le Temple, votre base. Touchez Défier pour lancer votre premier combat.' };
    if (tab === 'histoire') return { target: 'histoire-go', place: 'top', text: "Touchez Continuer pour lancer l'étape suivante." };
    return { target: 'tab-temple', place: 'bottom', text: 'Revenez au Temple pour lancer votre premier combat.' };
  }
  if (step === 'summon') {
    if (top === 'fight') return { target: 'fight-back', place: 'top', text: 'Première victoire ! Revenez au Temple : il est temps de recruter.' };
    if (top) return null;
    if (tab === 'oracle') return { target: 'oracle-10', place: 'top', text: "Vous avez de quoi faire deux invocations ×10. Un ★4 au moins est garanti à chaque ×10 : touchez ×10 !" };
    return { target: 'tab-oracle', place: 'bottom', text: "Les dieux vous ont offert de l'ambroisie. Allez à l'Oracle invoquer de nouveaux héros." };
  }
  if (step === 'level') {
    if (top === 'hero') return { target: 'hero-level', place: 'top', text: "Touchez Niveau +1 : chaque niveau donne 12 % de puissance. L'or et l'ichor viennent des combats et du butin." };
    if (top) return null;
    if (tab === 'heros') return { target: 'heros-first', place: 'bottom', text: 'Touchez un héros pour ouvrir sa fiche.' };
    return { target: 'tab-heros', place: 'bottom', text: "Rendez vos héros plus forts : ouvrez l'onglet Héros." };
  }
  if (top) return null;
  return {
    target: null, place: 'top', end: true,
    text: "Parfait, Oracle. Récoltez le butin du Temple, remplissez les quêtes et avancez dans l'histoire. Si un combat résiste, montez vos héros.",
  };
}

function Game() {
  const insets = useSafeAreaInsets();
  const { toast, state, setState } = useGame();
  const [tab, setTab] = useState<Tab>('temple');
  // Une pile simple : la fiche d'un héros peut s'ouvrir par-dessus le récapitulatif d'invocation.
  // Chaque écran ouvert porte un numéro unique : relancer le même combat repart d'un écran neuf.
  const [overlays, setOverlays] = useState<{ o: Exclude<Overlay, null>; id: number }[]>([]);
  const seq = useRef(0);
  const entry = (o: Exclude<Overlay, null>) => ({ o, id: ++seq.current });
  const open = (o: Overlay) => { if (o) { const e = entry(o); setOverlays((s) => [...s, e]); } };
  const close = () => setOverlays((s) => s.slice(0, -1));
  // Remplace l'écran du dessus (préparation → combat → nouvelle préparation).
  const replace = (o: Exclude<Overlay, null>) => { const e = entry(o); setOverlays((s) => [...s.slice(0, -1), e]); };
  const go = (t: Tab) => { setOverlays([]); setTab(t); };

  const props = { go, open, topInset: insets.top };
  const top = overlays.length ? overlays[overlays.length - 1].o.kind : null;

  // Réglages : son et vibrations recopiés dans le module son ; animations réduites aussi si le téléphone le demande.
  const { music, sfx, haptics, reduceMotion } = state.settings;
  useEffect(() => configureSound({ music, sfx, haptics }), [music, sfx, haptics]);
  const [osReduce, setOsReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setOsReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setOsReduce);
    return () => sub.remove();
  }, []);
  // Musique de combat pendant un combat d'histoire, sinon celle du Temple.
  const fighting = overlays.some((e) => e.o.kind === 'fight');
  useEffect(() => setMusic(fighting ? 'combat' : 'temple'), [fighting]);

  const step = tutoStep(state);
  const hint = coachFor(step, tab, top);
  const skipTuto = () => setState({ ...state, tutorialIntro: true, tutorialDone: true });
  const Screen = { temple: TempleScreen, heros: HerosScreen, oracle: OracleScreen, histoire: HistoireScreen, agora: AgoraScreen }[tab];

  return (
    <ReducedMotion.Provider value={reduceMotion || osReduce}>
    <CoachTarget.Provider value={hint?.target ?? null}>
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={{ flex: 1 }}><Screen {...props} /></View>
      <TabBar tab={tab} onChange={go} bottomInset={insets.bottom} badges={{ heros: heroesReady(state), oracle: state.tutorialDone && oracleReady(state) }} />
      {overlays.map(({ o, id }) => (
        <View key={id} style={StyleSheet.absoluteFill}>
          {o.kind === 'summon' ? (
            <SummonOverlay results={o.results} onClose={close} onOpenHero={(id) => open({ kind: 'hero', id })} />
          ) : o.kind === 'chapter' ? (
            <ChapterMapOverlay chapter={o.chapter} topInset={insets.top} onClose={close} onFight={(level) => open({ kind: 'prep', level })} />
          ) : o.kind === 'prep' ? (
            <PrepOverlay level={o.level} topInset={insets.top} onClose={close} onStart={() => replace({ kind: 'fight', level: o.level })} />
          ) : o.kind === 'fight' ? (
            <FightOverlay
              level={o.level}
              topInset={insets.top}
              onClose={close}
              onRetry={() => replace({ kind: 'prep', level: o.level })}
              onAgain={() => replace({ kind: 'fight', level: o.level })}
              onNext={(next) => replace({ kind: 'prep', level: next })}
              onOpenHero={(id) => open({ kind: 'hero', id })}
            />
          ) : o.kind === 'guild' ? (
            <GuildOverlay topInset={insets.top} onClose={close} />
          ) : o.kind === 'events' ? (
            <EventsOverlay topInset={insets.top} onClose={close} />
          ) : o.kind === 'quests' ? (
            <QuestsOverlay topInset={insets.top} onClose={close} go={go} open={open} />
          ) : o.kind === 'inventory' ? (
            <InventoryOverlay topInset={insets.top} onClose={close} onOpenHero={(id) => open({ kind: 'hero', id })} />
          ) : o.kind === 'settings' ? (
            <SettingsOverlay topInset={insets.top} onClose={close} onRates={() => replace({ kind: 'rates' })} />
          ) : o.kind === 'hero' ? (
            <HeroSheet id={o.id} onClose={close} onPlace={() => go('temple')} />
          ) : (
            <RatesSheet onClose={close} topInset={insets.top} />
          )}
        </View>
      ))}
      {hint ? (
        <CoachBubble
          text={hint.text}
          place={hint.place}
          inset={hint.place === 'top' ? insets.top + (top === 'fight' ? 96 : 64) : insets.bottom + 96}
          onSkip={skipTuto}
          action={hint.end ? { label: 'Terminer', onPress: skipTuto } : undefined}
        />
      ) : null}
      {step === 'intro' ? (
        <CoachIntro onStart={() => setState({ ...state, tutorialIntro: true })} onSkip={skipTuto} />
      ) : null}
      {toast ? (
        <View pointerEvents="none" style={[styles.toast, { bottom: insets.bottom + 100 }]}>
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      ) : null}
    </View>
    </CoachTarget.Provider>
    </ReducedMotion.Provider>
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
