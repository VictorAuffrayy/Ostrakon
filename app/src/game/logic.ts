// Règles du jeu (tirages, puissance, combats, boutique), sans interface.
// Chaque action reçoit l'état, renvoie un nouvel état et un résultat à afficher.

import {
  BASE_RANK, ENERGY_MAX, FEATURED, FEATURED_4, HERO_BY_ID, Hero, LEVELS, MOON_PRICE, PACKS, PACK_BONUS,
  CHAPTERS, chapterStart, CONCORD_SIZE, LEVELS_VERSION, OLD_CHAPTER_LEVELS, CONCORD_UNLOCK, copiesFor, LEVEL_CAP, levelCost, MAX_RANK, PANTHEONS, RANK_UNLOCK, PantheonId, PASS_PRICE, PASS_STEP, PASS_TIERS, PassReward, passFree, passHeroic, RANKS, PITY_HARD, PITY_SOFT, PULL_COST, RATE_4, RATE_5, ROSTER, TRAIN_COST, Level, levelAt, Mode, MODES,
} from './data';
import { countStars } from './objectives';

export type GameState = {
  version: 1;
  gems: number;
  gold: number;
  pity5: number;
  pity4: number;
  guaranteed: boolean;
  owned: Record<string, number>; // nombre d'exemplaires obtenus
  history: [string, number][]; // [id du héros, numéro du tirage]
  totalPulls: number;
  pityAt5: number[];
  spent: number;
  bought: Record<number, boolean>;
  moonDays: number;
  moonUsed: number;
  lastDaily: string;
  dayOffset: number;
  favorite: string;
  teamLevel: number;
  energy: number;
  energyDay: string;
  progress: number; // index du prochain niveau d'histoire (mode Normal)
  mode: Mode; // mode d'histoire affiché sur l'Axis (Normal, Difficile, Extrême)
  modeProgress: number[]; // index du prochain niveau en Difficile puis en Extrême
  stars: Record<number, number>; // étoiles par niveau (0 à 3), clé starKey(mode, niveau)
  starMask: Record<number, number>; // objectifs d'étoiles déjà réussis par niveau (bit 0 = victoire…)
  pass: boolean;
  passFree: number;
  passHeroic: number;
  idleSince: number; // horodatage du dernier butin récolté (combats automatiques)
  squad: string[]; // équipe choisie pour les combats d'histoire (vide = les 4 plus forts)
  autoFight: boolean; // ultimes lancés automatiquement
  rank: Record<string, number>; // rang d'ascension (index dans RANKS), absent = rang de base
  shards: number; // éclats d'étoile, pour l'ascension et les percées de niveau
  level: Record<string, number>; // niveau propre de chaque héros (absent = 1)
  ichor: number; // ichor, pour monter les niveaux des héros
  levelsVersion: number; // découpage des chapitres de la sauvegarde (2 = 50 niveaux par chapitre)
  guild: string; // id de la phratrie rejointe ('' = aucune)
  guildXp: number;
  guildCoins: number; // jetons de phratrie
  guildDonated: string; // jour du dernier don
  guildBossDay: string; // jour du dernier assaut contre le boss de phratrie
  guildBossDamage: number; // dégâts cumulés de la phratrie sur le boss
  eventDays: number; // jours de connexion comptés pour l'événement des Panathénées
  eventLast: string; // dernier jour compté
  eventClaims: Record<string, boolean>; // paliers d'événements déjà récupérés
  quests: QuestLog; // compteurs des quêtes du jour et de la semaine
  settings: Settings;
  tutorialIntro: boolean; // message d'accueil du tutoriel lu
  tutorialDone: boolean; // tutoriel terminé ou passé
};

export type Settings = {
  music: boolean;
  sfx: boolean;
  haptics: boolean;
  reduceMotion: boolean; // moins d'animations permanentes (pulsations, flottements, lueurs)
};
export const DEFAULT_SETTINGS: Settings = { music: true, sfx: true, haptics: true, reduceMotion: false };

/** Actions comptées par les quêtes. */
export type QuestKey = 'win' | 'fight' | 'pull' | 'idle' | 'levelup' | 'ascend' | 'train' | 'offering' | 'donate' | 'boss';
export type QuestLog = {
  day: string; // jour des compteurs `d`
  week: string; // semaine des compteurs `w`
  d: Partial<Record<QuestKey, number>>;
  w: Partial<Record<QuestKey, number>>;
  claimed: Record<string, boolean>; // 'd:<id>' et 'w:<id>' remis à zéro avec leur période ; 'c:<id>' pour l'histoire
};

