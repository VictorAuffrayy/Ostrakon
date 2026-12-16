// Outils de la cinématique d'invocation : pistes animées sur une ligne de temps,
// caméra sur le décor, braises, comètes, dos de carte et gerbe d'étincelles.
import { useContext, useEffect, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';

import { ND, ReducedMotion } from './anim';
import { SUMMON } from './assets';
import { C } from './theme';

type Ease = (x: number) => number;
export const EASE = {
  linear: (x: number) => x,
  in: (x: number) => x * x * x,
  out: (x: number) => 1 - (1 - x) ** 3,
  inOut: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
} satisfies Record<string, Ease>;

/** Une clé : [temps en ms, valeur, courbe pour arriver à cette clé]. */
export type Key = [number, number, Ease?];

/**
 * Piste animée sur la ligne de temps : interpole une valeur en millisecondes.
 * Les courbes sont échantillonnées en segments linéaires pour rester compatibles avec le pilote natif.
 */
function ranges(keys: Key[]) {
  const input: number[] = [];
  const output: number[] = [];
  const push = (t: number, v: number) => {
    if (input.length && t <= input[input.length - 1]) t = input[input.length - 1] + 0.01;
    input.push(t);
    output.push(v);
  };
  push(keys[0][0], keys[0][1]);
  for (let i = 1; i < keys.length; i++) {
    const [t0, v0] = keys[i - 1];
    const [t1, v1, ease = EASE.inOut] = keys[i];
    const n = v0 === v1 || ease === EASE.linear ? 1 : 8;
    for (let k = 1; k <= n; k++) push(t0 + ((t1 - t0) * k) / n, v0 + (v1 - v0) * ease(k / n));
  }
  return { input, output };
}

export function track(v: Animated.Value, keys: Key[]) {
  const { input, output } = ranges(keys);
  return v.interpolate({ inputRange: input, outputRange: output, extrapolate: 'clamp' });
}

export function trackDeg(v: Animated.Value, keys: Key[]) {
  const { input, output } = ranges(keys);
  return v.interpolate({ inputRange: input, outputRange: output.map((d) => `${d}deg`), extrapolate: 'clamp' });
}

/** Rectangle occupé par une image en mode « cover ». */
export function coverRect(W: number, H: number, iw: number, ih: number) {
  const k = Math.max(W / iw, H / ih);
  const w = iw * k;
  const h = ih * k;
  return { x: (W - w) / 2, y: (H - h) / 2, w, h };
}

/**
 * Cadrage de la caméra : avec un zoom s, place le point vertical fy de l'image (0 = haut, 1 = bas)
 * à la hauteur sy de l'écran, sans jamais laisser voir le bord de l'image.
 */
export function frame(H: number, rect: { y: number; h: number }, s: number, fy: number, sy: number) {
  const cy = H / 2;
  const y = rect.y + fy * rect.h;
  let t = sy * H - cy - s * (y - cy);
  const maxT = -(cy + s * (rect.y - cy)); // bord haut ≤ 0
  const minT = H - cy - s * (rect.y + rect.h - cy); // bord bas ≥ H
  t = Math.min(maxT, Math.max(minT, t));
  return t;
}

/** Braises qui montent sans fin, à l'écran (indépendantes de la caméra). */
export function Embers({ width, height, count = 16, color = C.goldLight }: { width: number; height: number; count?: number; color?: string }) {
  const reduced = useContext(ReducedMotion);
  const [list] = useState(() =>
    Array.from({ length: count }, (_, k) => ({
      v: new Animated.Value(0),
      x: ((k * 61) % 100) / 100,
      size: 2 + ((k * 7) % 4),
      dur: 4200 + ((k * 977) % 3800),
      delay: (k * 433) % 3000,
      sway: 10 + ((k * 13) % 24),
    })),
  );
  useEffect(() => {
    if (reduced) return;
    const loops = list.map((p) =>
      Animated.loop(Animated.timing(p.v, { toValue: 1, duration: p.dur, easing: Easing.linear, useNativeDriver: ND })),
    );
    const timers = loops.map((l, k) => setTimeout(() => l.start(), list[k].delay));
    return () => { timers.forEach(clearTimeout); loops.forEach((l) => l.stop()); };
  }, [list, reduced]);
  if (reduced) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {list.map((p, k) => (
        <Animated.View
          key={k}
          style={{
            position: 'absolute',
            left: p.x * width,
            top: height,
            width: p.size,
            height: p.size,
            borderRadius: p.size,
            backgroundColor: color,
            shadowColor: color,
            shadowOpacity: 1,
            shadowRadius: 4,
            opacity: p.v.interpolate({ inputRange: [0, 0.15, 0.8, 1], outputRange: [0, 0.9, 0.6, 0] }),
            transform: [
              { translateY: p.v.interpolate({ inputRange: [0, 1], outputRange: [0, -height * 0.9] }) },
              { translateX: p.v.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, p.sway, 0, -p.sway, 0] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}

/** Comète peinte, orientée selon sa direction et centrée sur sa tête ; teintée sauf pour l'or. */
export function Comet({ color, size, angle, gold }: { color: string; size: number; angle: number; gold?: boolean }) {
  const L = size * 8;
  const w = L * 1.15;
  const h = w / 3.38;
  const img = { position: 'absolute' as const, left: L - w * 0.9, top: size * 1.5 - h / 2, width: w, height: h };
  return (
    <View style={{ width: L * 2, height: size * 3, transform: [{ rotate: `${angle}rad` }] }}>
      <View style={{ position: 'absolute', left: L - size * 1.5, top: 0, width: size * 3, height: size * 3, borderRadius: size * 3, backgroundColor: color, opacity: 0.35 }} />
      <Image source={SUMMON.comete} resizeMode="contain" style={img} />
      {gold ? null : <Image source={SUMMON.comete} resizeMode="contain" style={[img, { tintColor: color, opacity: 0.7 }]} />}
    </View>
  );
}

/** Dos de carte peint (avant le retournement), avec une lueur à la couleur de la rareté. */
export function CardBack({ width, color }: { width: number; color: string }) {
  const height = width * 1.53;
  return (
    <View style={{ width, height, alignItems: 'center', justifyContent: 'center' }}>
      <View style={[styles.backHalo, { width: width * 1.08, height: height * 1.06, borderRadius: width * 0.1, backgroundColor: color }]} />
      <Image source={SUMMON.dos} resizeMode="stretch" style={{ width, height, borderRadius: width * 0.06 }} />
    </View>
  );
}

/** Gerbe d'étincelles et onde de choc, pilotée par une valeur 0 → 1. */
export function Burst({ v, color, radius, count = 18 }: { v: Animated.AnimatedInterpolation<number>; color: string; radius: number; count?: number }) {
  return (
    <View pointerEvents="none" style={styles.burst}>
      <Animated.View
        style={{
          position: 'absolute',
          width: radius,
          height: radius,
          borderRadius: radius,
          borderWidth: 4,
          borderColor: color,
          opacity: v.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 1, 0] }),
          transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.3, 2.6] }) }],
        }}
      />
      {Array.from({ length: count }, (_, k) => {
        const a = (k / count) * Math.PI * 2 + (k % 2) * 0.2;
        const d = radius * (0.9 + ((k * 7) % 5) * 0.12);
        const s = 4 + (k % 3) * 2;
        return (
          <Animated.View
            key={k}
            style={{
              position: 'absolute',
              width: s,
              height: s,
              borderRadius: s,
              backgroundColor: k % 3 === 0 ? '#fff' : color,
              opacity: v.interpolate({ inputRange: [0, 0.05, 0.7, 1], outputRange: [0, 1, 0.8, 0] }),
              transform: [
                { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(a) * d] }) },
                { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(a) * d] }) },
              ],
            }}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  backHalo: { position: 'absolute', opacity: 0.55 },
  burst: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
});
