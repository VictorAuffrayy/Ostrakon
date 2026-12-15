// Objectifs d'étoiles : chaque niveau a 3 objectifs, une étoile chacun.
// Étoile 1 : gagner. Étoile 2 : un exploit en combat. Étoile 3 : une contrainte d'équipe.
// Les objectifs d'un niveau sont toujours les mêmes (tirés à partir de son index).
import { CHAPTERS, Hero, LEVELS, PANTHEONS, PANTHEON_IDS, PantheonId, Role } from './data';

/** Ce que l'on sait d'un combat au moment de vérifier les objectifs. */
export type FightStats = { win: boolean; hpLeft: number; dead: number; seconds: number; auto: boolean };

export type Objective = {
  label: string;
  /** 'team' : vérifiable dès la préparation ; 'fight' : seulement à la fin du combat. */
  kind: 'win' | 'fight' | 'team';
  check: (heroes: Hero[], f?: FightStats) => boolean;
};

const ROLES: Role[] = ['Gardien', 'Soigneur', 'Attaquant', 'Fléau', 'Oracle'];
const ROLE_ART: Record<Role, string> = { Gardien: 'un Gardien', Soigneur: 'un Soigneur', Attaquant: 'un Attaquant', Fléau: 'un Fléau', Oracle: 'un Oracle' };
const plural = (p: PantheonId) => `${PANTHEONS[p].name.toLowerCase()}s`;

/** Panthéon mis en avant par un niveau : celui du chapitre (la Finale les fait tourner). */
function levelPantheon(level: number): PantheonId {
  const L = LEVELS[level];
  const p = CHAPTERS[L.chapter].pantheon;
  return p === 'all' ? PANTHEON_IDS[L.index % PANTHEON_IDS.length] : p;
}

function fightObjective(level: number): Objective {
  const L = LEVELS[level];
  const big = L.boss || L.elite;
  const pick = big ? 0 : (level * 7 + 3) % 4;
  if (pick === 0) return { label: 'Aucun héros K.O.', kind: 'fight', check: (_, f) => !!f && f.dead === 0 };
  if (pick === 1) return { label: 'Finir avec 70 % des PV', kind: 'fight', check: (_, f) => !!f && f.hpLeft >= 0.7 };
  if (pick === 2) {
    const s = 40 + Math.floor(L.index / 20) * 10;
    return { label: `Gagner en moins de ${s} s`, kind: 'fight', check: (_, f) => !!f && f.seconds <= s };
  }
  return { label: 'Gagner en mode Manuel', kind: 'fight', check: (_, f) => !!f && !f.auto };
}

function teamObjective(level: number): Objective {
  const L = LEVELS[level];
  const p = levelPantheon(level);
  const pick = L.boss ? 0 : (level * 5 + 1) % 4;
  if (pick === 0) {
    const n = L.boss ? 3 : 2;
    return { label: `Au moins ${n} héros ${plural(p)}`, kind: 'team', check: (h) => h.filter((x) => x.pantheon === p).length >= n };
  }
  if (pick === 1) {
    const r = ROLES[level % ROLES.length];
    return { label: `Avoir ${ROLE_ART[r]} dans l'équipe`, kind: 'team', check: (h) => h.some((x) => x.role === r) };
  }
  if (pick === 2) return { label: '3 héros au maximum', kind: 'team', check: (h) => h.length <= 3 };
  return { label: 'Aucun héros ★5', kind: 'team', check: (h) => h.every((x) => x.rarity < 5) };
}

/** Les 3 objectifs d'un niveau, dans l'ordre des étoiles. */
export function objectivesOf(level: number): Objective[] {
  return [
    { label: 'Remporter la victoire', kind: 'win', check: (_, f) => !!f && f.win },
    fightObjective(level),
    teamObjective(level),
  ];
}

/** Masque des objectifs réussis (bit 0 = étoile 1…), 0 en cas de défaite. */
export function objectivesMask(level: number, heroes: Hero[], f: FightStats) {
  if (!f.win) return 0;
  return objectivesOf(level).reduce((m, o, i) => (o.check(heroes, f) ? m | (1 << i) : m), 0);
}

export const countStars = (mask: number) => (mask & 1) + ((mask >> 1) & 1) + ((mask >> 2) & 1);
