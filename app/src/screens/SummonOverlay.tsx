// Animation d'invocation : autel → constellation → révélations (★5 et nouveaux ★4) → récapitulatif ×10.
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { RARITY_COLOR } from '../game/data';
import { useGame } from '../game/GameProvider';
import { heroRank, PullResult } from '../game/logic';
import { Float, Glow, ND, PopIn, Pulse, Spin } from '../ui/anim';
import { DECOR, SUMMON } from '../ui/assets';
import { HeroCard } from '../ui/HeroCard';
import { Laurel } from '../ui/icons';
import { Backdrop, Shard, Stars, tap } from '../ui/kit';
import { C, F, textShadow } from '../ui/theme';
import { buzz, play } from '../ui/sound';

type Step = 'altar' | 'stars' | { reveal: PullResult } | 'recap';

/** Autel de l'offrande (illustration générée). */
function Altar() {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Glow style={styles.altarGlow} min={0.15} max={0.55} duration={900} />
      <Pulse scale={1.03} duration={900}>
        <Image source={SUMMON.autel} resizeMode="contain" style={{ width: 240, height: 240 }} />
      </Pulse>
    </View>
  );
}

/** Constellation : dorée pour un ★5, teintée à la couleur de la rareté sinon. */
function Constellation({ color, big }: { color: string; big: boolean }) {
  return (
    <PopIn from={0.6}>
    <Image
      source={SUMMON.constellation}
      resizeMode="contain"
      style={{ width: 260, height: 300, tintColor: big ? undefined : color }}
    />
    </PopIn>
  );
}

export function SummonOverlay({ results, onClose, onOpenHero }: {
  results: PullResult[]; onClose: () => void; onOpenHero: (id: string) => void;
}) {
  const { state } = useGame();
  const { width, height } = useWindowDimensions();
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
    if (step === 'altar') play('autel');
    else if (step === 'stars') { play(top === 5 ? 'rare5' : top === 4 ? 'rare4' : 'rare3'); if (top === 5) buzz('heavy'); }
    else if (typeof step === 'object') play(step.reveal.hero.rarity === 5 ? 'rare5' : step.reveal.hero.rarity === 4 ? 'rare4' : 'rare3');
    else if (step === 'recap') play('pieces');
    Animated.timing(fade, { toValue: 1, duration: 450, easing: Easing.out(Easing.quad), useNativeDriver: ND }).start();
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
      <Backdrop source={DECOR.invocation} width={width} height={height} />
      <LinearGradient colors={['rgba(11,6,20,0.35)', 'rgba(26,6,9,0.55)', 'rgba(26,6,9,0.85)']} style={StyleSheet.absoluteFill} />
      <Glow style={[styles.glow, { backgroundColor: glow }]} min={0.1} max={0.3} duration={2400} />
      {step !== 'recap' && results.length > 1 ? (
        <Shard title="Passer ›" onPress={skip} style={styles.skip} textStyle={{ fontSize: 15 }} />
      ) : null}
      <Animated.View style={[styles.center, { opacity: fade }]}>
        {step === 'altar' ? (
          <>
            <Altar />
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
                <PopIn key={k} delay={k * 70} from={0.3}>
                  <HeroCard hero={r.hero} width={cardW} isNew={r.isNew} showRole={false} onPress={() => onOpenHero(r.hero.id)} />
                </PopIn>
              ))}
            </View>
            <Text style={styles.hint}>Toucher pour continuer</Text>
          </>
        ) : (
          <>
            <Stars n={step.reveal.hero.rarity} size={28} color={RARITY_COLOR[step.reveal.hero.rarity]} />
            <View style={{ marginVertical: 14, alignItems: 'center', justifyContent: 'center' }}>
              <Spin style={styles.burst} duration={14000}>
                <Image
                  source={SUMMON.eclat}
                  resizeMode="contain"
                  style={[{ width: '100%', height: '100%' }, step.reveal.hero.rarity === 5 ? null : { tintColor: RARITY_COLOR[step.reveal.hero.rarity], opacity: 0.6 }]}
                />
              </Spin>
              <PopIn key={i} from={0.4}>
                <Float amp={6} duration={3000}>
                  <HeroCard
                    hero={step.reveal.hero}
                    width={Math.min(200, width * 0.5)}
                    isNew={step.reveal.isNew}
                    rank={heroRank(state, step.reveal.hero.id)}
                  />
                </Float>
              </PopIn>
            </View>
            <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit>{step.reveal.hero.name}</Text>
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
  burst: { position: 'absolute', width: 440, height: 440 },
  altarGlow: { position: 'absolute', top: 10, width: 150, height: 150, borderRadius: 75, backgroundColor: '#ffb84a' },
  glow: { position: 'absolute', alignSelf: 'center', top: '20%', width: 420, height: 420, borderRadius: 210 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  skip: { position: 'absolute', top: 54, right: 16, zIndex: 2 },
  hint: { fontFamily: F.ui, fontSize: 17, color: C.inkDim, marginTop: 14, textAlign: 'center' },
  recapTitle: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 20 },
  recapText: { fontFamily: F.title, fontSize: 30, color: C.goldLight, ...textShadow },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, maxWidth: 400 },
  name: { fontFamily: F.title, fontSize: 32, color: C.ink, ...textShadow },
  ep: { fontFamily: F.ui, fontSize: 18, color: C.goldLight, fontStyle: 'italic' },
  quote: { fontFamily: F.ui, fontSize: 17, color: C.ink, marginTop: 10, textAlign: 'center', paddingHorizontal: 20 },
});
