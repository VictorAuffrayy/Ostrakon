// Barre d'onglets du bas : Temple, Héros, Oracle, Histoire, Agora.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ReactElement } from 'react';
import Svg, { Circle, Ellipse, G } from 'react-native-svg';

import { BrazierIcon, HelmetIcon, ScrollIcon, StallIcon, TempleIcon } from './icons';
import { Meander, tap } from './kit';
import { C, F, textShadow } from './theme';
import { Coach } from './Coach';

export type Tab = 'temple' | 'heros' | 'oracle' | 'histoire' | 'agora';

const TABS: { id: Tab; label: string; Icon: (p: { size?: number }) => ReactElement }[] = [
  { id: 'temple', label: 'Temple', Icon: TempleIcon },
  { id: 'heros', label: 'Héros', Icon: HelmetIcon },
  { id: 'oracle', label: 'Oracle', Icon: BrazierIcon },
  { id: 'histoire', label: 'Histoire', Icon: ScrollIcon },
  { id: 'agora', label: 'Agora', Icon: StallIcon },
];

/** Couronne de laurier dorée derrière l'onglet actif. */
const Wreath = () => (
  <Svg width={54} height={54} viewBox="0 0 64 64" style={{ position: 'absolute', top: -2, left: 5 }}>
    <G fill={C.gold}>
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * (0.62 + i * 0.1);
        const x = 32 + Math.cos(a) * 26;
        const y = 34 + Math.sin(a) * 26;
        const xr = 32 - Math.cos(a) * 26;
        const deg = (a * 180) / Math.PI;
        return (
          <G key={i}>
            <Ellipse cx={x} cy={y} rx="3" ry="6" transform={`rotate(${deg} ${x} ${y})`} />
            <Ellipse cx={xr} cy={y} rx="3" ry="6" transform={`rotate(${180 - deg} ${xr} ${y})`} />
          </G>
        );
      })}
    </G>
    <Circle cx="32" cy="34" r="20" fill="rgba(231,181,74,0.15)" />
  </Svg>
);

export function TabBar({ tab, onChange, bottomInset, badges = {} }: {
  tab: Tab; onChange: (t: Tab) => void; bottomInset: number; badges?: Partial<Record<Tab, boolean>>;
}) {
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(bottomInset, 6) }]}>
      <Meander height={10} color="#8f4424" bg={C.wineDeep} />
      <View style={styles.row}>
        {TABS.map(({ id, label, Icon }) => {
          const on = id === tab;
          return (
            <Pressable
              key={id}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={badges[id] ? `${label}, nouveauté` : label}
              onPress={() => { tap(); onChange(id); }}
              style={[styles.tab, on && styles.tabOn]}
            >
              <Coach id={`tab-${id}`}>
                <View style={styles.iconBox}>
                  {on ? <Wreath /> : null}
                  <Icon size={on ? 32 : 34} />
                  {badges[id] ? <View style={styles.dot} /> : null}
                </View>
              </Coach>
              <Text style={[styles.label, on && { color: C.goldLight }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: '#3a1018', borderTopWidth: 2, borderTopColor: '#5a2a1a' },
  row: { flexDirection: 'row' },
  tab: { flex: 1, alignItems: 'center', paddingTop: 4, paddingBottom: 2, borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: 'rgba(0,0,0,0.4)' },
  tabOn: { backgroundColor: 'rgba(255,200,120,0.1)' },
  iconBox: { width: 64, height: 50, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 2, right: 8, width: 12, height: 12, borderRadius: 6, backgroundColor: '#e02a20', borderWidth: 2, borderColor: '#fff' },
  label: { fontFamily: F.uiBold, color: C.marble, fontSize: 15, ...textShadow },
});
