// Invocation en cinématique : la caméra plonge du ciel vers l'autel, les offrandes y tombent,
// un pilier de lumière jaillit et la caméra le suit jusqu'à la constellation, d'où partent
// les comètes (une par héros). Puis révélations (★5, nouveaux ★4) avec retournement de carte,
// et récapitulatif ×10. Toucher pendant la cinématique la passe.
import { LinearGradient } from 'expo-linear-gradient';
import { useContext, useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { RARITY_COLOR } from '../game/data';
import { useGame } from '../game/GameProvider';
import { heroRank, PullResult } from '../game/logic';
import { Glow, ND, ReducedMotion, Spin, useOscillation } from '../ui/anim';
import { DECOR, FX, SUMMON } from '../ui/assets';
import { HeroCard } from '../ui/HeroCard';
import { Laurel } from '../ui/icons';
import { Shard, Stars, tap } from '../ui/kit';
import { buzz, play } from '../ui/sound';
import { Burst, CardBack, Comet, coverRect, EASE, Embers, frame, Key, track, trackDeg } from '../ui/summonFx';
import { C, F, textShadow } from '../ui/theme';

type Step = { reveal: PullResult } | 'recap';

/** Le décor d'invocation (1080 × 2340) : vasque de l'autel et cercle céleste. */
const IMG = { w: 1080, h: 2340 };
const BOWL = 0.712;
const SKY = 0.232;
/** Moments clés de la cinématique (ms). */
const T = { dive: 1700, orbs: 1150, burst: 2450, pillar: 2550, tilt: 2650, tiltEnd: 3650, sigil: 3300, comets: 4100 };
const COMET_MS = 650;
const PULLBACK = 900;

const sfx = (r: number) => (r === 5 ? 'rare5' : r === 4 ? 'rare4' : 'rare3');

export function SummonOverlay({ results, onClose, onOpenHero }: {
  results: PullResult[]; onClose: () => void; onOpenHero: (id: string) => void;
}) {
  const { state } = useGame();
  const reduced = useContext(ReducedMotion);
  const { width: W, height: H } = useWindowDimensions();
  const top = Math.max(...results.map((r) => r.hero.rarity)) as 3 | 4 | 5;
  const topColor = RARITY_COLOR[top];

  const steps = useMemo<Step[]>(() => {
    const reveals = results.filter((r) => r.hero.rarity === 5 || (r.isNew && r.hero.rarity === 4) || results.length === 1);
    return [...reveals.map((r) => ({ reveal: r })), ...(results.length > 1 ? (['recap'] as Step[]) : [])];
  }, [results]);

  // Comètes : des plus communes aux plus rares, la dorée arrive en dernier après un temps d'arrêt.
  const comets = useMemo(() => {
    const sorted = [...results].sort((a, b) => a.hero.rarity - b.hero.rarity);
    const n = sorted.length;
    return sorted.map((r, k) => {
      const rar = r.hero.rarity;
      const spread = n > 1 ? (k / (n - 1) - 0.5) * 2.2 : 0;
      return {
        rar,
        start: T.comets + k * 110 + (rar === 5 ? 380 : 0),
        angle: Math.PI / 2 + (rar === 5 ? spread * 0.25 : spread),
      };
    });
  }, [results]);
  const END = comets[comets.length - 1].start + COMET_MS + 150;

  const [m] = useState(() => new Animated.Value(reduced ? END + PULLBACK : 0));
  const [phase, setPhase] = useState<'cine' | number>(reduced ? 0 : 'cine');

  // Lance la cinématique, avec ses sons.
  const [timers] = useState<ReturnType<typeof setTimeout>[]>([]);
  const endCine = () => {
    timers.forEach(clearTimeout);
    m.stopAnimation();
    setPhase(0);
    Animated.timing(m, { toValue: END + PULLBACK, duration: PULLBACK, easing: Easing.linear, useNativeDriver: ND }).start();
  };
  useEffect(() => {
    if (reduced) return;
    const at = (t: number, f: () => void) => timers.push(setTimeout(f, t));
    at(T.orbs, () => play('autel'));
    at(T.burst, () => buzz('heavy'));
    at(2950, () => { play(sfx(top)); if (top === 5) buzz('heavy'); });
    comets.forEach((c) => { if (c.rar >= 4) at(c.start, () => buzz(c.rar === 5 ? 'heavy' : 'select')); });
    Animated.timing(m, { toValue: END, duration: END, easing: Easing.linear, useNativeDriver: ND }).start(({ finished }) => {
      if (finished) endCine();
    });
    return () => { timers.forEach(clearTimeout); m.stopAnimation(); };
  }, []);

  // --- Caméra ---
  const rect = coverRect(W, H, IMG.w, IMG.h);
  const by = (v: number) => rect.y + v * rect.h;
  const cam = (s: number, fy: number, sy: number) => [s, frame(H, rect, s, fy, sy)] as const;
  const K0 = cam(2.4, 0.08, 0.5);
  const K1 = cam(2.1, BOWL, 0.56);
  const K2 = cam(1.6, SKY, 0.36);
  const K3 = cam(1.25, SKY, 0.3);
  const camKeys = (i: 0 | 1): Key[] => [
    [0, K0[i]], [150, K0[i]], [T.dive, K1[i]], [T.tilt, K1[i]], [T.tiltEnd, K2[i]], [END, K2[i]], [END + PULLBACK, K3[i], EASE.out],
  ];
  const camS = track(m, camKeys(0));
  const camT = track(m, camKeys(1));
  const camR = trackDeg(m, [[0, -8], [T.dive, 0]]);
  const drift = useOscillation(9000);
  // Position à l'écran du cercle céleste quand la caméra le regarde : départ des comètes.
  const skyY = H / 2 + K2[1] + K2[0] * (by(SKY) - H / 2);

  // --- Éléments dans le décor (bougent avec la caméra) ---
  const bowlY = by(BOWL);
  const orbN = Math.min(results.length, 10);
  const pillarW = rect.w * 0.1;
  const pillarH = bowlY - rect.y;
  const pillarP = track(m, [[T.pillar, 0.001], [T.pillar + 380, 1, EASE.out]]);
  const sigilW = rect.w * 0.5;
  const glowW = rect.w * 0.12;
  const flareW = rect.w * 0.4;
  const sealW = rect.w * 0.95;

  const step = typeof phase === 'number' ? steps[phase] : null;
  const next = () => {
    if (typeof phase !== 'number' || phase + 1 >= steps.length) onClose();
    else setPhase(phase + 1);
  };
  // « Passer » s'arrête sur le prochain ★5, sinon va au récapitulatif.
  const skip = () => {
    tap();
    if (phase === 'cine') { endCine(); return; }
    const j = steps.findIndex((s, k) => k > phase && typeof s === 'object' && s.reveal.hero.rarity === 5);
    setPhase(j >= 0 ? j : steps.length - 1);
  };
  const cardW = Math.min(64, (W - 92) / 5);

  return (
    <View style={StyleSheet.absoluteFill}>
      {/* Caméra */}
      <Animated.View
        style={[StyleSheet.absoluteFill, {
          transform: [
            { translateX: drift.interpolate({ inputRange: [0, 1], outputRange: [-6, 6] }) },
            { scale: drift.interpolate({ inputRange: [0, 1], outputRange: [1, 1.03] }) },
          ],
        }]}
      >
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateY: camT }, { scale: camS }, { rotate: camR }] }]}>
          <Image source={DECOR.invocation} resizeMode="cover" style={{ position: 'absolute', left: rect.x, top: rect.y, width: rect.w, height: rect.h }} />
          {/* Constellation et éclat dans le ciel */}
          <Animated.View
            pointerEvents="none"
            style={[styles.at, { left: W / 2 - rect.w * 0.45, top: by(SKY) - rect.w * 0.45, width: rect.w * 0.9, height: rect.w * 0.9, opacity: track(m, [[T.sigil - 100, 0], [T.sigil + 500, 0.45]]) }]}
          >
            <Spin style={StyleSheet.absoluteFill} duration={16000}>
              <Image source={SUMMON.eclat} resizeMode="contain" style={[styles.fill, top === 5 ? null : { tintColor: topColor }]} />
            </Spin>
          </Animated.View>
          <Animated.Image
            source={SUMMON.constellation}
            resizeMode="contain"
            style={[styles.at, {
              left: W / 2 - sigilW / 2,
              top: by(SKY) - sigilW * 0.75,
              width: sigilW,
              height: sigilW * 1.5,
              tintColor: top === 5 ? undefined : topColor,
              opacity: track(m, [[T.sigil, 0], [T.sigil + 600, 1]]),
              transform: [{ scale: track(m, [[T.sigil, 0.6], [T.sigil + 600, 1, EASE.out]]) }],
            }]}
          />
          {/* Pilier de lumière : blanc, puis à la couleur de la rareté la plus haute */}
          {[['rgba(255,255,255,0.0)', '#ffffff'], ['rgba(0,0,0,0)', topColor]].map(([edge, mid], k) => (
            <Animated.View
              key={k}
              pointerEvents="none"
              style={[styles.at, {
                left: W / 2 - pillarW / 2,
                top: rect.y,
                width: pillarW,
                height: pillarH,
                opacity: track(m, k === 0
                  ? [[T.pillar, 1], [3100, 0.85], [T.sigil + 200, 0.85], [T.sigil + 800, 0.2]]
                  : [[2900, 0], [3300, 1], [T.sigil + 200, 1], [T.sigil + 800, 0.35], [END + PULLBACK, 0.2]]),
                transform: [
                  { translateY: pillarP.interpolate({ inputRange: [0, 1], outputRange: [pillarH / 2, 0] }) },
                  { scaleY: pillarP },
                ],
              }]}
            >
              <LinearGradient colors={[edge, mid, '#fff', mid, edge]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
            </Animated.View>
          ))}
          {/* Sceau qui s'allume au sol autour de l'autel */}
          <Animated.View
            pointerEvents="none"
            style={[styles.at, {
              left: W / 2 - sealW / 2,
              top: by(0.86) - sealW / 2,
              width: sealW,
              height: sealW,
              opacity: track(m, [[T.burst - 100, 0], [T.burst + 300, 0.95], [END, 0.6]]),
              transform: [{ scaleY: 0.33 }, { scale: track(m, [[T.burst - 100, 0.6], [T.burst + 300, 1, EASE.out]]) }],
            }]}
          >
            <Spin style={StyleSheet.absoluteFill} duration={12000}>
              <Image source={FX.sceau} resizeMode="contain" style={[styles.fill, top === 5 ? null : { tintColor: topColor }]} />
            </Spin>
          </Animated.View>
          {/* Vasque qui s'embrase à chaque offrande */}
          <Animated.View
            pointerEvents="none"
            style={[styles.at, {
              left: W / 2 - glowW / 2,
              top: bowlY - glowW / 2,
              width: glowW,
              height: glowW,
              borderRadius: glowW,
              backgroundColor: '#ffd27a',
              opacity: track(m, [[T.orbs + 300, 0], [T.burst, 0.6], [T.burst + 300, 0.35], [END, 0.25]]),
              transform: [{ scale: track(m, [[T.orbs + 300, 0.4], [T.burst, 1.1], [T.burst + 120, 1.7, EASE.out], [T.burst + 400, 1]]) }],
            }]}
          />
          <Animated.View
            pointerEvents="none"
            style={[styles.at, {
              left: W / 2 - flareW / 2,
              top: bowlY - flareW / 2,
              width: flareW,
              height: flareW,
              opacity: track(m, [[T.orbs + 300, 0], [T.burst, 0.8], [T.burst + 500, 0.5], [END, 0.3]]),
              transform: [{ scale: track(m, [[T.orbs + 300, 0.3], [T.burst, 0.8], [T.burst + 150, 1.4, EASE.out], [T.burst + 500, 1]]) }],
            }]}
          >
            <Spin style={StyleSheet.absoluteFill} duration={6000}>
              <Image source={SUMMON.eclat} resizeMode="contain" style={styles.fill} />
            </Spin>
          </Animated.View>
          <View pointerEvents="none" style={[styles.at, { left: W / 2 - 60, top: bowlY - 60, width: 120, height: 120 }]}>
            <Burst v={track(m, [[T.burst, 0], [T.burst + 700, 1, EASE.linear]])} color="#ffd27a" radius={40} />
          </View>
          {/* Offrandes qui tombent dans la vasque */}
          {Array.from({ length: orbN }, (_, k) => {
            const s = T.orbs + k * 90;
            const x0 = (k - (orbN - 1) / 2) * rect.w * 0.035;
            return (
              <Animated.View
                key={k}
                pointerEvents="none"
                style={[styles.at, styles.orb, {
                  left: W / 2 - 6,
                  top: bowlY - 6,
                  opacity: track(m, [[s, 0], [s + 80, 1], [s + 450, 1], [s + 520, 0]]),
                  transform: [
                    { translateX: track(m, [[s, x0], [s + 450, 0, EASE.in]]) },
                    { translateY: track(m, [[s, by(0.5) - bowlY], [s + 450, 0, EASE.in]]) },
                  ],
                }]}
              />
            );
          })}
        </Animated.View>
      </Animated.View>

      {/* Voile : léger pendant la cinématique, plus sombre pour lire les révélations */}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: track(m, [[0, 0.3], [END, 0.4], [END + PULLBACK, 1]]) }]}>
        <LinearGradient colors={['rgba(11,6,20,0.15)', 'rgba(26,6,9,0.5)', 'rgba(26,6,9,0.88)']} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Embers width={W} height={H} color={phase === 'cine' ? C.goldLight : topColor} />

      {/* Nuages traversés pendant la plongée : deux couches, la plus proche va plus vite */}
      {[{ s: 1, y0: 0.55, y1: -0.6, a: 0.75, t0: 100, t1: 1500 }, { s: 1.7, y0: 1.0, y1: -1.1, a: 0.9, t0: 250, t1: 1300 }].map((c, k) => (
        <Animated.Image
          key={k}
          source={SUMMON.nuages}
          resizeMode="cover"
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: -W * 0.4,
            top: 0,
            width: W * 1.8,
            height: W * 1.8 * 0.29,
            opacity: track(m, [[c.t0, 0], [c.t0 + 200, c.a], [c.t1 - 250, c.a], [c.t1, 0]]),
            transform: [
              { translateY: track(m, [[c.t0, H * c.y0], [c.t1, H * c.y1, EASE.linear]]) },
              { scaleX: k ? -c.s : c.s },
              { scaleY: c.s },
            ],
          }}
        />
      ))}
      {/* Traits de vitesse pendant la plongée */}
      {Array.from({ length: 7 }, (_, k) => (
        <Animated.View
          key={k}
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: ((k * 37 + 11) % 100) / 100 * W,
            top: 0,
            width: 2,
            height: H * 0.35,
            opacity: track(m, [[150, 0], [450, 0.55], [1300, 0.55], [1650, 0]]),
            transform: [{ translateY: track(m, [[150 + k * 60, H], [1500 + k * 60, -H * 0.5, EASE.linear]]) }],
          }}
        >
          <LinearGradient colors={['transparent', 'rgba(255,240,210,0.9)', 'transparent']} style={StyleSheet.absoluteFill} />
        </Animated.View>
      ))}

      {/* Comètes : une par héros, de la constellation vers la caméra */}
      {comets.map((c, k) => {
        const size = c.rar === 5 ? 16 : c.rar === 4 ? 11 : 8;
        const dist = H * 0.9;
        return (
          <Animated.View
            key={k}
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: W / 2 - size * 6,
              top: skyY - size,
              opacity: track(m, [[c.start, 0], [c.start + 60, 1], [c.start + COMET_MS - 80, 1], [c.start + COMET_MS, 0]]),
              transform: [
                { translateX: track(m, [[c.start, 0], [c.start + COMET_MS, Math.cos(c.angle) * dist, EASE.in]]) },
                { translateY: track(m, [[c.start, 0], [c.start + COMET_MS, Math.sin(c.angle) * dist, EASE.in]]) },
                { scale: track(m, [[c.start, 0.4], [c.start + COMET_MS, 2.4, EASE.in]]) },
              ],
            }}
          >
            <Comet color={RARITY_COLOR[c.rar]} size={size} angle={c.angle} gold={c.rar === 5} />
          </Animated.View>
        );
      })}

      {/* Éclairs blancs : vasque, puis passage aux révélations */}
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, {
          backgroundColor: '#fff',
          opacity: track(m, [[T.burst - 50, 0], [T.burst + 50, 0.7], [T.burst + 400, 0], [END - 220, 0], [END, 1], [END + 380, 0]]),
        }]}
      />

      {phase === 'cine' ? (
        <Pressable style={StyleSheet.absoluteFill} onPress={endCine}>
          <Text style={[styles.hint, styles.cineHint]}>Toucher pour passer</Text>
        </Pressable>
      ) : step === 'recap' ? (
        <Pressable style={[StyleSheet.absoluteFill, styles.center]} onPress={next}>
          <View style={styles.recapTitle}>
            <Laurel size={30} />
            <Text style={styles.recapText}>Invocation ×10</Text>
            <Laurel size={30} flip />
          </View>
          <View style={styles.grid}>
            {results.map((r, k) => (
              <RecapCard key={k} k={k} rarity={r.hero.rarity}>
                <HeroCard hero={r.hero} width={cardW} isNew={r.isNew} showRole={false} onPress={() => onOpenHero(r.hero.id)} />
              </RecapCard>
            ))}
          </View>
          <Text style={styles.hint}>Toucher pour continuer</Text>
        </Pressable>
      ) : step ? (
        <Reveal key={phase} r={step.reveal} rank={heroRank(state, step.reveal.hero.id)} width={W} onNext={next} />
      ) : null}

      {step !== 'recap' && results.length > 1 ? (
        <Shard title="Passer ›" onPress={skip} style={styles.skip} textStyle={{ fontSize: 15 }} />
      ) : null}
    </View>
  );
}

