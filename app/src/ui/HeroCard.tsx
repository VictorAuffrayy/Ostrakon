// Carte de héros, format 2:3. Le rang d'ascension se lit au cadre :
// bleu (Commun), violet (Rare), rouge (Élite), argent (Légendaire), multicolore (Mythique), or céleste (Divin).
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BASE_RANK, Hero, RANKS } from '../game/data';
import { Glow } from './anim';
import { HeroArt } from './HeroArt';
import { LockIcon, PantheonMedal } from './icons';
import { Meander, Stars, tap } from './kit';
import { C, F, FILL, textShadow } from './theme';

type Frame = { outer: string[]; border: string; meander: string; plate: string; name: string; sub: string; glow?: string };

/** Cadre de chaque palier de couleur (les rangs « + » partagent le cadre de leur palier). */
const TIER_FRAME: Frame[] = [
  { outer: ['#5aa0e8', '#2a5a9a'], border: '#163866', meander: '#163866', plate: '#101c34', name: C.ink, sub: C.inkDim },
  { outer: ['#a878f0', '#5a2a9a'], border: '#34125e', meander: '#34125e', plate: '#1c0e30', name: C.ink, sub: C.inkDim, glow: '#b07aff' },
  { outer: ['#ee4a3e', '#8a1414'], border: '#440808', meander: '#440808', plate: '#260808', name: C.ink, sub: '#f0b0a8', glow: '#ff4a3a' },
  { outer: ['#f6f8fb', '#c2c9d4', '#8e98a6'], border: '#4e5866', meander: '#66707e', plate: '#eef1f5', name: '#262b33', sub: '#5a6270', glow: '#ffffff' },
  { outer: ['#ff5a6a', '#ffb84a', '#f6ec5a', '#5ad88a', '#5ab4ff', '#b47aff'], border: '#ffffff', meander: '#ffffff', plate: '#1a0f22', name: '#fff', sub: '#f0d8ff', glow: '#ff9ae6' },
  { outer: ['#fffdf0', '#ffe48a', '#f2b23e', '#fff6c8'], border: '#fff6d0', meander: '#b8862a', plate: '#fff8e4', name: '#5a3a10', sub: '#8a6a3a', glow: '#ffe9a0' },
];
const TIER_OF_RANK = [0, 1, 2, 2, 3, 3, 4, 4, 5];
export const rankFrame = (rank: number) => TIER_FRAME[TIER_OF_RANK[rank]];

export function HeroCard({ hero, width, rank, canUp, locked, isNew, onPress, showRole = true }: {
  hero: Hero; width: number; rank?: number; canUp?: boolean; locked?: boolean; isNew?: boolean;
  onPress?: () => void; showRole?: boolean;
}) {
  const r = rank ?? BASE_RANK[hero.rarity];
  const R = RANKS[r];
  const f = rankFrame(r);
  const tier = TIER_OF_RANK[r];
  const height = width * 1.5;
  const pad = Math.max(4, width * 0.05);
  const artW = width - pad * 2;
  const plateH = showRole ? width * 0.3 : width * 0.2;
  const nameSize = Math.max(10, Math.min(16, width * 0.14));
  return (
    <Pressable
      onPress={onPress ? () => { tap(); onPress(); } : undefined}
      style={({ pressed }) => [{ width, height }, pressed && { transform: [{ scale: 0.97 }] }]}
    >
      {f.glow && !locked ? (
        <Glow style={[styles.aura, { backgroundColor: f.glow, borderRadius: 10 }]} min={tier >= 4 ? 0.35 : 0.15} max={tier >= 4 ? 0.8 : 0.4} duration={tier >= 4 ? 1400 : 2400} />
      ) : null}
      <LinearGradient
        colors={f.outer as unknown as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.card, { borderColor: f.border, padding: pad }, f.glow && { shadowColor: f.glow, ...styles.glow }]}
      >
        <Meander height={Math.max(6, pad * 1.1)} color={f.meander} style={{ marginBottom: 2 }} />
        <View style={[styles.art, { borderTopLeftRadius: artW / 2, borderTopRightRadius: artW / 2, borderColor: f.border }]}>
          <HeroArt hero={hero} width="100%" height="100%" glass={r >= 1} />
          {locked ? (
            <View style={styles.locked}><LockIcon size={width * 0.28} /></View>
          ) : null}
          <View style={styles.starsRow}>
            <Stars n={R.stars} size={Math.max(9, width * 0.1)} color={R.color} />
            {R.plus ? <Text style={[styles.plus, { color: R.color, fontSize: Math.max(10, width * 0.12) }]}>+</Text> : null}
          </View>
        </View>
        <View style={[styles.plate, { backgroundColor: f.plate, height: plateH }]}>
          <Text style={[styles.name, { color: f.name, fontSize: nameSize }]} numberOfLines={1} adjustsFontSizeToFit>
            {locked ? '???' : hero.name}
          </Text>
          {showRole ? (
            <Text style={[styles.role, { color: f.sub, fontSize: nameSize * 0.78 }]} numberOfLines={1}>
              {locked ? hero.role : R.name}
            </Text>
          ) : null}
        </View>
      </LinearGradient>
      <View style={[styles.medal, { left: -width * 0.04, top: -width * 0.04 }]}>
        <PantheonMedal id={hero.pantheon} size={Math.max(18, width * 0.24)} />
      </View>
      {canUp && !locked ? (
        <View style={[styles.badge, { right: -width * 0.03, top: -width * 0.03, width: width * 0.24, height: width * 0.24, borderRadius: width * 0.12 }]}>
          <Text style={[styles.badgeText, { fontSize: Math.max(10, width * 0.13) }]}>▲</Text>
        </View>
      ) : null}
      {isNew ? (
        <View style={styles.newTag}><Text style={styles.newText}>Nouveau</Text></View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: 6, borderWidth: 2 },
  glow: { shadowOpacity: 0.8, shadowRadius: 10, shadowOffset: { width: 0, height: 0 }, elevation: 8 },
  aura: { position: 'absolute', top: -3, left: -3, right: -3, bottom: -3 },
  plus: { fontFamily: F.uiBold, marginLeft: 1, ...textShadow },
  art: { flex: 1, overflow: 'hidden', borderWidth: 1.5, backgroundColor: '#1a0609' },
  locked: { ...FILL, backgroundColor: 'rgba(30,14,8,0.72)', alignItems: 'center', justifyContent: 'center' },
  starsRow: { position: 'absolute', bottom: 2, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  plate: { marginTop: 3, borderRadius: 2, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  name: { fontFamily: F.uiBold, ...textShadow },
  role: { fontFamily: F.ui, marginTop: -2 },
  medal: { position: 'absolute' },
  badge: { position: 'absolute', backgroundColor: '#3aa04a', borderWidth: 1.5, borderColor: '#f6d98a', alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: F.uiBold, color: '#fff' },
  newTag: { position: 'absolute', top: 6, right: -4, backgroundColor: C.gold, paddingHorizontal: 5, paddingVertical: 1, borderRadius: 2, transform: [{ rotate: '35deg' }] },
  newText: { fontFamily: F.uiBold, fontSize: 9, color: '#3a2410' },
});
