// Effets visuels des combats : projectiles, entailles, ondes, foudre, soins, boucliers,
// chiffres de dégâts, icône d'ultime et annonces. Chaque effet joue une fois puis se retire.
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Image, ImageSourcePropType, StyleSheet, Text, View } from 'react-native';
import Svg, { Polyline } from 'react-native-svg';

import { Role } from '../game/data';
import { ND } from './anim';
import { F } from './theme';

export const ROLE_KEY: Record<Role, string> = { Attaquant: 'att', 'Fléau': 'fle', Gardien: 'gar', Soigneur: 'soi', Oracle: 'ora' };
export const ROLE_COLOR: Record<Role, string> = {
  Attaquant: '#ffd76a', 'Fléau': '#ff7a2a', Gardien: '#7ac8ff', Soigneur: '#7dff9a', Oracle: '#c9a0ff',
};
export const ULTI_NAME: Record<Role, string> = {
  Attaquant: 'Pluie de traits', 'Fléau': 'Brasier', Gardien: 'Égide', Soigneur: 'Souffle de vie', Oracle: 'Colère céleste',
};
export const HERO_W = 78;
export const HERO_H = 112;

export type Pt = { x: number; y: number };
export type FxKind = 'orb' | 'slash' | 'nova' | 'lightning' | 'heal' | 'shield' | 'dmg' | 'skill' | 'banner';
export type Fx = { id: number; kind: FxKind; at: Pt; to?: Pt; color?: string; text?: string; icon?: ImageSourcePropType; big?: boolean };

// --- Effets : chacun joue son animation une fois puis se retire. ---

function useOnce(duration: number, onDone: () => void, easing = Easing.out(Easing.quad)) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration, easing, useNativeDriver: ND }).start(onDone);
  }, []);
  return v;
}

export function FxView({ fx, done }: { fx: Fx; done: () => void }) {
  switch (fx.kind) {
    case 'orb': return <Orb fx={fx} done={done} />;
    case 'slash': return <Slash fx={fx} done={done} />;
    case 'nova': return <Nova fx={fx} done={done} />;
    case 'lightning': return <Lightning fx={fx} done={done} />;
    case 'heal': return <Heal fx={fx} done={done} />;
    case 'shield': return <Shield fx={fx} done={done} />;
    case 'dmg': return <Damage fx={fx} done={done} />;
    case 'skill': return <SkillPop fx={fx} done={done} />;
    case 'banner': return <Banner fx={fx} done={done} />;
  }
}

/** Projectile lumineux du héros vers sa cible. */
function Orb({ fx, done }: { fx: Fx; done: () => void }) {
  const v = useOnce(440, done, Easing.in(Easing.quad));
  const to = fx.to!;
  const size = fx.big ? 26 : 18;
  const angle = `${(Math.atan2(to.y - fx.at.y, to.x - fx.at.x) * 180) / Math.PI}deg`;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute', left: fx.at.x - size, top: fx.at.y - size / 2, width: size * 2, height: size,
        transform: [
          { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, to.x - fx.at.x] }) },
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, to.y - fx.at.y] }) },
          { rotate: angle },
        ],
      }}
    >
      <View style={[styles.trail, { backgroundColor: fx.color, height: size * 0.45, top: size * 0.27 }]} />
      <View style={[styles.orb, { width: size, height: size, borderRadius: size / 2, backgroundColor: '#fff', shadowColor: fx.color, borderColor: fx.color }]} />
    </Animated.View>
  );
}

/** Double entaille à l'impact. */
function Slash({ fx, done }: { fx: Fx; done: () => void }) {
  const v = useOnce(380, done);
  const bar = (deg: string) => (
    <Animated.View
      style={[styles.slash, {
        backgroundColor: fx.color ?? '#fff',
        opacity: v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 0] }),
        transform: [{ rotate: deg }, { scaleX: v.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1.3] }) }],
      }]}
    />
  );
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: fx.at.x - 50, top: fx.at.y - 5 }}>
      {bar('-35deg')}
      {bar('30deg')}
    </View>
  );
}

/** Onde de choc qui s'élargit (explosion de feu, impact d'ultime). */
function Nova({ fx, done }: { fx: Fx; done: () => void }) {
  const v = useOnce(620, done);
  const s = fx.big ? 130 : 90;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute', left: fx.at.x - s / 2, top: fx.at.y - s / 2, width: s, height: s,
        opacity: v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1.3] }) }],
      }}
    >
      <View style={[styles.novaFill, { backgroundColor: fx.color }]} />
      <View style={[styles.novaRing, { borderColor: fx.color }]} />
    </Animated.View>
  );
}

/** Éclair en zigzag tombé du ciel sur la cible. */
function Lightning({ fx, done }: { fx: Fx; done: () => void }) {
  const v = useOnce(480, done, Easing.linear);
  const pts = useMemo(() => {
    const out: string[] = [];
    const steps = 7;
    for (let i = 0; i <= steps; i++) {
      const y = (fx.at.y * i) / steps;
      const x = fx.at.x + (i === 0 || i === steps ? 0 : (Math.random() - 0.5) * 40);
      out.push(`${x},${y}`);
    }
    return out.join(' ');
  }, []);
  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { opacity: v.interpolate({ inputRange: [0, 0.15, 0.3, 0.45, 1], outputRange: [0, 1, 0.3, 1, 0] }) }]}
    >
      <Svg width="100%" height="100%">
        <Polyline points={pts} stroke={fx.color} strokeWidth={fx.big ? 12 : 8} fill="none" strokeOpacity={0.6} />
        <Polyline points={pts} stroke="#fff" strokeWidth={fx.big ? 4 : 3} fill="none" />
      </Svg>
    </Animated.View>
  );
}

