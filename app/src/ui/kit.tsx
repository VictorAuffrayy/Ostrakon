// Briques d'interface communes : frise, plaques dorées, tessons, pastilles, en-têtes.
import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode, useId, useState } from 'react';
import { Animated, Image, ImageSourcePropType, LayoutChangeEvent, Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import Svg, { Defs, Path, Pattern, Polygon, Rect } from 'react-native-svg';

import { fmt } from '../game/logic';
import { usePressScale } from './anim';
import { buzz, play } from './sound';
import { AmbrosiaIcon, ChevronLeft, CoinIcon, EnergyIcon, Laurel } from './icons';
import { C, F, FILL, textShadow } from './theme';

/** Illustration de fond qui couvre la zone donnée (taille explicite : fiable aussi sur le web). */
export function Backdrop({ source, width, height, top = 0 }: { source: ImageSourcePropType; width: number; height: number; top?: number }) {
  return <Image source={source} resizeMode="cover" style={{ position: 'absolute', top, left: 0, width, height }} />;
}

export const tap = () => {
  play('tap');
  buzz();
};

/** Frise de méandres grecs. */
export function Meander({ height = 12, color = C.terracotta, bg = 'transparent', style }: {
  height?: number; color?: string; bg?: string; style?: StyleProp<ViewStyle>;
}) {
  const id = 'm' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const u = height;
  return (
    <View style={[{ height, backgroundColor: bg, overflow: 'hidden' }, style]}>
      <Svg width="100%" height={height}>
        <Defs>
          <Pattern id={id} patternUnits="userSpaceOnUse" width={u} height={u}>
            <Path
              d={`M0 ${u * 0.85} H${u * 0.85} V${u * 0.15} H${u * 0.25} V${u * 0.6} H${u * 0.6} V${u * 0.4}`}
              stroke={color}
              strokeWidth={u * 0.12}
              fill="none"
            />
          </Pattern>
        </Defs>
        <Rect width="100%" height={height} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/** Grand bouton en plaque d'or gravée, coins carrés. */
export function GoldPlate({ title, subtitle, onPress, disabled, style, size = 'l', icon }: {
  title: string; subtitle?: string; onPress?: () => void; disabled?: boolean;
  style?: StyleProp<ViewStyle>; size?: 's' | 'm' | 'l'; icon?: ReactNode;
}) {
  const pad = size === 'l' ? 14 : size === 'm' ? 10 : 7;
  const fs = size === 'l' ? 22 : size === 'm' ? 18 : 15;
  const press = usePressScale(0.96);
  return (
    <Pressable
      onPress={() => { tap(); onPress?.(); }}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      disabled={disabled}
      style={[styles.plateWrap, style, disabled && { opacity: 0.5 }]}
    >
      <Animated.View style={{ transform: [{ scale: press.scale }] }}>
      <LinearGradient colors={['#f7dc8f', '#e2a944', '#b8792a']} style={[styles.plate, { paddingVertical: pad }]}>
        <View style={styles.plateInner} />
        {(['tl', 'tr', 'bl', 'br'] as const).map((k) => (
          <View key={k} style={[styles.corner, cornerPos[k]]} />
        ))}
        <View style={styles.row}>
          {icon}
          <Text style={[styles.plateTitle, { fontSize: fs }]} numberOfLines={1}>{title}</Text>
        </View>
        {subtitle ? <Text style={styles.plateSub} numberOfLines={1}>{subtitle}</Text> : null}
      </LinearGradient>
      </Animated.View>
    </Pressable>
  );
}

const cornerPos = {
  tl: { top: 3, left: 3 }, tr: { top: 3, right: 3 }, bl: { bottom: 3, left: 3 }, br: { bottom: 3, right: 3 },
};

/** Bouton en tesson de terre cuite, bords irréguliers. */
export function Shard({ title, onPress, style, textStyle, color = C.terracotta, active, disabled, children }: {
  title?: string; onPress?: () => void; style?: StyleProp<ViewStyle>; textStyle?: StyleProp<TextStyle>;
  color?: string; active?: boolean; disabled?: boolean; children?: ReactNode;
}) {
  const fill = active ? C.gold : color;
  const press = usePressScale(0.94);
  // Le bouton lui-même porte la taille (marges, hauteur minimale, style reçu). Le tesson est dessiné
  // dans un calque collé à ses bords, mesuré à part : le dessin n'influence jamais la taille.
  // Rien ne « remplit l'espace disponible » : sur Android, dans une page qui défile, cet espace
  // vaut toute la hauteur de l'écran et le tesson devenait géant.
  const [box, setBox] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    if (Math.abs(w - box.w) > 0.5 || Math.abs(h - box.h) > 0.5) setBox({ w, h });
  };
  const scale = { transform: [{ scale: press.scale }] };
  return (
    <Pressable
      onPress={() => { tap(); onPress?.(); }}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      disabled={disabled}
      style={[styles.shard, style, disabled && { opacity: 0.5 }]}
    >
      <Animated.View pointerEvents="none" onLayout={onLayout} style={[styles.shardLayer, scale]}>
        {box.w > 0 ? (
          <Svg width={box.w} height={box.h} viewBox="0 0 100 40" preserveAspectRatio="none">
            <Polygon points="3,4 30,1 70,3 97,1 99,20 96,38 60,39 25,37 1,39 2,20" fill="#3a1a0c" />
            <Polygon points="5,6 30,3 70,5 95,3 97,20 94,35 60,36 25,34 4,36 4,20" fill={fill} />
            <Polygon points="5,6 30,3 70,5 95,3 95,9 5,11" fill="#ffffff" opacity="0.18" />
          </Svg>
        ) : null}
      </Animated.View>
      <Animated.View style={scale}>
        {children ?? <Text style={[styles.shardText, active && { color: C.brown }, textStyle]}>{title}</Text>}
      </Animated.View>
    </Pressable>
  );
}

/** Bouton rond en bronze (raccourcis du Temple). */
export function BronzeMedal({ children, onPress, dot }: { children: ReactNode; onPress?: () => void; dot?: boolean }) {
  const press = usePressScale(0.9);
  return (
    <Pressable onPress={() => { tap(); onPress?.(); }} onPressIn={press.onPressIn} onPressOut={press.onPressOut}>
      <Animated.View style={{ transform: [{ scale: press.scale }] }}>
        <LinearGradient colors={['#d99a5a', '#9a5a2a']} style={styles.bronze}>
          <View style={styles.bronzeInner}>{children}</View>
        </LinearGradient>
        {dot ? <View style={styles.dot} /> : null}
      </Animated.View>
    </Pressable>
  );
}

/** Montant court pour les pastilles : 13 450 → « 13,4 k », 1 250 000 → « 1,2 M ». */
export function compact(n: number) {
  const short = (v: number, unit: string) => `${(Math.floor(v * 10) / 10).toFixed(1).replace('.', ',').replace(',0', '')} ${unit}`;
  if (n >= 1_000_000) return short(n / 1_000_000, 'M');
  if (n >= 10_000) return short(n / 1000, 'k');
  return fmt(n);
}

/** Pastille de ressource en haut de l'écran. */
export function ResourcePill({ kind, value, onPlus }: { kind: 'energy' | 'gems' | 'gold'; value: string; onPlus?: () => void }) {
  const Icon = kind === 'energy' ? EnergyIcon : kind === 'gems' ? AmbrosiaIcon : CoinIcon;
  return (
    // Avec un « + », toute la pastille est touchable : le « + » seul serait trop petit au doigt.
    <Pressable
      disabled={!onPlus}
      onPress={() => { tap(); onPlus?.(); }}
      hitSlop={8}
      accessibilityRole={onPlus ? 'button' : undefined}
      accessibilityLabel={onPlus ? 'Obtenir de l’ambroisie' : undefined}
      style={styles.pill}
    >
      <View style={styles.pillIcon}><Icon size={20} /></View>
      <Text style={styles.pillText} numberOfLines={1}>{value}</Text>
      {onPlus ? <View style={styles.plus}><Text style={styles.plusText}>+</Text></View> : <View style={{ width: 6 }} />}
    </Pressable>
  );
}

export function ResourceBar({ gems, gold, energy, onShop }: { gems: number; gold: number; energy?: string; onShop: () => void }) {
  return (
    <View style={styles.resBar}>
      {energy ? <ResourcePill kind="energy" value={energy} /> : null}
      <ResourcePill kind="gems" value={compact(gems)} onPlus={onShop} />
      <ResourcePill kind="gold" value={compact(gold)} />
    </View>
  );
}

/** Petit bouton carré en pierre (retour, tri). */
export function StoneSquare({ onPress, children, color = '#cfc6b6' }: { onPress?: () => void; children?: ReactNode; color?: string }) {
  return (
    <Pressable onPress={() => { tap(); onPress?.(); }} style={({ pressed }) => [styles.stoneSq, { backgroundColor: color }, pressed && { opacity: 0.8 }]}>
      {children ?? <ChevronLeft color="#5a4a3a" />}
    </Pressable>
  );
}

/** Titre d'écran gravé, entre deux branches de laurier. */
export function ScreenTitle({ title, subtitle, color = C.goldLight, size }: { title: string; subtitle?: string; color?: string; size?: number }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={styles.row}>
        <Laurel size={28} color={C.gold} />
        <Text style={[styles.screenTitle, { color }, size ? { fontSize: size } : null]}>{title}</Text>
        <Laurel size={28} color={C.gold} flip />
      </View>
      {subtitle ? <Text style={styles.screenSub}>{subtitle}</Text> : null}
    </View>
  );
}

export function Stars({ n, size = 14, color = C.gold, dim = 0 }: { n: number; size?: number; color?: string; dim?: number }) {
  return (
    <Text style={{ fontSize: size, color, letterSpacing: 1, ...textShadow }}>
      {'★'.repeat(n)}
      {dim ? <Text style={{ color: 'rgba(255,255,255,0.25)' }}>{'★'.repeat(dim)}</Text> : null}
    </Text>
  );
}

/** Étiquette de marbre (puces d'information). */
export function MarbleChip({ label, value, style }: { label: string; value?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.chip, style]}>
      <Text style={styles.chipLabel}>{label}</Text>
      {value ? <Text style={styles.chipValue}>{value}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  plateWrap: { borderRadius: 4, shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 6 },
  plate: { borderRadius: 4, borderWidth: 2, borderColor: '#7a4a14', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, minHeight: 44 },
  plateInner: { ...FILL, margin: 4, borderWidth: 1, borderColor: 'rgba(255,240,200,0.7)', borderRadius: 2 },
  corner: { position: 'absolute', width: 7, height: 7, backgroundColor: '#8a5a1a', borderWidth: 1, borderColor: '#f6d98a' },
  plateTitle: { fontFamily: F.uiBold, color: '#3b2410', textShadowColor: 'rgba(255,240,200,0.6)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 0 },
  plateSub: { fontFamily: F.ui, color: '#5a3a18', fontSize: 14, marginTop: 1 },
  shardLayer: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, overflow: 'hidden' },
  shard: { paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center', justifyContent: 'center', minHeight: 44 },
  shardText: { fontFamily: F.uiBold, color: '#fff3e0', fontSize: 16, ...textShadow },
  bronze: { width: 58, height: 58, borderRadius: 29, padding: 3, borderWidth: 2, borderColor: '#5a3014' },
  bronzeInner: { flex: 1, borderRadius: 26, borderWidth: 1.5, borderColor: '#f0c890', alignItems: 'center', justifyContent: 'center', backgroundColor: '#b8743a' },
  dot: { position: 'absolute', top: 0, right: 2, width: 13, height: 13, borderRadius: 7, backgroundColor: '#e02a20', borderWidth: 2, borderColor: '#fff' },
  resBar: { flexDirection: 'row', justifyContent: 'flex-end', gap: 4 },
  pill: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(28,10,12,0.85)', borderRadius: 7, borderWidth: 1.5, borderColor: '#6a4a2a', paddingLeft: 2, height: 32 },
  pillIcon: { marginRight: 2 },
  pillText: { fontFamily: F.uiBold, color: C.ink, fontSize: 13, marginRight: 4 },
  plus: { width: 24, height: 24, borderRadius: 4, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center', marginRight: 3, borderWidth: 1, borderColor: '#8a5a1a' },
  plusText: { fontFamily: F.uiBold, color: '#5a3010', fontSize: 18, lineHeight: 20 },
  stoneSq: { width: 44, height: 44, borderRadius: 6, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#8a7a6a' },
  screenTitle: { fontFamily: F.title, fontSize: 34, letterSpacing: 2, ...textShadow },
  screenSub: { fontFamily: F.ui, color: C.inkDim, fontSize: 16, marginTop: -2 },
  chip: { backgroundColor: '#f2ece0', borderRadius: 6, borderWidth: 1.5, borderColor: '#bfb3a0', paddingHorizontal: 10, paddingVertical: 6, alignItems: 'center', justifyContent: 'center' },
  chipLabel: { fontFamily: F.uiBold, color: '#3a2a1a', fontSize: 14 },
  chipValue: { fontFamily: F.uiBold, color: '#3a2a1a', fontSize: 14 },
});
