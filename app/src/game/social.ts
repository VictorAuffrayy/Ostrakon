// Phratrie (guilde) et événements. Tout est simulé en local : les autres membres sont fictifs.
import { PassReward } from './data';
import { clone, fmt, GameState, grant, teamPower, today, track } from './logic';

// --- Phratrie ---

export type Guild = { id: string; name: string; motto: string; color: string; members: number; power: number };

export const GUILDS: Guild[] = [
  { id: 'argo', name: 'Les Argonautes', motto: 'Toujours plus loin que la dernière carte.', color: '#2f6fc0', members: 24, power: 380000 },
  { id: 'delphes', name: 'Gardiens de Delphes', motto: "L'Oracle ne dort jamais.", color: '#c9962f', members: 27, power: 510000 },
  { id: 'pleiades', name: 'Les Pléiades', motto: 'Sept étoiles, une seule lumière.', color: '#b07aff', members: 19, power: 260000 },
  { id: 'phalange', name: 'La Phalange de bronze', motto: 'Bouclier contre bouclier.', color: '#c0663a', members: 30, power: 640000 },
];

/** Membres fictifs affichés dans la phratrie. */
export const GUILD_MATES = [
  ['Nikandros', 'Chef'], ['Selene_7', 'Second'], ['Kallisto', 'Membre'], ['Thaleia', 'Membre'],
  ['Ragnhild', 'Membre'], ['Hatchepsout_x', 'Membre'], ['Lin Mei', 'Membre'], ['Kaito', 'Membre'], ['Brennos', 'Membre'],
] as const;

export const GUILD_LEVEL_XP = 1000;
export const guildLevel = (s: GameState) => Math.min(10, 1 + Math.floor((s.guildXp ?? 0) / GUILD_LEVEL_XP));
export const guildOf = (s: GameState) => GUILDS.find((g) => g.id === s.guild) ?? null;

export function joinGuild(state: GameState, id: string) {
  const g = GUILDS.find((x) => x.id === id);
  if (!g) return { state, message: 'Phratrie introuvable.' };
  const s = clone(state);
  s.guild = id;
  return { state: s, message: `Bienvenue chez ${g.name} !` };
}

export function leaveGuild(state: GameState) {
  const s = clone(state);
  s.guild = '';
  return { state: s, message: 'Vous avez quitté la phratrie.' };
}

/** Dons à l'autel de la phratrie : un par jour. */
export const DONATIONS = [
  { id: 'or', label: "Offrande d'or", cost: { gold: 20000, gems: 0 }, xp: 100, coins: 20 },
  { id: 'ambroisie', label: "Offrande d'ambroisie", cost: { gold: 0, gems: 100 }, xp: 300, coins: 60 },
] as const;

export function donate(state: GameState, i: number) {
  const d = DONATIONS[i];
  if (state.guildDonated === today(state)) return { state, message: 'Déjà fait aujourd’hui. Revenez demain.' };
  if (state.gold < d.cost.gold || state.gems < d.cost.gems) return { state, message: 'Pas assez de ressources pour ce don.' };
  const s = clone(state);
  s.gold -= d.cost.gold;
  s.gems -= d.cost.gems;
  s.guildXp += d.xp;
  s.guildCoins += d.coins;
  s.guildDonated = today(s);
  track(s, 'donate');
  return { state: s, message: `+${d.xp} prestige de phratrie · +${d.coins} jetons` };
}

/** Boss de phratrie : Typhon déchaîné, attaquable une fois par jour. Les autres membres frappent aussi (simulé). */
export const HYDRA_HP = 8_000_000;

export function hydraHit(state: GameState) {
  if (state.guildBossDay === today(state)) return { state, message: 'Typhon reprend des forces. Revenez demain.', damage: 0 };
  const s = clone(state);
  const damage = Math.round(teamPower(s) * (40 + Math.random() * 20));
  const others = Math.round(HYDRA_HP * (0.04 + Math.random() * 0.04));
  s.guildBossDamage = (s.guildBossDamage ?? 0) + damage + others;
  let bonus = '';
  if (s.guildBossDamage >= HYDRA_HP) {
    s.guildBossDamage = 0;
    s.gems += 300;
    bonus = ' · Typhon terrassé ! +300 ambroisie';
  }
  s.guildBossDay = today(s);
  track(s, 'boss');
  const coins = 30 + Math.floor(damage / 20000);
  s.guildCoins += coins;
  s.gold += Math.round(damage / 10);
  s.guildXp += 50;
  return { state: s, damage, message: `${fmt(damage)} dégâts · +${coins} jetons · +${fmt(Math.round(damage / 10))} or${bonus}` };
}