/** Petites croix vertes qui montent au-dessus d'un héros. */
function Heal({ fx, done }: { fx: Fx; done: () => void }) {
  const v = useOnce(1000, done);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute', left: fx.at.x - 30, top: fx.at.y - 30, width: 60, flexDirection: 'row', justifyContent: 'space-around',
        opacity: v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }),
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, -40] }) }],
      }}
    >
      {['+', '+', '+'].map((t, i) => (
        <Text key={i} style={[styles.plus, { color: fx.color, marginTop: i === 1 ? -12 : 0 }]}>{t}</Text>
      ))}
    </Animated.View>
  );
}

/** Bulle de protection autour d'un héros. */
function Shield({ fx, done }: { fx: Fx; done: () => void }) {
  const v = useOnce(800, done);
  const s = HERO_W + 20;
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.shield, {
        left: fx.at.x - s / 2, top: fx.at.y - s / 2, width: s, height: s, borderRadius: s / 2, borderColor: fx.color,
        backgroundColor: 'rgba(122,200,255,0.18)',
        opacity: v.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 0.95, 0] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.1] }) }],
      }]}
    />
  );
}

/** Chiffre de dégâts (ou de soin) qui jaillit puis s'efface. */
function Damage({ fx, done }: { fx: Fx; done: () => void }) {
  const v = useOnce(1050, done);
  return (
    <Animated.Text
      pointerEvents="none"
      style={[styles.dmg, fx.big && styles.dmgBig, {
        left: fx.at.x - 60, top: fx.at.y - 20, color: fx.color ?? '#fff',
        opacity: v.interpolate({ inputRange: [0, 0.1, 0.7, 1], outputRange: [0, 1, 1, 0] }),
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -44] }) },
          { scale: v.interpolate({ inputRange: [0, 0.15, 0.3, 1], outputRange: [0.5, 1.35, 1, 1] }) },
        ],
      }]}
    >
      {fx.text}
    </Animated.Text>
  );
}

/** Icône et nom de l'ultime au-dessus du lanceur. */
function SkillPop({ fx, done }: { fx: Fx; done: () => void }) {
  const v = useOnce(1500, done);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute', left: fx.at.x - 60, top: fx.at.y - 70, width: 120, alignItems: 'center',
        opacity: v.interpolate({ inputRange: [0, 0.1, 0.75, 1], outputRange: [0, 1, 1, 0] }),
        transform: [
          { scale: v.interpolate({ inputRange: [0, 0.12, 0.25, 1], outputRange: [0.3, 1.2, 1, 1] }) },
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -12] }) },
        ],
      }}
    >
      {fx.icon ? <Image source={fx.icon} style={{ width: 44, height: 44 }} /> : null}
      <Text style={[styles.skillName, { color: fx.color }]} numberOfLines={1}>{fx.text}</Text>
    </Animated.View>
  );
}

/** Annonce de la vague suivante. */
function Banner({ fx, done }: { fx: Fx; done: () => void }) {
  const v = useOnce(1600, done);
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.banner, {
        top: fx.at.y - 24,
        opacity: v.interpolate({ inputRange: [0, 0.15, 0.75, 1], outputRange: [0, 1, 1, 0] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 0.15, 0.3, 1], outputRange: [1.6, 0.95, 1, 1] }) }],
      }]}
    >
      <Text style={styles.bannerText}>{fx.text}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  orb: { position: 'absolute', right: 0, borderWidth: 3, shadowOpacity: 1, shadowRadius: 10, shadowOffset: { width: 0, height: 0 }, elevation: 8 },
  trail: { position: 'absolute', left: 0, right: 8, borderRadius: 6, opacity: 0.55 },
  slash: { position: 'absolute', width: 100, height: 7, borderRadius: 4, shadowColor: '#fff', shadowOpacity: 1, shadowRadius: 8 },
  novaFill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 999, opacity: 0.35 },
  novaRing: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 999, borderWidth: 6 },
  plus: { fontFamily: F.uiBold, fontSize: 26, textShadowColor: '#0a3a14', textShadowRadius: 4, textShadowOffset: { width: 0, height: 1 } },
  shield: { position: 'absolute', borderWidth: 3 },
  dmg: { position: 'absolute', width: 120, textAlign: 'center', fontFamily: F.uiBold, fontSize: 20, textShadowColor: '#000', textShadowRadius: 4, textShadowOffset: { width: 0, height: 2 } },
  dmgBig: { fontSize: 28 },
  skillName: { fontFamily: F.uiBold, fontSize: 13, textShadowColor: '#000', textShadowRadius: 4, textShadowOffset: { width: 0, height: 1 } },
  banner: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bannerText: { fontFamily: F.title, fontSize: 34, color: '#ffe6a0', textShadowColor: '#3a1a08', textShadowRadius: 8, textShadowOffset: { width: 0, height: 2 } },
});
