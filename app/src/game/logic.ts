// Règles du jeu (tirages, puissance, combats, boutique), sans interface.
// Chaque action reçoit l'état, renvoie un nouvel état et un résultat à afficher.

import {
  BASE_POWER, ENERGY_MAX, FEATURED, FEATURED_4, HERO_BY_ID, Hero, LEVELS, MOON_PRICE, PACKS, PACK_BONUS,
  PASS_PRICE, PITY_HARD, PITY_SOFT, PULL_COST, ROSTER, TEAM_LEVEL_MAX, TRAIN_COST,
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
  if (s.energyDay !== today(s)) {
    s.energy = ENERGY_MAX;
    s.energyDay = today(s);
  }
  return s;
}

// --- Puissance ---

export const awakening = (s: GameState, id: string) => Math.min((s.owned[id] ?? 1) - 1, 6);
export const heroPower = (s: GameState, h: Hero) => BASE_POWER[h.rarity] * (1 + 0.15 * awakening(s, h.id));
export const team = (s: GameState) =>
  ROSTER.filter((h) => s.owned[h.id]).sort((a, b) => heroPower(s, b) - heroPower(s, a)).slice(0, 4);
export const teamPower = (s: GameState) =>
  Math.round(team(s).reduce((sum, h) => sum + heroPower(s, h), 0) * (1 + (s.teamLevel - 1) * 0.3));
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

export function fight(state: GameState, level: number): { state: GameState; result: FightResult } {
  const s = clone(state);
  const L = LEVELS[level];
  const power = teamPower(s);
  const ratio = power / L.need;
  const chance = ratio >= 1 ? 1 : Math.max(0, (ratio - 0.85) / 0.15);
  const win = Math.random() < chance;
  const stars = win ? (ratio >= 1.25 ? 3 : ratio >= 1.08 ? 2 : 1) : 0;
  let reward = 0;
  let gold = 0;
  if (win) {
    gold = L.boss ? 2000 : 500;
    s.gold += gold;
    if (level >= s.progress) {
      s.progress = level + 1;
      reward = L.boss ? 200 : 50;
      s.gems += reward;
    }
    s.stars[level] = Math.max(s.stars[level] ?? 0, stars);
  }
  return { state: s, result: { level, win, stars, reward, gold, power, need: L.need } };
}

export function train(state: GameState): { state: GameState; message: string } {
  if (state.energy < TRAIN_COST) return { state, message: "Plus assez d'énergie. Revenez demain." };
  if (state.teamLevel >= TEAM_LEVEL_MAX) return { state, message: "Niveau d'équipe maximal atteint." };
  const s = clone(state);
  s.energy -= TRAIN_COST;
  s.teamLevel++;
  return { state: s, message: `Niveau d'équipe ${s.teamLevel} · puissance ${fmt(teamPower(s))}` };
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
  return { state: s, message: `+${gain} ambroisie` };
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
