// Règles du jeu (tirages, puissance, combats, boutique), sans interface.
// Chaque action reçoit l'état, renvoie un nouvel état et un résultat à afficher.

import {
  BASE_RANK, ENERGY_MAX, FEATURED, FEATURED_4, HERO_BY_ID, Hero, LEVELS, MOON_PRICE, PACKS, PACK_BONUS,
  MAX_RANK, PANTHEONS, PantheonId, PASS_PRICE, RANKS, PITY_HARD, PITY_SOFT, PULL_COST, ROSTER, TEAM_LEVEL_MAX, TRAIN_COST,
} from './data';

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
  progress: number; // index du prochain niveau d'histoire
  stars: Record<number, number>;
  pass: boolean;
  passFree: number;
  passHeroic: number;
  idleSince: number; // horodatage du dernier butin récolté (combats automatiques)
  squad: string[]; // équipe choisie pour les combats d'histoire (vide = les 4 plus forts)
  autoFight: boolean; // ultimes lancés automatiquement
  rank: Record<string, number>; // rang d'ascension (index dans RANKS), absent = rang de base
  shards: number; // éclats d'étoile, pour l'ascension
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
  stars: {},
  pass: false,
  passFree: 0,
  passHeroic: 0,
  idleSince: 0,
  squad: [],
  autoFight: true,
  rank: {},
  shards: 60,
});

const clone = (s: GameState): GameState => JSON.parse(JSON.stringify(s));

