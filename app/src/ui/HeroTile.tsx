// Vignette carrée d'un héros : portrait en buste, liseré à la couleur du rang, niveau et étoiles.
// Plus compacte que HeroCard : pour les bancs de sélection et les grilles denses.
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BASE_RANK, Hero } from '../game/data';
import { HeroArt } from './HeroArt';
import { RankStars, rankFrame } from './HeroCard';
import { PantheonMedal } from './icons';
import { tap } from './kit';
import { C, F, FILL } from './theme';

export function HeroTile({ hero, size, rank, level, picked, dim, canUp, onPress, onLongPress }: {
  hero: Hero; size: number; rank?: number; level?: number; picked?: boolean; dim?: boolean; canUp?: boolean;
  onPress?: () => void; onLongPress?: () => void;
}) {
  const r = rank ?? BASE_RANK[hero.rarity];
  const f = rankFrame(r);
  const b = Math.max(2, size * 0.045);
  const colors = (f.outer.length >= 2 ? f.outer : [f.outer[0], f.outer[0]]) as [string, string, ...string[]];
  return (
    <Pressable
      onPress={onPress ? () => { tap(); onPress(); } : undefined}
      onLongPress={onLongPress}
      style={({ pressed }) => [{ width: size, height: size }, pressed && { transform: [{ scale: 0.95 }] }]}
    >
      <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[FILL, { borderRadius: size * 0.14 }]} />
      <View style={[styles.window, { top: b, left: b, right: b, bottom: b, borderRadius: size * 0.11 }]}>
        <HeroArt hero={hero} width="100%" height="100%" glass={r >= 1} />
        <LinearGradient colors={['transparent', 'rgba(10,4,6,0.85)']} style={styles.shade} />
      </View>
      <View style={[styles.medal, { left: -size * 0.05, top: -size * 0.05 }]}>
        <PantheonMedal id={hero.pantheon} size={Math.max(16, size * 0.3)} />
      </View>
      {level != null ? (
        <View style={[styles.level, { top: b + 2, right: b + 2 }]}>
          <Text style={[styles.levelText, { fontSize: Math.max(9, size * 0.15) }]}>Nv {level}</Text>
        </View>
      ) : null}
      <View style={[styles.stars, { bottom: b + 1 }]}>
        <RankStars rank={r} size={Math.max(8, size * 0.15)} />
      </View>
      {dim || picked ? <View style={[FILL, styles.dim, { borderRadius: size * 0.14 }]} /> : null}
      {canUp ? (
        <View style={[styles.up, { width: size * 0.3, height: size * 0.3, borderRadius: size * 0.15, right: -size * 0.05, bottom: -size * 0.05 }]}>
          <Text style={[styles.checkText, { fontSize: size * 0.17 }]}>▲</Text>
        </View>
      ) : null}
      {picked ? (
        <View style={[styles.check, { width: size * 0.32, height: size * 0.32, borderRadius: size * 0.16, right: -size * 0.04, bottom: -size * 0.04 }]}>
          <Text style={[styles.checkText, { fontSize: size * 0.2 }]}>✓</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  window: { position: 'absolute', overflow: 'hidden', backgroundColor: C.wineDeep },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '38%' },
  medal: { position: 'absolute' },
  level: { position: 'absolute', backgroundColor: 'rgba(20,8,10,0.8)', borderRadius: 5, borderWidth: 1, borderColor: '#e7c27a', paddingHorizontal: 3 },
  levelText: { fontFamily: F.uiBold, color: '#fff3d0' },
  stars: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  dim: { backgroundColor: 'rgba(10,4,6,0.35)' },
  check: {
    position: 'absolute', backgroundColor: '#3f9a3a', borderWidth: 2, borderColor: '#f4f1ea',
    alignItems: 'center', justifyContent: 'center',
  },
  checkText: { fontFamily: F.uiBold, color: '#fff' },
  up: { position: 'absolute', backgroundColor: '#3aa04a', borderWidth: 1.5, borderColor: '#f6d98a', alignItems: 'center', justifyContent: 'center' },
});