export const freshState = (): GameState => ({
  version: 1,
  gems: 3200,
  gold: 12450,
  pity5: 0,
  pity4: 0,
  guaranteed: false,
  owned: { hoplite: 1, archer: 1, druide: 1, pretresse: 1 },
  history: [],
  totalPulls: 0,
  pityAt5: [],
  spent: 0,
  bought: {},
  moonDays: 0,
  moonUsed: 0,
  lastDaily: '',
  dayOffset: 0,
  favorite: 'hoplite',
  teamLevel: 1,
  energy: ENERGY_MAX,
  energyDay: '',
  progress: 0,
  mode: 0,
  modeProgress: [0, 0],
  stars: {},
  starMask: {},
  pass: false,
  passFree: 0,
  passHeroic: 0,
  idleSince: 0,
  squad: [],
  autoFight: true,
  rank: {},
  shards: 60,
  level: {},
  ichor: 3000,
  levelsVersion: LEVELS_VERSION,
  guild: '',
  guildXp: 0,
  guildCoins: 0,
  guildDonated: '',
  guildBossDay: '',
  guildBossDamage: 0,
  eventDays: 0,
  eventLast: '',
  eventClaims: {},
  quests: { day: '', week: '', d: {}, w: {}, claimed: {} },
  settings: { ...DEFAULT_SETTINGS },
  tutorialIntro: false,
  tutorialDone: false,
});

/** Convertit un index de niveau de l'ancien découpage (5 puis 10 par chapitre) vers 50 par chapitre. */
function migrateLevelIndex(old: number) {
  let ci = 0;
  let rest = old;
  while (ci < OLD_CHAPTER_LEVELS.length && rest >= OLD_CHAPTER_LEVELS[ci]) { rest -= OLD_CHAPTER_LEVELS[ci]; ci++; }
  if (ci >= CHAPTERS.length) return LEVELS.length;
  return chapterStart(ci) + Math.floor((rest * CHAPTERS[ci].levels) / OLD_CHAPTER_LEVELS[ci]);
}

export const clone = (s: GameState): GameState => JSON.parse(JSON.stringify(s));