/** Révélation d'un héros : la carte de dos se charge, se retourne dans une gerbe de lumière. */
function Reveal({ r, rank, width, onNext }: { r: PullResult; rank: number; width: number; onNext: () => void }) {
  const rar = r.hero.rarity;
  const color = RARITY_COLOR[rar];
  const CH = rar === 5 ? 1100 : rar === 4 ? 500 : 250;
  const FLIP = 520;
  const MID = CH + FLIP / 2;
  const TOTAL = CH + FLIP + 900;
  const [v] = useState(() => new Animated.Value(0));
  const [done, setDone] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => { play(sfx(rar)); buzz(rar === 5 ? 'heavy' : 'success'); }, MID);
    Animated.timing(v, { toValue: TOTAL, duration: TOTAL, easing: Easing.linear, useNativeDriver: ND }).start(({ finished }) => {
      if (finished) setDone(true);
    });
    return () => { clearTimeout(t); v.stopAnimation(); };
  }, []);

  const press = () => {
    if (done) { onNext(); return; }
    v.stopAnimation();
    v.setValue(TOTAL);
    setDone(true);
  };

  const cw = Math.min(200, width * 0.5);
  // Tremblement croissant pendant la charge.
  const shake: Key[] = [[0, 0]];
  for (let t = 250, s = 1; t < CH; t += 55, s = -s) shake.push([t, s * (1 + (6 * t) / CH)]);
  shake.push([CH, 0]);

  return (
    <Pressable style={[StyleSheet.absoluteFill, styles.center]} onPress={press}>
      <Animated.View style={{ opacity: track(v, [[CH + FLIP, 0], [CH + FLIP + 250, 1]]) }}>
        <Stars n={rar} size={28} color={color} />
      </Animated.View>
      <View style={{ marginVertical: 14, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View
          pointerEvents="none"
          style={[styles.burst, {
            opacity: track(v, [[0, 0], [CH, rar === 5 ? 1 : 0.4], [CH + FLIP, 0.9]]),
            transform: [{ scale: track(v, [[0, 0.5], [CH, 0.75], [MID + 300, 1, EASE.out]]) }],
          }]}
        >
          <Spin style={styles.fill} duration={14000}>
            <Image source={SUMMON.eclat} resizeMode="contain" style={[styles.fill, rar === 5 ? null : { tintColor: color, opacity: 0.6 }]} />
          </Spin>
        </Animated.View>
        <Burst v={track(v, [[MID, 0], [MID + 800, 1, EASE.linear]])} color={color} radius={cw * 0.8} count={rar === 5 ? 26 : 18} />
        <Animated.View
          style={{
            transform: [
              { scale: track(v, [[0, 0.5], [250, 1, EASE.out], [CH, rar === 5 ? 1.08 : 1.02], [CH + FLIP, 1]]) },
              { rotate: trackDeg(v, shake) },
            ],
          }}
        >
          <Animated.View
            style={{
              position: 'absolute',
              opacity: track(v, [[MID - 1, 1], [MID, 0]]),
              transform: [{ scaleX: track(v, [[CH, 1], [MID, 0.01, EASE.in]]) }],
            }}
          >
            <CardBack width={cw} color={color} />
          </Animated.View>
          <Animated.View style={{ opacity: track(v, [[MID - 1, 0], [MID, 1]]), transform: [{ scaleX: track(v, [[MID, 0.01], [CH + FLIP, 1, EASE.out]]) }] }}>
            <HeroCard hero={r.hero} width={cw} isNew={r.isNew} rank={rank} />
          </Animated.View>
        </Animated.View>
      </View>
      <Animated.Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[styles.name, {
          opacity: track(v, [[CH + FLIP, 0], [CH + FLIP + 300, 1]]),
          transform: [{ translateX: track(v, [[CH + FLIP, -50], [CH + FLIP + 400, 0, EASE.out]]) }],
        }]}
      >
        {r.hero.name}
      </Animated.Text>
      <Animated.Text
        style={[styles.ep, {
          opacity: track(v, [[CH + FLIP + 120, 0], [CH + FLIP + 420, 1]]),
          transform: [{ translateX: track(v, [[CH + FLIP + 120, 50], [CH + FLIP + 520, 0, EASE.out]]) }],
        }]}
      >
        {r.hero.epithet}
      </Animated.Text>
      <Animated.Text style={[styles.quote, { opacity: track(v, [[CH + FLIP + 400, 0], [CH + FLIP + 800, 1]]) }]}>
        « {r.hero.line} »
      </Animated.Text>
      <Text style={[styles.hint, { opacity: done ? 1 : 0 }]}>Toucher pour continuer</Text>
    </Pressable>
  );
}