/** Boutique de la phratrie, payée en jetons. */
export const GUILD_SHOP: { label: string; price: number; reward: PassReward }[] = [
  { label: 'Ichor', price: 40, reward: { kind: 'ichor', amount: 6000 } },
  { label: "Éclats d'étoile", price: 60, reward: { kind: 'shards', amount: 50 } },
  { label: 'Or', price: 30, reward: { kind: 'gold', amount: 15000 } },
  { label: 'Athéna ×1', price: 400, reward: { kind: 'hero', id: 'athena', amount: 1 } },
  { label: 'Thor ×1', price: 400, reward: { kind: 'hero', id: 'thor', amount: 1 } },
  { label: 'Artémis ×1', price: 400, reward: { kind: 'hero', id: 'artemis', amount: 1 } },
];

export function buyGuildItem(state: GameState, i: number) {
  const item = GUILD_SHOP[i];
  if (state.guildCoins < item.price) return { state, message: `Il manque ${item.price - state.guildCoins} jetons.` };
  const s = clone(state);
  s.guildCoins -= item.price;
  return { state: s, message: grant(s, [item.reward]) };
}

// --- Événements ---

export type Milestone = { id: string; need: number; reward: PassReward };

/** Panathénées : 7 jours de connexion, une récompense par jour. */
export const LOGIN_REWARDS: PassReward[] = [
  { kind: 'gems', amount: 100 }, { kind: 'gold', amount: 8000 }, { kind: 'shards', amount: 30 },
  { kind: 'ichor', amount: 4000 }, { kind: 'gems', amount: 200 }, { kind: 'shards', amount: 50 },
  { kind: 'hero', id: 'athena', amount: 1 },
];

export const loginReady = (s: GameState) => (s.eventDays ?? 0) < LOGIN_REWARDS.length && s.eventLast !== today(s);

export function claimLogin(state: GameState) {
  if (!loginReady(state)) return { state, message: state.eventDays >= LOGIN_REWARDS.length ? 'Événement terminé.' : 'Revenez demain pour le jour suivant.' };
  const s = clone(state);
  const r = LOGIN_REWARDS[s.eventDays];
  s.eventDays += 1;
  s.eventLast = today(s);
  return { state: s, message: `Jour ${s.eventDays} : ${grant(s, [r])}` };
}

/** Épreuves d'Héraclès : paliers d'étapes d'histoire gagnées. */
export const LABORS: Milestone[] = [5, 10, 25, 50, 75, 100, 150, 200, 250, 300, 350, 400].map((need, i) => ({
  id: `labor-${need}`,
  need,
  reward: i === 11 ? { kind: 'hero', id: 'zeus', amount: 1 } : i % 3 === 2 ? { kind: 'gems', amount: 150 + i * 30 } : i % 3 === 1 ? { kind: 'shards', amount: 30 + i * 8 } : { kind: 'ichor', amount: 3000 + i * 1500 },
}));

/** Faveur de l'Oracle : paliers d'invocations. */
export const FAVORS: Milestone[] = [
  { id: 'favor-10', need: 10, reward: { kind: 'ichor', amount: 5000 } },
  { id: 'favor-30', need: 30, reward: { kind: 'shards', amount: 60 } },
  { id: 'favor-60', need: 60, reward: { kind: 'gems', amount: 320 } },
  { id: 'favor-100', need: 100, reward: { kind: 'hero', id: 'artemis', amount: 1 } },
];

export function claimMilestone(state: GameState, m: Milestone, have: number) {
  if (state.eventClaims?.[m.id]) return { state, message: 'Déjà récupéré.' };
  if (have < m.need) return { state, message: `Encore ${m.need - have} pour ce palier.` };
  const s = clone(state);
  s.eventClaims = { ...(s.eventClaims ?? {}), [m.id]: true };
  return { state: s, message: grant(s, [m.reward]) };
}

/** Nombre de récompenses d'événement prêtes (pour la pastille rouge du Temple). */
export function eventsReady(s: GameState) {
  const labors = LABORS.filter((m) => !s.eventClaims?.[m.id] && s.progress >= m.need).length;
  const favors = FAVORS.filter((m) => !s.eventClaims?.[m.id] && s.totalPulls >= m.need).length;
  return labors + favors + (loginReady(s) ? 1 : 0);
}

/** Jours restants avant la fin d'un événement (cycle fictif de 14 jours). */
export const daysLeft = (s: GameState, offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + s.dayOffset);
  return 14 - ((Math.floor(d.getTime() / 86400000) + offset) % 14);
};
