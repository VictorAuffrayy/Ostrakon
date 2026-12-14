// Animation d'invocation : autel → constellation → révélations (★5 et nouveaux ★4) → récapitulatif ×10.
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

import { RARITY_COLOR } from '../game/data';
import { useGame } from '../game/GameProvider';
import { awakening, PullResult } from '../game/logic';
import { HeroCard } from '../ui/HeroCard';
import { Laurel } from '../ui/icons';
import { Shard, Stars, tap } from '../ui/kit';
import { C, F, textShadow } from '../ui/theme';

type Step = 'altar' | 'stars' | { reveal: PullResult } | 'recap';

const STAR_POINTS: [number, number][] = [[60, 200], [100, 120], [150, 150], [190, 80], [240, 130], [210, 210], [150, 240]];

function Altar({ color }: { color: string }) {
  return (
    <Svg width={260} height={260} viewBox="0 0 300 300">
      <Ellipse cx="150" cy="262" rx="110" ry="14" fill="#000" opacity="0.5" />
      <Path d="M80 200h140l-12 60H92Z" fill="#cfc6b6" />
      <Rect x="70" y="188" width="160" height="14" rx="3" fill="#e9e2d4" />
      <Path d="M100 190q50 30 100 0Z" fill="#a8652a" />
      <Path d="M150 70c22 40 36 64 26 92-6 18-46 18-52 0-10-28 4-52 26-92Z" fill={color} opacity="0.85" />
      <Path d="M150 110c10 22 16 34 11 48-3 9-19 9-22 0-5-14 1-26 11-48Z" fill="#fff" opacity="0.85" />
    </Svg>
  );
}

function Constellation({ color, big }: { color: string; big: boolean }) {
  return (
    <Svg width={280} height={280} viewBox="0 0 300 300">
      <Path d={'M' + STAR_POINTS.map((p) => p.join(' ')).join('L')} fill="none" stroke={color} strokeWidth="2" />
      {STAR_POINTS.map(([x, y], i) => (
        <Circle key={i} cx={x} cy={y} r={big ? 7 : 5} fill={color} />
      ))}
      {STAR_POINTS.map(([x, y], i) => (
        <Circle key={'w' + i} cx={x} cy={y} r={2.5} fill="#fff" />
      ))}
    </Svg>
  );
}

export function SummonOverlay({ results, onClose, onOpenHero }: {
  results: PullResult[]; onClose: () => void; onOpenHero: (id: string) => void;
}) {
  const { state } = useGame();
  const { width } = useWindowDimensions();
  const top = Math.max(...results.map((r) => r.hero.rarity)) as 3 | 4 | 5;
  const steps = useMemo<Step[]>(() => {
    const reveals = results.filter((r) => r.hero.rarity === 5 || (r.isNew && r.hero.rarity === 4) || results.length === 1);
    return ['altar', 'stars', ...reveals.map((r) => ({ reveal: r })), ...(results.length > 1 ? (['recap'] as Step[]) : [])];
  }, [results]);
  const [i, setI] = useState(0);
  const fade = useRef(new Animated.Value(0)).current;
  const step = steps[i];

  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 450, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
    if (step === 'altar' || step === 'stars') {
      const t = setTimeout(() => next(), step === 'altar' ? 1100 : 1700);
      return () => clearTimeout(t);
    }
  }, [i]);

  function next() {
    if (i + 1 >= steps.length) onClose();
    else setI(i + 1);
  }
  // « Passer » s'arrête sur le prochain ★5, sinon va au récapitulatif.
  const skip = () => {
    tap();
    const j = steps.findIndex((s, k) => k > i && typeof s === 'object' && s.reveal.hero.rarity === 5);
    setI(j >= 0 ? j : steps.length - 1);
  };

  const glow = typeof step === 'object' ? RARITY_COLOR[step.reveal.hero.rarity] : RARITY_COLOR[top];
  const cardW = Math.min(64, (width - 92) / 5);

  return (
    <Pressable style={StyleSheet.absoluteFill} onPress={() => (step === 'altar' || step === 'stars' ? null : next())}>
      <LinearGradient colors={['#0b0614', '#2a0c15', '#1a0609']} style={StyleSheet.absoluteFill} />
      <View style={[styles.glow, { backgroundColor: glow, opacity: 0.18 }]} />
      {step !== 'recap' && results.length > 1 ? (
        <Shard title="Passer ›" onPress={skip} style={styles.skip} textStyle={{ fontSize: 15 }} />
      ) : null}
      <Animated.View style={[styles.center, { opacity: fade }]}>
        {step === 'altar' ? (
          <>
            <Altar color={RARITY_COLOR[top]} />
            <Text style={styles.hint}>L'offrande est déposée sur l'autel…</Text>
          </>
        ) : step === 'stars' ? (
          <>
            <Constellation color={RARITY_COLOR[top]} big={top === 5} />
            <Text style={styles.hint}>
              {top === 5 ? "Une constellation dorée s'embrase…" : top === 4 ? "Les étoiles brillent d'un éclat violet…" : "Les étoiles s'alignent…"}
            </Text>
          </>
        ) : step === 'recap' ? (
          <>
            <View style={styles.recapTitle}>
              <Laurel size={30} />
              <Text style={styles.recapText}>Invocation ×10</Text>
              <Laurel size={30} flip />
            </View>
            <View style={styles.grid}>
              {results.map((r, k) => (
                <HeroCard key={k} hero={r.hero} width={cardW} isNew={r.isNew} showRole={false} onPress={() => onOpenHero(r.hero.id)} />
              ))}
            </View>
            <Text style={styles.hint}>Toucher pour continuer</Text>
          </>
        ) : (
          <>
            <Stars n={step.reveal.hero.rarity} size={28} color={RARITY_COLOR[step.reveal.hero.rarity]} />
            <View style={{ marginVertical: 14 }}>
              <HeroCard
                hero={step.reveal.hero}
                width={Math.min(200, width * 0.5)}
                isNew={step.reveal.isNew}
                awakening={awakening(state, step.reveal.hero.id)}
              />
            </View>
            <Text style={styles.name}>{step.reveal.hero.name}</Text>
            <Text style={styles.ep}>{step.reveal.hero.epithet}</Text>
            <Text style={styles.quote}>« {step.reveal.hero.line} »</Text>
            <Text style={styles.hint}>Toucher pour continuer</Text>
          </>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  glow: { position: 'absolute', alignSelf: 'center', top: '20%', width: 420, height: 420, borderRadius: 210 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  skip: { position: 'absolute', top: 60, right: 16, zIndex: 2 },
  hint: { fontFamily: F.ui, fontSize: 17, color: C.inkDim, marginTop: 14, textAlign: 'center' },
  recapTitle: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 20 },
  recapText: { fontFamily: F.title, fontSize: 30, color: C.goldLight, ...textShadow },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, maxWidth: 400 },
  name: { fontFamily: F.title, fontSize: 32, color: C.ink, ...textShadow },
  ep: { fontFamily: F.ui, fontSize: 18, color: C.goldLight, fontStyle: 'italic' },
  quote: { fontFamily: F.ui, fontSize: 17, color: C.ink, marginTop: 10, textAlign: 'center', paddingHorizontal: 20 },
});