/** Carte du récapitulatif : arrive en tourbillonnant, les ★5 gardent une aura. */
function RecapCard({ k, rarity, children }: { k: number; rarity: number; children: React.ReactNode }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 520, delay: 120 + k * 80, easing: Easing.out(Easing.back(1.4)), useNativeDriver: ND }).start();
  }, []);
  const side = k % 2 ? 1 : -1;
  return (
    <Animated.View
      style={{
        opacity: v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [140, 0] }) },
          { rotate: v.interpolate({ inputRange: [0, 1], outputRange: [`${side * 30}deg`, '0deg'] }) },
          { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }) },
        ],
      }}
    >
      {rarity >= 4 ? (
        <Glow style={[styles.aura, { backgroundColor: RARITY_COLOR[rarity as 4 | 5] }]} min={0.25} max={rarity === 5 ? 0.8 : 0.45} duration={1400} />
      ) : null}
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  at: { position: 'absolute' },
  fill: { width: '100%', height: '100%' },
  orb: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#fff6d8', shadowColor: '#ffd27a', shadowOpacity: 1, shadowRadius: 8, elevation: 6 },
  burst: { position: 'absolute', width: 440, height: 440 },
  aura: { position: 'absolute', left: -6, top: -6, right: -6, bottom: -6, borderRadius: 12 },
  center: { alignItems: 'center', justifyContent: 'center', padding: 20 },
  skip: { position: 'absolute', top: 54, right: 16, zIndex: 2 },
  hint: { fontFamily: F.ui, fontSize: 17, color: C.inkDim, marginTop: 14, textAlign: 'center' },
  cineHint: { position: 'absolute', bottom: 48, left: 0, right: 0, fontSize: 14, opacity: 0.7 },
  recapTitle: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 20 },
  recapText: { fontFamily: F.title, fontSize: 30, color: C.goldLight, ...textShadow },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, maxWidth: 400 },
  name: { fontFamily: F.title, fontSize: 32, color: C.ink, ...textShadow },
  ep: { fontFamily: F.ui, fontSize: 18, color: C.goldLight, fontStyle: 'italic' },
  quote: { fontFamily: F.ui, fontSize: 17, color: C.ink, marginTop: 10, textAlign: 'center', paddingHorizontal: 20 },
});
