// Séquence d'ascension d'un héros : charge (sceau, colonne de lumière, étincelles),
// éclair, puis révélation de la carte au nouveau rang avec ses étoiles et le gain de puissance.
// Un toucher accélère jusqu'à la révélation, un second ferme.
import { LinearGradient } from 'expo-linear-gradient';
import { useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Hero, LEVEL_CAP, RANKS } from '../game/data';
import { fmt } from '../game/logic';
import { ND, ReducedMotion, Spin } from './anim';
import { FX, SUMMON } from './assets';
import { HeroCard, RankStars } from './HeroCard';
import { buzz, play } from './sound';
import { C, F, textShadow } from './theme';

const CHARGE_MS = 1300;
const SPARKS = 18;

export function AscensionFx({ hero, from, to, powerFrom, powerTo, onDone }: {
  hero: Hero; from: number; to: number; powerFrom: number; powerTo: number; onDone: () => void;
}) {
  const { width, height } = useWindowDimensions();
  const reduced = useContext(ReducedMotion);
  const color = RANKS[to].color;
  const big = to >= 4; // Légendaire et au-delà : éclair plus fort.

  const [dim] = useState(() => new Animated.Value(0));
  const [charge] = useState(() => new Animated.Value(0));
  const [flash] = useState(() => new Animated.Value(0));
  const [reveal] = useState(() => new Animated.Value(0));
  const [stats] = useState(() => new Animated.Value(0));
  const [phase, setPhase] = useState<'charge' | 'reveal' | 'done'>(reduced ? 'reveal' : 'charge');
  const [power, setPower] = useState(powerFrom);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  /** Éclair et révélation (sans changer la phase : l'appelant s'en charge). */
  const runReveal = () => {
    charge.stopAnimation();
    play(big ? 'rare5' : 'rare4');
    buzz('heavy');
    Animated.sequence([
      Animated.timing(flash, { toValue: 1, duration: reduced ? 0 : 110, useNativeDriver: ND }),
      Animated.timing(flash, { toValue: 0, duration: reduced ? 0 : 520, useNativeDriver: ND }),
    ]).start();
    Animated.spring(reveal, { toValue: 1, friction: 6, tension: 70, useNativeDriver: ND }).start();
    stats.setValue(0);
    Animated.timing(stats, { toValue: 1, duration: 900, delay: 650, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    timers.current.push(setTimeout(() => setPhase('done'), 1500));
  };
  const toReveal = () => {
    setPhase('reveal');
    runReveal();
  };

  useEffect(() => {
    const id = stats.addListener(({ value }) => setPower(Math.round(powerFrom + (powerTo - powerFrom) * value)));
    Animated.timing(dim, { toValue: 1, duration: 280, useNativeDriver: ND }).start();
    if (reduced) {
      dim.setValue(1);
      runReveal();
    } else {
      play('autel');
      Animated.timing(charge, { toValue: 1, duration: CHARGE_MS, delay: 200, easing: Easing.in(Easing.quad), useNativeDriver: ND })
        .start(({ finished }) => { if (finished) toReveal(); });
    }
    const t = timers.current;
    return () => { stats.removeListener(id); t.forEach(clearTimeout); };
    // Séquence jouée une seule fois, à l'ouverture.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPress = () => {
    if (phase === 'charge') toReveal();
    else if (phase === 'done') onDone();
  };

  const cardW = Math.min(190, width * 0.48);
  const sigil = Math.min(width * 0.95, 380);
  const spin = charge.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '220deg'] });
  const shake = charge.interpolate({ inputRange: [0, 0.6, 0.7, 0.8, 0.9, 1], outputRange: [0, 0, -3, 3, -4, 4] });
  const cardY = height * 0.36;

  return (
    <Pressable style={StyleSheet.absoluteFill} onPress={onPress} accessibilityRole="button" accessibilityLabel="Continuer">
      <Animated.View style={[StyleSheet.absoluteFill, styles.dim, { opacity: dim }]} />

      {phase === 'charge' ? (
        <View pointerEvents="none" style={[styles.center, { top: cardY }]}>
          {/* Colonne de lumière qui monte du sol */}
          <Animated.View style={[styles.pillar, { opacity: charge, transform: [{ scaleY: charge }] }]}>
            <LinearGradient colors={['transparent', color, 'transparent']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
          </Animated.View>
          <Animated.View style={{ position: 'absolute', opacity: charge, transform: [{ rotate: spin }, { scaleY: 0.45 }] }}>
            <Image source={FX.sceau} resizeMode="contain" style={{ width: sigil, height: sigil, tintColor: color }} />
          </Animated.View>
          {/* Étincelles qui convergent vers le héros */}
          {Array.from({ length: SPARKS }, (_, i) => {
            const a = (i / SPARKS) * Math.PI * 2;
            const r = sigil * (0.45 + (i % 3) * 0.08);
            const start = (i % 6) * 0.08;
            const p = charge.interpolate({ inputRange: [start, Math.min(1, start + 0.55), 1], outputRange: [0, 1, 1], extrapolate: 'clamp' });
            return (
              <Animated.View
                key={i}
                style={[styles.spark, {
                  backgroundColor: i % 2 ? '#fff6d0' : color,
                  opacity: p.interpolate({ inputRange: [0, 0.2, 0.9, 1], outputRange: [0, 1, 1, 0] }),
                  transform: [
                    { translateX: p.interpolate({ inputRange: [0, 1], outputRange: [Math.cos(a) * r, 0] }) },
                    { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [Math.sin(a) * r * 0.6, 0] }) },
                  ],
                }]}
              />
            );
          })}
          <Animated.View style={{ transform: [{ translateX: shake }] }}>
            <HeroCard hero={hero} width={cardW} rank={from} showRole={false} />
          </Animated.View>
        </View>
      ) : (
        <View pointerEvents="none" style={[styles.center, { top: cardY }]}>
          <Spin style={{ position: 'absolute', width: 560, height: 560 }} duration={9000}>
            <Image source={SUMMON.eclat} resizeMode="contain" style={{ width: '100%', height: '100%', tintColor: color, opacity: 0.85 }} />
          </Spin>
          <Animated.View
            style={{
              position: 'absolute',
              opacity: reveal.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }),
              transform: [{ scale: reveal.interpolate({ inputRange: [0, 1], outputRange: [1.6, 1] }) }],
            }}
          >
            <Image source={FX.couronne} resizeMode="contain" style={{ width: cardW * 2.1, height: cardW * 2.1 * 0.93 }} />
          </Animated.View>
          <Animated.View style={{ opacity: reveal, transform: [{ scale: reveal.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}>
            <HeroCard hero={hero} width={cardW} rank={to} showRole={false} />
          </Animated.View>
        </View>
      )}

      {phase !== 'charge' ? (
        <View pointerEvents="none" style={[styles.texts, { top: cardY + cardW * 0.85 + 24 }]}>
          <Animated.View style={{ alignItems: 'center', gap: 6, opacity: reveal }}>
            <Text style={styles.label}>Ascension</Text>
            <Text style={[styles.rank, { color }]}>{RANKS[to].name}</Text>
            <RankStars rank={to} size={30} />
          </Animated.View>
          <Animated.View style={[styles.statBox, { opacity: stats.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 1, 1] }) }]}>
            <Text style={styles.stat}>⚔ {fmt(powerFrom)}  →  <Text style={{ color: C.goldLight }}>{fmt(power)}</Text></Text>
            <Text style={styles.statSub}>Niveau max {LEVEL_CAP[from]}  →  {LEVEL_CAP[to]}</Text>
          </Animated.View>
          {phase === 'done' ? <Text style={styles.hint}>Touchez pour continuer</Text> : null}
        </View>
      ) : (
        <View pointerEvents="none" style={[styles.texts, { top: cardY + cardW * 0.85 + 40 }]}>
          <Text style={styles.label}>{hero.name} rassemble sa puissance…</Text>
        </View>
      )}

      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#fffbe8', opacity: flash }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  dim: { backgroundColor: 'rgba(8,3,6,0.95)' },
  center: { position: 'absolute', left: 0, right: 0, height: 0, alignItems: 'center', justifyContent: 'center' },
  pillar: { position: 'absolute', width: 150, height: 900 },
  spark: { position: 'absolute', width: 7, height: 7, borderRadius: 4 },
  texts: { position: 'absolute', left: 16, right: 16, alignItems: 'center', gap: 14 },
  label: { fontFamily: F.uiBold, fontSize: 16, color: '#fff3e0', letterSpacing: 2, textTransform: 'uppercase', ...textShadow },
  rank: { fontFamily: F.titleBlack, fontSize: 44, textAlign: 'center', textShadowColor: '#000', textShadowRadius: 10, textShadowOffset: { width: 0, height: 2 } },
  statBox: { alignItems: 'center', gap: 4, backgroundColor: 'rgba(30,10,16,0.85)', borderWidth: 1.5, borderColor: C.gold, borderRadius: 8, paddingHorizontal: 16, paddingVertical: 8 },
  stat: { fontFamily: F.uiBold, fontSize: 22, color: C.ink },
  statSub: { fontFamily: F.ui, fontSize: 15, color: C.inkDim },
  hint: { fontFamily: F.ui, fontSize: 15, color: C.inkDim },
});
