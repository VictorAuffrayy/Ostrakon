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
  socle: require('../../assets/icones/socle.webp') as Src,
  vs: require('../../assets/icones/fiche-vs.webp') as Src,
  sceau: require('../../assets/icones/fiche-histoire-sceau.webp') as Src,
  cristal: require('../../assets/icones/fiche-ascension.webp') as Src,
  fleche: require('../../assets/icones/fiche-fleche.webp') as Src,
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
  dos: require('../../assets/invocation/dos-carte.webp') as Src,
  comete: require('../../assets/invocation/comete.webp') as Src,
  nuages: require('../../assets/invocation/nuages.webp') as Src,
};

/** Effets dorés partagés (ascension, invocation) : à teinter à la couleur voulue. */
export const FX = {
  sceau: require('../../assets/effets/sceau.webp') as Src,
  couronne: require('../../assets/effets/couronne.webp') as Src,
};

export const BRAND = {
  logo: require('../../assets/identite/logo.webp') as Src,
  avatar: require('../../assets/identite/avatar.webp') as Src,
};

const R = {
  gr2: require('../../assets/ennemis/grece-2.webp') as Src,
  gr3: require('../../assets/ennemis/grece-3.webp') as Src,
  eg2: require('../../assets/ennemis/egypte-2.webp') as Src,
  eg3: require('../../assets/ennemis/egypte-3.webp') as Src,
  no2: require('../../assets/ennemis/nord-2.webp') as Src,
  no3: require('../../assets/ennemis/nord-3.webp') as Src,
  ch2: require('../../assets/ennemis/chine-2.webp') as Src,
  ch3: require('../../assets/ennemis/chine-3.webp') as Src,
  jp2: require('../../assets/ennemis/japon-2.webp') as Src,
  jp3: require('../../assets/ennemis/japon-3.webp') as Src,
  ce2: require('../../assets/ennemis/celtes-2.webp') as Src,
  ce3: require('../../assets/ennemis/celtes-3.webp') as Src,
};

/** Monstres de chaque chapitre (prologue → finale) ; le Néant mêle ceux des six mondes. */
export const MOBS: Src[][] = [
  [ENEMY.gr, R.gr2],
  [ENEMY.gr, R.gr2, R.gr3],
  [ENEMY.eg, R.eg2, R.eg3],
  [ENEMY.no, R.no2, R.no3],
  [ENEMY.ch, R.ch2, R.ch3],
  [ENEMY.jp, R.jp2, R.jp3],
  [ENEMY.ce, R.ce2, R.ce3],
  [ENEMY.gr, R.eg2, R.no3, R.ch3, R.jp2, R.ce2, R.gr3, ENEMY.eg, R.no2, R.ch2, ENEMY.jp, R.ce3],
];

/** Gardiens d'étape (tous les 10 niveaux), un par chapitre jusqu'aux Celtes. */
export const GUARDIAN: Src[] = [
  require('../../assets/ennemis/gardien-voile.webp'),
  require('../../assets/ennemis/gardien-grece.webp'),
  require('../../assets/ennemis/gardien-egypte.webp'),
  require('../../assets/ennemis/gardien-nord.webp'),
  require('../../assets/ennemis/gardien-chine.webp'),
  require('../../assets/ennemis/gardien-japon.webp'),
  require('../../assets/ennemis/gardien-celtes.webp'),
];

/** Arène d'un chapitre. */
export const arenaOf = (chapter: number) => (chapter === 7 ? ARENA.void : ARENA[(['gr', 'gr', 'eg', 'no', 'ch', 'jp', 'ce'] as const)[chapter]]);

type FoeLevel = { chapter: number; index: number; boss: boolean; elite?: boolean };

/**
 * Adversaire d'un niveau : le boss au dernier niveau, le gardien du chapitre tous les 10 niveaux
 * (dans le Néant, les gardiens des mondes reviennent tour à tour), sinon un monstre qui change
 * selon la vague et la place dans la vague.
 */
export function foeOf(level: FoeLevel, wave = 0, slot = 0): Src {
  if (level.boss) return BOSS[level.chapter];
  if (level.elite) return GUARDIAN[level.chapter < GUARDIAN.length ? level.chapter : (Math.floor(level.index / 10) + 1) % GUARDIAN.length];
  const list = MOBS[level.chapter];
  return list[(level.index + wave + slot) % list.length];
}