export const today = (s: GameState) => {
  const d = new Date();
  d.setDate(d.getDate() + s.dayOffset);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

/** Complète une sauvegarde ancienne et recharge l'énergie si le jour a changé. */
export function normalize(saved: Partial<GameState> | null): GameState {
  const s = { ...freshState(), ...(saved ?? {}) };
  if (!s.idleSince) s.idleSince = Date.now();
  if (s.energyDay !== today(s)) {
    s.energy = ENERGY_MAX;
    s.energyDay = today(s);
  }
  return s;
}

// --- Puissance ---

// --- Ascension ---

export const heroRank = (s: GameState, id: string) => s.rank?.[id] ?? BASE_RANK[HERO_BY_ID[id].rarity];
/** Exemplaires en réserve (doublons pas encore utilisés pour l'ascension). */
export const spareCopies = (s: GameState, id: string) => Math.max(0, (s.owned[id] ?? 0) - 1);
export const heroPower = (s: GameState, h: Hero) => RANKS[heroRank(s, h.id)].power;

export type AscendCheck = { next: number | null; copies: number; gold: number; shards: number; ok: boolean; missing: string };

/** Ce qu'il faut pour passer au rang suivant, et ce qui manque. */
export function ascendCheck(s: GameState, id: string): AscendCheck {
  const h = HERO_BY_ID[id];
  const r = heroRank(s, id);
  const cost = RANKS[r].cost;
  if (!s.owned[id] || !cost || r >= MAX_RANK[h.rarity]) {
    return { next: null, copies: 0, gold: 0, shards: 0, ok: false, missing: r >= MAX_RANK[h.rarity] ? 'Rang maximal' : '' };
  }
  const miss: string[] = [];
  if (spareCopies(s, id) < cost.copies) miss.push(`${cost.copies - spareCopies(s, id)} exemplaire(s)`);
  if (s.gold < cost.gold) miss.push(`${fmt(cost.gold - s.gold)} or`);
  if (s.shards < cost.shards) miss.push(`${cost.shards - s.shards} éclats`);
  return { next: r + 1, ...cost, ok: !miss.length, missing: miss.length ? `Il manque ${miss.join(', ')}.` : '' };
}

export const canAscend = (s: GameState, id: string) => ascendCheck(s, id).ok;

export function ascend(state: GameState, id: string): { state: GameState; message: string; ok: boolean } {
  const c = ascendCheck(state, id);
  if (!c.ok || c.next == null) return { state, message: c.missing || 'Ascension impossible.', ok: false };
  const s = clone(state);
  s.owned[id] -= c.copies;
  s.gold -= c.gold;
  s.shards -= c.shards;
  s.rank = { ...(s.rank ?? {}), [id]: c.next };
  return { state: s, message: `${HERO_BY_ID[id].name} devient ${RANKS[c.next].name} !`, ok: true };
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

/** Puissance d'une équipe : héros × niveau d'équipe × combos. */
export const squadPower = (s: GameState, heroes: Hero[]) =>
  Math.round(heroes.reduce((sum, h) => sum + heroPower(s, h), 0) * (1 + (s.teamLevel - 1) * 0.3) * (1 + comboBonus(heroes)));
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

function rollOne(s: GameState): PullResult {
  s.pity5++;
  s.pity4++;
  s.totalPulls++;
  let chance5 = 0.006;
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
  } else if (s.pity4 >= 10 || r < chance5 + 0.051) {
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
  return { state: s, results };
}

// --- Histoire ---

export type FightResult = {
  level: number;
  win: boolean;
  stars: number;
  reward: number;
  gold: number;
  power: number;
  need: number;
};

/** Applique l'issue d'un combat joué (gagné ou non, étoiles selon les PV restants). */
export function resolveFight(state: GameState, level: number, win: boolean, stars: number, power: number): { state: GameState; result: FightResult } {
  const s = clone(state);
  const L = LEVELS[level];
  let reward = 0;
  let gold = 0;
  if (win) {
    gold = L.boss ? 2000 : 400;
    s.gold += gold;
    s.shards += L.boss ? 30 : 6;
    if (level >= s.progress) {
      s.progress = level + 1;
      reward = L.boss ? 200 : 30;
      s.gems += reward;
    }
    s.stars[level] = Math.max(s.stars[level] ?? 0, stars);
  }
  return { state: s, result: { level, win, stars: win ? stars : 0, reward, gold, power, need: L.need } };
}

export function train(state: GameState): { state: GameState; message: string } {
  if (state.energy < TRAIN_COST) return { state, message: "Plus assez d'énergie. Revenez demain." };
  if (state.teamLevel >= TEAM_LEVEL_MAX) return { state, message: "Niveau d'équipe maximal atteint." };
  const s = clone(state);
  s.energy -= TRAIN_COST;
  s.teamLevel++;
  return { state: s, message: `Niveau d'équipe ${s.teamLevel} · puissance ${fmt(teamPower(s))}` };
}

// --- Combats automatiques (butin d'attente) ---

/** Le butin s'accumule au plus pendant 12 h, puis il faut le récolter. */
export const IDLE_CAP_MIN = 12 * 60;

/** Gains par minute, selon l'avancée dans l'histoire. */
export const idleRates = (s: GameState) => ({
  gold: 20 + s.progress * 6,
  gems: 0.1 + s.progress * 0.01, // environ 6 ambroisie par heure au début
  shards: 0.08 + s.progress * 0.004, // environ 5 éclats d'étoile par heure au début
});

export function idleLoot(s: GameState, now = Date.now()) {
  const minutes = Math.min(IDLE_CAP_MIN, Math.max(0, (now - s.idleSince) / 60000));
  const r = idleRates(s);
  return { minutes, gold: Math.floor(minutes * r.gold), gems: Math.floor(minutes * r.gems), shards: Math.floor(minutes * r.shards), full: minutes >= IDLE_CAP_MIN };
}

export function claimIdle(state: GameState, now = Date.now()) {
  const loot = idleLoot(state, now);
  if (loot.gold < 1) return { state, message: 'Le butin se remplit… revenez dans un instant.' };
  const s = clone(state);
  s.gold += loot.gold;
  s.gems += loot.gems;
  s.shards += loot.shards;
  s.idleSince = now;
  return { state: s, message: `Butin : +${fmt(loot.gold)} or${loot.gems ? ` · +${loot.gems} ambroisie` : ''}${loot.shards ? ` · +${loot.shards} éclats` : ''}` };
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

export function buyMoon(state: GameState) {
  const s = clone(state);
  s.moonDays += 30;
  s.gems += 300;
  s.spent += MOON_PRICE;
  return { state: s, message: 'Offrande lunaire active : +300 maintenant, +90 par jour au Temple' };
}

export const passLevel = (s: GameState) => Math.min(10, Math.floor(s.progress / 2));
export const passClaimable = (s: GameState) =>
  (passLevel(s) - s.passFree) * 60 + (s.pass ? (passLevel(s) - s.passHeroic) * 120 : 0);

export function claimPass(state: GameState) {
  const gain = passClaimable(state);
  if (!gain) return { state, message: 'Rien à récupérer : gagnez des combats.' };
  const s = clone(state);
  s.gems += gain;
  s.passFree = passLevel(s);
  if (s.pass) s.passHeroic = passLevel(s);
  return { state: s, message: `+${fmt(gain)} ambroisie` };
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