/** Lundi de la semaine en cours : les quêtes hebdomadaires repartent chaque lundi. */
export const thisWeek = (s: GameState) => {
  const d = new Date();
  d.setDate(d.getDate() + s.dayOffset - ((d.getDay() + 6) % 7));
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

/** Remet à zéro les quêtes du jour ou de la semaine si la période a changé (état déjà cloné). */
export function rollQuests(s: GameState) {
  const q = (s.quests = s.quests ?? { day: '', week: '', d: {}, w: {}, claimed: {} });
  const day = today(s);
  const week = thisWeek(s);
  const keep = (prefix: string) => Object.fromEntries(Object.entries(q.claimed).filter(([k]) => !k.startsWith(prefix)));
  if (q.day !== day) { q.day = day; q.d = {}; q.claimed = keep('d:'); }
  if (q.week !== week) { q.week = week; q.w = {}; q.claimed = keep('w:'); }
  return q;
}

/** Compte une action pour les quêtes (état déjà cloné). */
export function track(s: GameState, key: QuestKey, n = 1) {
  if (n <= 0) return;
  const q = rollQuests(s);
  q.d[key] = (q.d[key] ?? 0) + n;
  q.w[key] = (q.w[key] ?? 0) + n;
}

export const today = (s: GameState) => {
  const d = new Date();
  d.setDate(d.getDate() + s.dayOffset);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

/** Complète une sauvegarde ancienne et recharge l'énergie si le jour a changé. */
export function normalize(saved: Partial<GameState> | null): GameState {
  const s = { ...freshState(), ...(saved ?? {}) };
  if (!s.idleSince) s.idleSince = Date.now();
  // Ancienne sauvegarde (5 à 10 niveaux par chapitre) : on garde la même avancée dans chaque chapitre.
  if (saved && (saved.levelsVersion ?? 1) < LEVELS_VERSION) {
    s.progress = migrateLevelIndex(s.progress);
    const stars: Record<number, number> = {};
    Object.entries(s.stars ?? {}).forEach(([i, n]) => {
      const a = migrateLevelIndex(Number(i));
      const b = migrateLevelIndex(Number(i) + 1);
      for (let k = a; k < Math.min(b, s.progress); k++) stars[k] = n;
    });
    s.stars = stars;
    s.levelsVersion = LEVELS_VERSION;
  }
  // Ancienne sauvegarde (niveau d'équipe) : chaque héros reçoit un niveau équivalent, dans la limite de son rang.
  if (saved && !saved.level) {
    s.level = {};
    for (const id of Object.keys(s.owned)) {
      if (!s.owned[id] || !HERO_BY_ID[id]) continue;
      s.level[id] = Math.min(levelCap(s, id), 1 + Math.round((s.teamLevel - 1) * 2.5));
    }
  }
  if (!Array.isArray(s.modeProgress) || s.modeProgress.length < 2) s.modeProgress = [0, 0];
  s.settings = { ...DEFAULT_SETTINGS, ...(saved?.settings ?? {}) };
  // Sauvegarde d'avant le tutoriel : un joueur qui a déjà combattu n'en a plus besoin.
  if (saved && saved.tutorialDone === undefined) {
    s.tutorialDone = (saved.progress ?? 0) > 0;
    s.tutorialIntro = s.tutorialDone;
  }
  if (!modeOpen(s, s.mode)) s.mode = 0;
  if (s.energyDay !== today(s)) {
    s.energy = ENERGY_MAX;
    s.energyDay = today(s);
  }
  return s;
}

// --- Tutoriel ---

/** Étape du tutoriel, déduite de l'avancée : il suit le joueur au lieu de le bloquer. */
export type TutoStep = 'intro' | 'fight' | 'summon' | 'level' | 'end';
export function tutoStep(s: GameState): TutoStep | null {
  if (s.tutorialDone) return null;
  if (!s.tutorialIntro) return 'intro';
  if (s.progress < 1) return 'fight';
  if (s.totalPulls < 1) return 'summon';
  if (!Object.values(s.level ?? {}).some((l) => l > 1)) return 'level';
  return 'end';
}

// --- Ascension ---

export const heroRank = (s: GameState, id: string) => s.rank?.[id] ?? BASE_RANK[HERO_BY_ID[id].rarity];
/** Exemplaires en réserve (doublons pas encore utilisés pour l'ascension). */
export const spareCopies = (s: GameState, id: string) => Math.max(0, (s.owned[id] ?? 0) - 1);

/** Étape d'histoire à gagner pour débloquer un rang, en clair. */
export function unlockLabel(progress: number) {
  if (progress <= 0) return '';
  const L = LEVELS[progress - 1];
  return L.boss ? `Vaincre ${L.name} (fin du ${CHAPTERS[L.chapter].label})` : `Gagner l'étape ${L.name}`;
}
export const rankUnlocked = (s: GameState, rank: number) => s.progress >= RANK_UNLOCK[rank];

// --- Modes de l'histoire ---

/** Index du prochain niveau à gagner dans un mode. */
export const progressOf = (s: GameState, mode: Mode) => (mode ? s.modeProgress?.[mode - 1] ?? 0 : s.progress);
/** Difficile s'ouvre après la Finale, Extrême après la Finale en Difficile. */
export const modeOpen = (s: GameState, mode: Mode) => !mode || progressOf(s, (mode - 1) as Mode) >= LEVELS.length;
/** Clé des étoiles d'un niveau : le mode Normal garde les index d'origine. */
export const starKey = (mode: Mode, level: number) => mode * LEVELS.length + level;
/** Avancée qui règle le butin d'attente et l'entraînement : les modes Difficile et Extrême comptent pour un quart. */
export const idleProgress = (s: GameState) => s.progress + ((s.modeProgress?.[0] ?? 0) + (s.modeProgress?.[1] ?? 0)) / 4;

export function setMode(state: GameState, mode: Mode) {
  if (!modeOpen(state, mode) || state.mode === mode) return state;
  return { ...state, mode };
}

export type AscendCheck = {
  next: number | null; copies: number; gold: number; shards: number; ok: boolean; missing: string; locked: string;
};

/** Ce qu'il faut pour passer au rang suivant, et ce qui manque (exemplaires, ressources ou avancée dans l'histoire). */
export function ascendCheck(s: GameState, id: string): AscendCheck {
  const h = HERO_BY_ID[id];
  const r = heroRank(s, id);
  const cost = RANKS[r].cost;
  if (!s.owned[id] || !cost || r >= MAX_RANK[h.rarity]) {
    return { next: null, copies: 0, gold: 0, shards: 0, ok: false, locked: '', missing: r >= MAX_RANK[h.rarity] ? 'Rang maximal' : '' };
  }
  const next = r + 1;
  const copies = copiesFor(r - BASE_RANK[h.rarity], next === MAX_RANK[h.rarity]);
  const locked = rankUnlocked(s, next) ? '' : unlockLabel(RANK_UNLOCK[next]);
  const miss: string[] = [];
  if (spareCopies(s, id) < copies) miss.push(`${copies - spareCopies(s, id)} exemplaire(s)`);
  if (s.gold < cost.gold) miss.push(`${fmt(cost.gold - s.gold)} or`);
  if (s.shards < cost.shards) miss.push(`${cost.shards - s.shards} éclats`);
  return {
    next, copies, ...cost, locked,
    ok: !miss.length && !locked,
    missing: miss.length ? `Il manque ${miss.join(', ')}.` : '',
  };
}

export const canAscend = (s: GameState, id: string) => ascendCheck(s, id).ok;
/** Pastille de l'onglet Héros : au moins une ascension possible. */
export const heroesReady = (s: GameState) => ROSTER.some((h) => s.owned[h.id] && canAscend(s, h.id));
/** Pastille de l'Oracle : de quoi faire une invocation ×10. */
export const oracleReady = (s: GameState) => s.gems >= PULL_COST * 10;

export function ascend(state: GameState, id: string): { state: GameState; message: string; ok: boolean } {
  const c = ascendCheck(state, id);
  if (c.locked) return { state, message: `Rang verrouillé : ${c.locked}.`, ok: false };
  if (!c.ok || c.next == null) return { state, message: c.missing || 'Ascension impossible.', ok: false };
  const s = clone(state);
  s.owned[id] -= c.copies;
  s.gold -= c.gold;
  s.shards -= c.shards;
  s.rank = { ...(s.rank ?? {}), [id]: c.next };
  track(s, 'ascend');
  return { state: s, message: `${HERO_BY_ID[id].name} devient ${RANKS[c.next].name} !`, ok: true };
}

// --- Niveaux des héros ---

export const levelCap = (s: GameState, id: string) => LEVEL_CAP[heroRank(s, id)];
const ownLevel = (s: GameState, id: string) => s.level?.[id] ?? 1;
export const concordOpen = (s: GameState) => s.progress >= CONCORD_UNLOCK;

/** Les 5 héros au plus haut niveau propre : ils fixent le niveau du Cercle de Concorde. */
export function concordCircle(s: GameState) {
  const ids = ROSTER.filter((h) => s.owned[h.id]).map((h) => h.id).sort((a, b) => ownLevel(s, b) - ownLevel(s, a));
  const top = ids.slice(0, CONCORD_SIZE);
  const level = top.length >= CONCORD_SIZE ? ownLevel(s, top[CONCORD_SIZE - 1]) : 1;
  return { top, level };
}

/** Niveau effectif : le sien, ou celui du Cercle de Concorde s'il est plus haut, dans la limite du rang. */
export function heroLevel(s: GameState, id: string) {
  const own = ownLevel(s, id);
  const shared = concordOpen(s) ? concordCircle(s).level : 1;
  return Math.min(levelCap(s, id), Math.max(own, shared));
}
export const isSynced = (s: GameState, id: string) => concordOpen(s) && heroLevel(s, id) > ownLevel(s, id);

/** Puissance d'un héros : rang × niveau (+12 % par niveau). */
export const heroPower = (s: GameState, h: Hero) =>
  Math.round(RANKS[heroRank(s, h.id)].power * (1 + (heroLevel(s, h.id) - 1) * 0.12));

export type LevelCheck = { lvl: number; cap: number; gold: number; ichor: number; shards: number; ok: boolean; missing: string; capped: boolean };

export function levelCheck(s: GameState, id: string): LevelCheck {
  const lvl = heroLevel(s, id);
  const cap = levelCap(s, id);
  const c = levelCost(lvl);
  if (lvl >= cap) return { lvl, cap, ...c, ok: false, capped: true, missing: '' };
  const miss: string[] = [];
  if (s.gold < c.gold) miss.push(`${fmt(c.gold - s.gold)} or`);
  if (s.ichor < c.ichor) miss.push(`${fmt(c.ichor - s.ichor)} ichor`);
  if (s.shards < c.shards) miss.push(`${c.shards - s.shards} éclats`);
  return { lvl, cap, ...c, ok: !miss.length && !!s.owned[id], capped: false, missing: miss.length ? `Il manque ${miss.join(', ')}.` : '' };
}

/** Monte un héros de `times` niveaux au plus (s'arrête au plafond ou faute de ressources). */
export function levelUp(state: GameState, id: string, times = 1): { state: GameState; message: string; gained: number } {
  let s = state;
  let gained = 0;
  while (gained < times) {
    const c = levelCheck(s, id);
    if (!c.ok) break;
    if (s === state) s = clone(state);
    s.gold -= c.gold;
    s.ichor -= c.ichor;
    s.shards -= c.shards;
    s.level = { ...(s.level ?? {}), [id]: c.lvl + 1 };
    gained++;
  }
  if (!gained) {
    const c = levelCheck(state, id);
    return { state, gained, message: c.capped ? `Plafond du rang atteint (niveau ${c.cap}). Faites-le monter de rang.` : c.missing };
  }
  track(s as GameState, 'levelup', gained);
  return { state: s, gained, message: `${HERO_BY_ID[id].name} passe niveau ${heroLevel(s, id)}` };
}

/** Le héros de l'équipe à renforcer en premier : une ascension possible, sinon le plus bas niveau montable. */
export function upgradeTarget(s: GameState, squad: Hero[]): string | null {
  if (!squad.length) return null;
  const asc = squad.find((h) => canAscend(s, h.id));
  if (asc) return asc.id;
  const byLevel = [...squad].sort((a, b) => heroLevel(s, a.id) - heroLevel(s, b.id));
  return (byLevel.find((h) => levelCheck(s, h.id).ok) ?? byLevel[0]).id;
}

/** Équipe choisie par le joueur, sinon les 4 héros les plus puissants. */
export const team = (s: GameState): Hero[] => {
  const picked = (s.squad ?? []).filter((id) => s.owned[id]).map((id) => HERO_BY_ID[id]).filter(Boolean);
  if (picked.length) return picked.slice(0, 4);
  return ROSTER.filter((h) => s.owned[h.id]).sort((a, b) => heroPower(s, b) - heroPower(s, a)).slice(0, 4);
};

// --- Combos d'équipe ---

export type Combo = { id: string; name: string; desc: string; bonus: number; color: string };

/** Duos légendaires : deux héros précis dans la même équipe. */
const DUOS: [string, string, string, string][] = [
  ['zeus', 'athena', 'Égide de l\'Olympe', 'Zeus et sa fille stratège'],
  ['zeus', 'odin', 'Rois des cieux', 'Les deux pères des dieux réconciliés'],
  ['odin', 'thor', 'Sang d\'Asgard', 'Le père et le fils du tonnerre'],
  ['thor', 'zeus', 'Double tonnerre', 'Deux foudres valent mieux qu\'une'],
  ['ra', 'anubis', 'Barque solaire', 'Le soleil guidé à travers la nuit'],
  ['ra', 'amat', 'Deux soleils', 'Le jour ne finit plus'],
  ['artemis', 'athena', 'Vierges guerrières', 'La chasse et la stratégie'],
  ['arthur', 'morgane', 'Avalon', 'Le roi et la fée, enfin alliés'],
  ['wukong', 'moine', 'Voyage vers l\'Ouest', 'Le singe et son moine'],
  ['susanoo', 'amat', 'Frère et sœur', 'La tempête apaisée par la lumière'],
  ['freyja', 'valk', 'Champ des braves', 'Freyja accueille les valeureux'],
  ['hoplite', 'archer', 'Phalange', 'Bouclier devant, flèches derrière'],
];

/** Combos actifs pour une équipe : panthéons, rôles complémentaires, duos légendaires. */
export function combos(heroes: Hero[]): Combo[] {
  const out: Combo[] = [];
  const byP: Record<string, number> = {};
  heroes.forEach((h) => { byP[h.pantheon] = (byP[h.pantheon] ?? 0) + 1; });
  const best = Math.max(0, ...Object.values(byP));
  const bestP = Object.keys(byP).find((p) => byP[p] === best) as PantheonId | undefined;
  if (best >= 2 && bestP) {
    const bonus = best >= 4 ? 0.3 : best === 3 ? 0.18 : 0.08;
    const name = best >= 4 ? 'Panthéon uni' : best === 3 ? 'Fraternité divine' : 'Alliés de sang';
    out.push({ id: 'pan', name, desc: `${best} héros ${PANTHEONS[bestP].name.toLowerCase()}s · +${Math.round(bonus * 100)} %`, bonus, color: PANTHEONS[bestP].color });
  }
  const roles = new Set(heroes.map((h) => h.role));
  if (roles.has('Gardien') && roles.has('Soigneur')) out.push({ id: 'rempart', name: 'Rempart sacré', desc: 'Gardien + Soigneur · +10 %', bonus: 0.1, color: '#7ac8ff' });
  if (roles.has('Attaquant') && roles.has('Fléau')) out.push({ id: 'assaut', name: 'Assaut', desc: 'Attaquant + Fléau · +10 %', bonus: 0.1, color: '#ff8a4a' });
  if (roles.size >= 4) out.push({ id: 'harmonie', name: 'Harmonie', desc: '4 rôles différents · +12 %', bonus: 0.12, color: '#c9a0ff' });
  const ids = new Set(heroes.map((h) => h.id));
  DUOS.forEach(([a, b, name, desc]) => {
    if (ids.has(a) && ids.has(b)) out.push({ id: `duo-${a}-${b}`, name, desc: `${desc} · +15 %`, bonus: 0.15, color: '#e7b54a' });
  });
  return out;
}

export const comboBonus = (heroes: Hero[]) => combos(heroes).reduce((s, c) => s + c.bonus, 0);

/** Puissance d'une équipe : somme des héros (rang × niveau) × combos. */
export const squadPower = (s: GameState, heroes: Hero[]) =>
  Math.round(heroes.reduce((sum, h) => sum + heroPower(s, h), 0) * (1 + comboBonus(heroes)));
export const teamPower = (s: GameState) => squadPower(s, team(s));

export function setSquad(state: GameState, ids: string[], auto: boolean) {
  const s = clone(state);
  s.squad = ids.slice(0, 4);
  s.autoFight = auto;
  return s;
}
export const favoriteHero = (s: GameState) =>
  HERO_BY_ID[s.favorite && s.owned[s.favorite] ? s.favorite : team(s)[0].id];

// --- Invocation ---

export type PullResult = { hero: Hero; isNew: boolean };

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/** Taux de base par héros, tirés des mêmes règles que rollOne (hors faveur). */
export function heroRates(): { hero: Hero; rate: number }[] {
  const of = (r: number) => ROSTER.filter((h) => h.rarity === r);
  const r5 = of(5), r4 = of(4), r3 = of(3);
  const others5 = r5.filter((h) => h.id !== FEATURED);
  return [
    ...r5.map((h) => ({ hero: h, rate: h.id === FEATURED ? RATE_5 / 2 : RATE_5 / 2 / others5.length })),
    ...r4.map((h) => ({ hero: h, rate: RATE_4 * ((FEATURED_4.includes(h.id) ? 0.5 / FEATURED_4.length : 0) + 0.5 / r4.length) })),
    ...r3.map((h) => ({ hero: h, rate: (1 - RATE_5 - RATE_4) / r3.length })),
  ];
}

/** Part des ★4 qui sont un des ★4 mis en avant. */
export function featured4Share(): number {
  const n4 = ROSTER.filter((h) => h.rarity === 4).length;
  return 0.5 + 0.5 * FEATURED_4.length / n4;
}

function rollOne(s: GameState): PullResult {
  s.pity5++;
  s.pity4++;
  s.totalPulls++;
  let chance5 = RATE_5;
  if (s.pity5 >= PITY_SOFT) chance5 += (s.pity5 - (PITY_SOFT - 1)) * 0.06;
  if (s.pity5 >= PITY_HARD) chance5 = 1;
  const r = Math.random();
  let hero: Hero;
  if (r < chance5) {
    if (s.guaranteed || Math.random() < 0.5) {
      hero = HERO_BY_ID[FEATURED];
      s.guaranteed = false;
    } else {
      hero = pick(ROSTER.filter((h) => h.rarity === 5 && h.id !== FEATURED));
      s.guaranteed = true;
    }
    s.pityAt5.push(s.pity5);
    s.pity5 = 0;
    s.pity4 = 0;
  } else if (s.pity4 >= 10 || r < chance5 + RATE_4) {
    hero = Math.random() < 0.5 ? HERO_BY_ID[pick(FEATURED_4)] : pick(ROSTER.filter((h) => h.rarity === 4));
    s.pity4 = 0;
  } else {
    hero = pick(ROSTER.filter((h) => h.rarity === 3));
  }
  const isNew = !s.owned[hero.id];
  s.owned[hero.id] = (s.owned[hero.id] ?? 0) + 1;
  s.history.unshift([hero.id, s.totalPulls]);
  s.history.length = Math.min(s.history.length, 30);
  return { hero, isNew };
}

export function summon(state: GameState, count: number): { state: GameState; results: PullResult[] } | null {
  if (state.gems < PULL_COST * count) return null;
  const s = clone(state);
  s.gems -= PULL_COST * count;
  const results = Array.from({ length: count }, () => rollOne(s));
  track(s, 'pull', count);
  return { state: s, results };
}

// --- Histoire ---

export type FightResult = {
  level: number;
  win: boolean;
  stars: number; // étoiles gagnées pendant ce combat
  mask: number; // objectifs réussis pendant ce combat
  reward: number;
  gold: number;
  power: number;
  need: number;
};

/** Butin d'une victoire ; l'ambroisie (gems) n'est donnée qu'à la première victoire. */
export function levelRewards(L: Level, mode: Mode = 0) {
  const k = MODES[mode].loot;
  return {
    gold: Math.round((L.boss ? 3000 : L.elite ? 1200 : 300 + L.chapter * 60) * k),
    ichor: Math.round((L.boss ? 2000 : L.elite ? 800 : 200 + L.chapter * 40) * k),
    shards: Math.round((L.boss ? 30 : L.elite ? 12 : 3) * k),
    gems: Math.round((L.boss ? 200 : L.elite ? 50 : 10) * k),
  };
}

/** Applique l'issue d'un combat joué (gagné ou non, étoiles selon les PV restants). */
/** Objectifs déjà réussis sur un niveau (les anciennes sauvegardes n'ont que le nombre d'étoiles). */
export const starMaskOf = (s: GameState, level: number, mode: Mode = s.mode ?? 0) => {
  const key = starKey(mode, level);
  return s.starMask?.[key] ?? ((1 << (s.stars[key] ?? 0)) - 1);
};

/** `mask` : objectifs réussis pendant ce combat. Les étoiles se cumulent d'une tentative à l'autre. */
export function resolveFight(state: GameState, level: number, win: boolean, mask: number, power: number, mode: Mode = state.mode ?? 0): { state: GameState; result: FightResult } {
  const s = clone(state);
  const L = levelAt(mode, level);
  let reward = 0;
  let gold = 0;
  track(s, 'fight');
  if (win) {
    track(s, 'win');
    const r = levelRewards(L, mode);
    gold = r.gold;
    s.gold += gold;
    s.shards += r.shards;
    s.ichor += r.ichor;
    if (level >= progressOf(s, mode)) {
      if (mode) {
        const mp = [...(s.modeProgress ?? [0, 0])];
        mp[mode - 1] = level + 1;
        s.modeProgress = mp;
      } else s.progress = level + 1;
      reward = r.gems;
      s.gems += reward;
    }
    const key = starKey(mode, level);
    const all = starMaskOf(state, level, mode) | mask;
    s.starMask = { ...(s.starMask ?? {}), [key]: all };
    s.stars[key] = countStars(all);
  }
  return { state: s, result: { level, win, stars: win ? countStars(mask) : 0, mask: win ? mask : 0, reward, gold, power, need: L.need } };
}

/** Entraînement : de l'énergie contre de l'ichor (pour les niveaux des héros). */
export const trainGain = (s: GameState) => 400 + idleProgress(s) * 6;
export function train(state: GameState): { state: GameState; message: string } {
  if (state.energy < TRAIN_COST) return { state, message: "Plus assez d'énergie. Revenez demain." };
  const s = clone(state);
  s.energy -= TRAIN_COST;
  s.ichor += trainGain(state);
  track(s, 'train');
  return { state: s, message: `Entraînement : +${fmt(trainGain(state))} ichor` };
}

// --- Combats automatiques (butin d'attente) ---

/** Le butin s'accumule au plus pendant 12 h, puis il faut le récolter. */
export const IDLE_CAP_MIN = 12 * 60;

/**
 * Gains par minute, selon l'avancée dans l'histoire (modes Difficile et Extrême compris).
 * L'or et l'ichor grimpent plus vite en fin d'histoire, quand les niveaux des héros coûtent cher ;
 * l'ambroisie et les éclats restent modestes (environ 75 ambroisie et 30 éclats par jour au début).
 */
export const idleRates = (s: GameState) => {
  const p = idleProgress(s);
  return {
    gold: 10 + p * 0.2 + p * p * 0.0008,
    gems: 0.05 + p * 0.0001,
    shards: 0.02 + p * 0.0001,
    ichor: 6 + p * 0.14 + p * p * 0.0005,
  };
};

export function idleLoot(s: GameState, now = Date.now()) {
  const minutes = Math.min(IDLE_CAP_MIN, Math.max(0, (now - s.idleSince) / 60000));
  const r = idleRates(s);
  return { minutes, gold: Math.floor(minutes * r.gold), gems: Math.floor(minutes * r.gems), shards: Math.floor(minutes * r.shards), ichor: Math.floor(minutes * r.ichor), full: minutes >= IDLE_CAP_MIN };
}

export function claimIdle(state: GameState, now = Date.now()) {
  const loot = idleLoot(state, now);
  if (loot.gold < 1) return { state, message: 'Le butin se remplit… revenez dans un instant.' };
  const s = clone(state);
  s.gold += loot.gold;
  s.gems += loot.gems;
  s.shards += loot.shards;
  s.ichor += loot.ichor;
  s.idleSince = now;
  track(s, 'idle');
  return { state: s, message: `Butin : +${fmt(loot.gold)} or · +${fmt(loot.ichor)} ichor${loot.gems ? ` · +${loot.gems} ambroisie` : ''}${loot.shards ? ` · +${loot.shards} éclats` : ''}` };
}

// --- Boutique (simulée) ---

export function buyPack(state: GameState, i: number): { state: GameState; message: string } {
  const s = clone(state);
  const [price, gems] = PACKS[i];
  const first = !s.bought[i];
  const add = gems + (first ? gems : PACK_BONUS[i]);
  s.gems += add;
  s.bought[i] = true;
  s.spent += price;
  return { state: s, message: `+${fmt(add)} ambroisie${first ? ' (première offrande ×2)' : ''}` };
}

/** Équivalent indicatif en euros d'une quantité d'ambroisie, au tarif du pack de 14,99 € (bonus compris). */
export const REF_PACK = 2;
export function gemsToEur(gems: number): number {
  const [price, g] = PACKS[REF_PACK];
  return Math.round((gems * price) / (g + PACK_BONUS[REF_PACK]) * 100) / 100;
}

/** Plus petit pack qui couvre `missing` ambroisie (le dernier si aucun ne suffit). */
export function packFor(state: GameState, missing: number): number {
  const i = PACKS.findIndex(([, g], k) => g + (state.bought[k] ? PACK_BONUS[k] : g) >= missing);
  return i < 0 ? PACKS.length - 1 : i;
}

export function buyMoon(state: GameState) {
  const s = clone(state);
  s.moonDays += 30;
  s.gems += 300;
  s.spent += MOON_PRICE;
  return { state: s, message: 'Offrande lunaire active : +300 maintenant, +90 par jour au Temple' };
}

export const passLevel = (s: GameState) => Math.min(PASS_TIERS, Math.floor(s.progress / PASS_STEP));

/** Récompenses du palier `from` (inclus) au palier `to` (exclu), regroupées par type. */
function passRewards(from: number, to: number, heroic: boolean) {
  const out: PassReward[] = [];
  for (let t = from; t < to; t++) out.push(heroic ? passHeroic(t) : passFree(t));
  return out;
}

/** Nombre de récompenses prêtes à récupérer, toutes pistes confondues. */
export const passClaimable = (s: GameState) =>
  Math.max(0, passLevel(s) - s.passFree) + (s.pass ? Math.max(0, passLevel(s) - s.passHeroic) : 0);

export function claimPass(state: GameState) {
  if (!passClaimable(state)) return { state, message: 'Rien à récupérer : gagnez des combats.' };
  const s = clone(state);
  const pl = passLevel(s);
  const got = [...passRewards(s.passFree, pl, false), ...(s.pass ? passRewards(s.passHeroic, pl, true) : [])];
  s.passFree = pl;
  if (s.pass) s.passHeroic = pl;
  return { state: s, message: grant(s, got) };
}

/** Ajoute des récompenses à l'état (déjà cloné) et renvoie le message à afficher. */
export function grant(s: GameState, rewards: PassReward[]) {
  const sum = { gems: 0, gold: 0, shards: 0, ichor: 0 };
  const heroes: string[] = [];
  for (const r of rewards) {
    if (r.kind === 'hero') {
      s.owned[r.id] = (s.owned[r.id] ?? 0) + r.amount;
      heroes.push(HERO_BY_ID[r.id].name);
    } else sum[r.kind] += r.amount;
  }
  s.gems += sum.gems;
  s.gold += sum.gold;
  s.shards += sum.shards;
  s.ichor += sum.ichor;
  return [
    sum.gems && `+${fmt(sum.gems)} ambroisie`,
    sum.gold && `+${fmt(sum.gold)} or`,
    sum.shards && `+${fmt(sum.shards)} éclats`,
    sum.ichor && `+${fmt(sum.ichor)} ichor`,
    ...heroes.map((n) => `${n} ×1`),
  ].filter(Boolean).join(' · ');
}

export function buyPass(state: GameState) {
  const s = clone(state);
  s.pass = true;
  s.spent += PASS_PRICE;
  return { state: s, message: 'Piste héroïque débloquée' };
}

export const dailyGift = (s: GameState) => 60 + (s.moonDays > 0 ? 90 : 0);

export function claimDaily(state: GameState) {
  if (state.lastDaily === today(state)) return { state, message: 'Offrande déjà reçue aujourd’hui.' };
  const s = clone(state);
  const gain = dailyGift(s);
  s.gems += gain;
  if (s.moonDays > 0) {
    s.moonDays--;
    s.moonUsed++;
  }
  s.lastDaily = today(s);
  track(s, 'offering');
  s.shards += 15;
  return { state: s, message: `+${gain} ambroisie · +15 éclats d'étoile` };
}

// --- Outils de test ---

export function nextDay(state: GameState) {
  const s = clone(state);
  s.dayOffset++;
  s.energy = ENERGY_MAX;
  s.energyDay = today(s);
  return s;
}

// --- Formats ---

export const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR').replace(/ | /g, ' ');
export const eur = (n: number) => `${n.toFixed(2).replace('.', ',')} €`;
