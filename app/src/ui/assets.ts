// Visuels du jeu générés avec Gemini, détourés et redimensionnés (sources dans assets/brut).
import type { ImageSourcePropType } from 'react-native';

import type { PantheonId } from '../game/data';

type Src = ImageSourcePropType;

export const ICON = {
  ambroisie: require('../../assets/icones/ambroisie.webp') as Src,
  energie: require('../../assets/icones/energie.webp') as Src,
  or: require('../../assets/icones/or.webp') as Src,
  eclats: require('../../assets/icones/eclats.webp') as Src,
  ticket: require('../../assets/icones/ticket.webp') as Src,
  eveil: require('../../assets/icones/eveil.webp') as Src,
  temple: require('../../assets/icones/temple.webp') as Src,
  heros: require('../../assets/icones/heros.webp') as Src,
  oracle: require('../../assets/icones/oracle.webp') as Src,
  histoire: require('../../assets/icones/histoire.webp') as Src,
  agora: require('../../assets/icones/agora.webp') as Src,
  medQuete: require('../../assets/icones/med-quete.webp') as Src,
  medHeros: require('../../assets/icones/med-heros.webp') as Src,
  medOffrande: require('../../assets/icones/med-offrande.webp') as Src,
  epees: require('../../assets/icones/epees.webp') as Src,
};

export const MEDAL: Record<PantheonId, Src> = {
  gr: require('../../assets/icones/medaillon-gr.webp'),
  no: require('../../assets/icones/medaillon-no.webp'),
  eg: require('../../assets/icones/medaillon-eg.webp'),
  ch: require('../../assets/icones/medaillon-ch.webp'),
  jp: require('../../assets/icones/medaillon-jp.webp'),
  ce: require('../../assets/icones/medaillon-ce.webp'),
};

/** Icônes de compétence par rôle (3 chacune). */
export const SKILL: Record<string, Src[]> = {
  att: [require('../../assets/icones/comp-att-1.webp'), require('../../assets/icones/comp-att-2.webp'), require('../../assets/icones/comp-att-3.webp')],
  fle: [require('../../assets/icones/comp-fle-1.webp'), require('../../assets/icones/comp-fle-2.webp'), require('../../assets/icones/comp-fle-3.webp')],
  gar: [require('../../assets/icones/comp-gar-1.webp'), require('../../assets/icones/comp-gar-2.webp'), require('../../assets/icones/comp-gar-3.webp')],
  soi: [require('../../assets/icones/comp-soi-1.webp'), require('../../assets/icones/comp-soi-2.webp'), require('../../assets/icones/comp-soi-3.webp')],
  ora: [require('../../assets/icones/comp-ora-1.webp'), require('../../assets/icones/comp-ora-2.webp'), require('../../assets/icones/comp-ora-3.webp')],
};

export const DECOR = {
  temple: require('../../assets/decors/temple.jpg') as Src,
  axis: require('../../assets/decors/axis-ciel.jpg') as Src,
  invocation: require('../../assets/decors/invocation.jpg') as Src,
  agora: require('../../assets/decors/agora.jpg') as Src,
};

/** Arène de combat par panthéon ; « void » pour le Néant. */
export const ARENA: Record<PantheonId | 'void', Src> = {
  gr: require('../../assets/decors/combat-grece.jpg'),
  eg: require('../../assets/decors/combat-egypte.jpg'),
  no: require('../../assets/decors/combat-nord.jpg'),
  ch: require('../../assets/decors/combat-chine.jpg'),
  jp: require('../../assets/decors/combat-japon.jpg'),
  ce: require('../../assets/decors/combat-celtes.jpg'),
  void: require('../../assets/decors/combat-neant.jpg'),
};

/** Boss des chapitres, dans l'ordre (prologue → finale). */
export const BOSS: Src[] = [
  require('../../assets/boss/ombre-voile.webp'),
  require('../../assets/boss/typhon.webp'),
  require('../../assets/boss/apophis.webp'),
  require('../../assets/boss/fenrir.webp'),
  require('../../assets/boss/niu-mowang.webp'),
  require('../../assets/boss/orochi.webp'),
  require('../../assets/boss/balor.webp'),
  require('../../assets/boss/neant.webp'),
];

export const ENEMY: Record<PantheonId, Src> = {
  gr: require('../../assets/ennemis/grece.webp'),
  eg: require('../../assets/ennemis/egypte.webp'),
  no: require('../../assets/ennemis/nord.webp'),
  ch: require('../../assets/ennemis/chine.webp'),
  jp: require('../../assets/ennemis/japon.webp'),
  ce: require('../../assets/ennemis/celtes.webp'),
};

/** Îles de la carte, une par chapitre (prologue → finale). */
export const ISLAND: Src[] = [
  require('../../assets/iles/prologue.webp'),
  require('../../assets/iles/grece.webp'),
  require('../../assets/iles/egypte.webp'),
  require('../../assets/iles/nord.webp'),
  require('../../assets/iles/chine.webp'),
  require('../../assets/iles/japon.webp'),
  require('../../assets/iles/celtes.webp'),
  require('../../assets/iles/neant.webp'),
];

export const SHOP = {
  vases: [
    require('../../assets/boutique/vase-1.webp'), require('../../assets/boutique/vase-2.webp'), require('../../assets/boutique/vase-3.webp'),
    require('../../assets/boutique/vase-4.webp'), require('../../assets/boutique/vase-5.webp'), require('../../assets/boutique/vase-6.webp'),
  ] as Src[],
  lune: require('../../assets/boutique/lune.webp') as Src,
  navire: require('../../assets/boutique/navire.webp') as Src,
  coffres: [
    require('../../assets/boutique/coffre-bronze.webp'), require('../../assets/boutique/coffre-violet.webp'), require('../../assets/boutique/coffre-or.webp'),
  ] as Src[],
};

export const SUMMON = {
  autel: require('../../assets/invocation/autel.webp') as Src,
  constellation: require('../../assets/invocation/constellation.webp') as Src,
  eclat: require('../../assets/invocation/eclat.webp') as Src,
};

export const BRAND = {
  logo: require('../../assets/identite/logo.webp') as Src,
  avatar: require('../../assets/identite/avatar.webp') as Src,
};

/**
 * Monstres de chaque chapitre (prologue → finale). Une seule espèce par panthéon pour l'instant ;
 * ajouter des images ici suffit pour varier les vagues et les gardiens d'étape.
 */
export const MOBS: Src[][] = [
  [ENEMY.gr], [ENEMY.gr], [ENEMY.eg], [ENEMY.no], [ENEMY.ch], [ENEMY.jp], [ENEMY.ce],
  [ENEMY.gr, ENEMY.eg, ENEMY.no, ENEMY.ch, ENEMY.jp, ENEMY.ce],
];

/** Arène d'un chapitre. */
export const arenaOf = (chapter: number) => (chapter === 7 ? ARENA.void : ARENA[(['gr', 'gr', 'eg', 'no', 'ch', 'jp', 'ce'] as const)[chapter]]);

/** Monstre d'un niveau (et de sa vague) ; le boss du chapitre au dernier niveau. */
export function foeOf(level: { chapter: number; index: number; boss: boolean }, wave = 0): Src {
  if (level.boss) return BOSS[level.chapter];
  const list = MOBS[level.chapter];
  return list[(level.index + wave) % list.length];
}
