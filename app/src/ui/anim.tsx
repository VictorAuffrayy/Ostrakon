// Petites animations réutilisables : flottement, pulsation, rotation, apparition, enfoncement au toucher.
// Toutes passent par l'API Animated de React Native (pilote natif sur téléphone).
import { createContext, ReactNode, useContext, useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleProp, ViewStyle } from 'react-native';

/** Le pilote natif n'existe pas sur le web : on l'active seulement sur téléphone. */
export const ND = Platform.OS !== 'web';

/** Réglage « Réduire les animations » : les mouvements permanents s'arrêtent. */
export const ReducedMotion = createContext(false);

/** Valeur qui va et vient sans fin entre 0 et 1 (ease in-out). Immobile si les animations sont réduites. */
export function useOscillation(duration: number, delay = 0) {
  const v = useRef(new Animated.Value(0)).current;
  const reduced = useContext(ReducedMotion);
  useEffect(() => {
    if (reduced) { v.setValue(0); return; }
    const half = duration / 2;
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: half, easing: ease, useNativeDriver: ND }),
        Animated.timing(v, { toValue: 0, duration: half, easing: ease, useNativeDriver: ND }),
      ]),
    );
    const t = setTimeout(() => loop.start(), delay);
    return () => { clearTimeout(t); loop.stop(); };
  }, [duration, delay, reduced]);
  return v;
}

type Box = { children?: ReactNode; style?: StyleProp<ViewStyle>; pointerEvents?: 'none' | 'box-none' | 'auto' };

/** Flotte doucement de haut en bas (îles, héros, bulles). */
export function Float({ children, style, pointerEvents, amp = 6, duration = 3200, delay = 0 }: Box & { amp?: number; duration?: number; delay?: number }) {
  const v = useOscillation(duration, delay);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [0, -amp] });
  return <Animated.View pointerEvents={pointerEvents} style={[style, { transform: [{ translateY }] }]}>{children}</Animated.View>;
}

/** Respiration : léger gonflement, ancré en bas (personnages au repos). */
export function Breathe({ children, style, amount = 0.018, duration = 3400 }: Box & { amount?: number; duration?: number }) {
  const v = useOscillation(duration);
  const scaleY = v.interpolate({ inputRange: [0, 1], outputRange: [1, 1 + amount] });
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [0, -amount * 120] });
  return <Animated.View style={[style, { transform: [{ translateY }, { scaleY }] }]}>{children}</Animated.View>;
}

/** Pulsation d'échelle (bouton à toucher, nœud en cours). */
export function Pulse({ children, style, pointerEvents, scale = 1.05, duration = 1600, active = true }: Box & { scale?: number; duration?: number; active?: boolean }) {
  const v = useOscillation(duration);
  const s = v.interpolate({ inputRange: [0, 1], outputRange: [1, active ? scale : 1] });
  return <Animated.View pointerEvents={pointerEvents} style={[style, { transform: [{ scale: s }] }]}>{children}</Animated.View>;
}

/** Lueur qui respire (opacité). */
export function Glow({ style, min = 0.25, max = 0.7, duration = 2200, children }: {
  style?: StyleProp<ViewStyle>; min?: number; max?: number; duration?: number; children?: ReactNode;
}) {
  const v = useOscillation(duration);
  return <Animated.View pointerEvents="none" style={[style, { opacity: v.interpolate({ inputRange: [0, 1], outputRange: [min, max] }) }]}>{children}</Animated.View>;
}

/** Rotation continue (éclat de lumière). */
export function Spin({ children, style, duration = 12000 }: Box & { duration?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  const reduced = useContext(ReducedMotion);
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: ND }));
    loop.start();
    return () => loop.stop();
  }, [duration, reduced]);
  const rotate = v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return <Animated.View pointerEvents="none" style={[style, { transform: [{ rotate }] }]}>{children}</Animated.View>;
}

/** Apparition : fondu + petite montée, avec un délai (listes en cascade). */
export function FadeIn({ children, style, delay = 0, from = 14, duration = 420 }: Box & { delay?: number; from?: number; duration?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration, delay, easing: Easing.out(Easing.cubic), useNativeDriver: ND }).start();
  }, []);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] });
  return <Animated.View style={[style, { opacity: v, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

/** Surgissement avec rebond (récompenses, révélations). */
export function PopIn({ children, style, delay = 0, from = 0.5 }: Box & { delay?: number; from?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: 1, delay, friction: 5, tension: 90, useNativeDriver: ND }).start();
  }, []);
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [from, 1] });
  const opacity = v.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] });
  return <Animated.View style={[style, { opacity, transform: [{ scale }] }]}>{children}</Animated.View>;
}

/** Enfoncement au toucher : à brancher sur onPressIn / onPressOut d'un Pressable. */
export function usePressScale(to = 0.95) {
  const scale = useRef(new Animated.Value(1)).current;
  const go = (v: number) => Animated.spring(scale, { toValue: v, friction: 6, tension: 220, useNativeDriver: ND }).start();
  return { scale, onPressIn: () => go(to), onPressOut: () => go(1) };
}
