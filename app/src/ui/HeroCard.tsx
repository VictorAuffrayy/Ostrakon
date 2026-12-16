// Carte de héros, format 2:3. Le rang d'ascension se lit au cadre :
// bleu (Commun), violet (Rare), rouge (Élite), argent (Légendaire), multicolore (Mythique), or céleste (Divin).
import { Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';

import { BASE_RANK, Hero, RANKS } from '../game/data';
import { Glow } from './anim';
import { HeroArt } from './HeroArt';
import { LockIcon, PantheonMedal } from './icons';
import { tap } from './kit';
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

// Cadres illustrés (générés avec Gemini) et étoiles, un par palier de couleur.
const FRAME_IMG: ImageSourcePropType[] = [
  require('../../assets/rangs/cadre-commun.webp'),
  require('../../assets/rangs/cadre-rare.webp'),
  require('../../assets/rangs/cadre-elite.webp'),
  require('../../assets/rangs/cadre-legendaire.webp'),
  require('../../assets/rangs/cadre-mythique.webp'),
  require('../../assets/rangs/cadre-divin.webp'),
];
const STAR_IMG: ImageSourcePropType[] = [
  require('../../assets/rangs/etoile-bleu.webp'),
  require('../../assets/rangs/etoile-violet.webp'),
  require('../../assets/rangs/etoile-rouge.webp'),
  require('../../assets/rangs/etoile-argent.webp'),
  require('../../assets/rangs/etoile-multi.webp'),
  require('../../assets/rangs/etoile-or.webp'),
];
// Fenêtre du portrait dans chaque cadre (fractions gauche, haut, droite, bas), mesurée sur les images.
const WINDOW: [number, number, number, number][] = [
  [0.105, 0.079, 0.894, 0.866],
  [0.127, 0.09, 0.873, 0.846],
  [0.129, 0.092, 0.87, 0.845],
  [0.128, 0.092, 0.873, 0.846],
  [0.127, 0.092, 0.873, 0.846],
  [0.128, 0.092, 0.873, 0.846],
];
// Plaque du nom sous la fenêtre (haut, bas).
const PLATE: [number, number][] = [
  [0.889, 0.97], [0.872, 0.95], [0.872, 0.95], [0.872, 0.95], [0.872, 0.95], [0.867, 0.935],
];
const CARD_RATIO = 1.53;

/** Étoiles illustrées d'un rang, avec le « + » des rangs intermédiaires. */
export function RankStars({ rank, size }: { rank: number; size: number }) {
  const R = RANKS[rank];
  const img = STAR_IMG[TIER_OF_RANK[rank]];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {Array.from({ length: R.stars }, (_, i) => (
        <Image key={i} source={img} resizeMode="contain" style={{ width: size, height: size, marginHorizontal: -size * 0.06 }} />
      ))}
      {R.plus ? <Text style={[styles.plus, { color: R.color, fontSize: size * 1.1, marginLeft: size * 0.1 }]}>+</Text> : null}
    </View>
  );
}

export function HeroCard({ hero, width, rank, level, canUp, locked, isNew, onPress, showRole = true }: {
  hero: Hero; width: number; rank?: number; level?: number; canUp?: boolean; locked?: boolean; isNew?: boolean;
  onPress?: () => void; showRole?: boolean;
}) {
  const r = rank ?? BASE_RANK[hero.rarity];
  const R = RANKS[r];
  const f = rankFrame(r);
  const tier = TIER_OF_RANK[r];
  const height = width * CARD_RATIO;
  const [wl, wt, wr, wb] = WINDOW[tier];
  const [pt, pb] = PLATE[tier];
  const plateH = height * (pb - pt);
  // Le nom remplit la plaque ; le nom du rang n'apparaît que sur les grandes cartes (sinon les étoiles le disent).
  const withRank = showRole && width >= 150;
  const nameSize = Math.max(8, Math.min(16, plateH * (withRank ? 0.48 : 0.72)));
  const starSize = Math.max(9, width * 0.12);
  return (
    <Pressable
      onPress={onPress ? () => { tap(); onPress(); } : undefined}
      style={({ pressed }) => [{ width, height }, pressed && { transform: [{ scale: 0.97 }] }]}
    >
      {f.glow && !locked && tier >= 2 ? (
        <Glow style={[styles.aura, { backgroundColor: f.glow, borderRadius: width * 0.08 }]} min={tier >= 4 ? 0.3 : 0.12} max={tier >= 4 ? 0.7 : 0.35} duration={tier >= 4 ? 1400 : 2400} />
      ) : null}
      {/* Portrait dans la fenêtre, puis le cadre par-dessus (l'arche masque les coins). */}
      <View style={[styles.window, { left: width * wl, top: height * wt, width: width * (wr - wl), height: height * (wb - wt) }]}>
        <HeroArt hero={hero} width="100%" height="100%" glass={r >= 1} />
        {locked ? <View style={styles.locked}><LockIcon size={width * 0.28} /></View> : null}
      </View>
      <Image source={FRAME_IMG[tier]} resizeMode="stretch" style={{ position: 'absolute', top: 0, left: 0, width, height }} />
      {level != null && !locked ? (
        <View style={[styles.level, { top: height * (wt + 0.025), right: width * (1 - wr + 0.03) }]}>
          <Text style={[styles.levelText, { fontSize: Math.max(9, width * 0.1) }]}>Nv {level}</Text>
        </View>
      ) : null}
      {!locked ? (
        <View style={[styles.starsRow, { top: height * wb - starSize * 1.05 }]}>
          <RankStars rank={r} size={starSize} />
        </View>
      ) : null}
      <View style={[styles.plate, { top: height * pt, height: plateH, left: width * 0.15, right: width * 0.15 }]}>
        <Text style={[styles.name, { color: f.name, fontSize: nameSize, lineHeight: nameSize * 1.15 }]} numberOfLines={1} adjustsFontSizeToFit>
          {locked ? '???' : hero.name}
        </Text>
        {withRank ? (
          <Text style={[styles.role, { color: f.sub, fontSize: nameSize * 0.7, lineHeight: nameSize * 0.85 }]} numberOfLines={1}>
            {locked ? hero.role : R.name}
          </Text>
        ) : null}
      </View>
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
  aura: { position: 'absolute', top: -3, left: -3, right: -3, bottom: -3 },
  window: { position: 'absolute', overflow: 'hidden', backgroundColor: '#1a0609' },
  plus: { fontFamily: F.uiBold, marginLeft: 1, ...textShadow },
  locked: { ...FILL, backgroundColor: 'rgba(30,14,8,0.72)', alignItems: 'center', justifyContent: 'center' },
  starsRow: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  plate: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: F.uiBold, textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 2, textShadowOffset: { width: 0, height: 1 } },
  role: { fontFamily: F.ui },
  medal: { position: 'absolute' },
  level: { position: 'absolute', backgroundColor: 'rgba(20,8,10,0.78)', borderRadius: 6, borderWidth: 1, borderColor: '#e7c27a', paddingHorizontal: 4 },
  levelText: { fontFamily: F.uiBold, color: '#fff3d0' },
  badge: { position: 'absolute', backgroundColor: '#3aa04a', borderWidth: 1.5, borderColor: '#f6d98a', alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: F.uiBold, color: '#fff' },
  newTag: { position: 'absolute', top: 6, right: -4, backgroundColor: C.gold, paddingHorizontal: 5, paddingVertical: 1, borderRadius: 2, transform: [{ rotate: '35deg' }] },
  newText: { fontFamily: F.uiBold, fontSize: 10, color: '#3a2410' },
});
