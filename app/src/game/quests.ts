// Quêtes : du jour (remises à zéro chaque jour), de la semaine (chaque lundi) et d'histoire (une seule fois).
// Les compteurs viennent de `track()` dans logic.ts ; les quêtes d'histoire lisent directement la sauvegarde.
import { Overlay } from '../screens/nav';
import { Tab } from '../ui/TabBar';
import { CHAPTERS, chapterStart, LEVELS, PassReward, RANKS } from './data';
import { clone, GameState, grant, heroLevel, QuestKey, rollQuests } from './logic';

export type QuestTab = 'jour' | 'hebdo' | 'histoire';
export type Quest = {
  id: string;
  label: string;
  need: number;
  have: (s: GameState) => number;
  reward: PassReward;
  /** Où aller pour la faire avancer (bouton « Aller »). */
  go?: { tab: Tab } | { overlay: Overlay };
};

const day = (k: QuestKey) => (s: GameState) => (s.quests?.day === rollDay(s) ? s.quests.d[k] ?? 0 : 0);
const week = (k: QuestKey) => (s: GameState) => (s.quests?.week === rollWeek(s) ? s.quests.w[k] ?? 0 : 0);
// Jour et semaine courants, sans modifier l'état (rollQuests travaille sur une copie).
const rollDay = (s: GameState) => rollQuests(clone(s)).day;
const rollWeek = (s: GameState) => rollQuests(clone(s)).week;

const HISTOIRE = { tab: 'histoire' as Tab };
const ORACLE = { tab: 'oracle' as Tab };
const HEROS = { tab: 'heros' as Tab };
const TEMPLE = { tab: 'temple' as Tab };
const GUILD = { overlay: { kind: 'guild' } as Overlay };

export const DAILY: Quest[] = [
  { id: 'idle', label: 'Récolter le butin de combat 2 fois', need: 2, have: day('idle'), reward: { kind: 'gems', amount: 40 }, go: TEMPLE },
  { id: 'win', label: "Gagner 3 combats d'histoire", need: 3, have: day('win'), reward: { kind: 'gold', amount: 6000 }, go: HISTOIRE },
  { id: 'pull', label: 'Invoquer 1 héros', need: 1, have: day('pull'), reward: { kind: 'shards', amount: 10 }, go: ORACLE },
  { id: 'levelup', label: 'Monter des héros de 5 niveaux', need: 5, have: day('levelup'), reward: { kind: 'ichor', amount: 3000 }, go: HEROS },
  { id: 'offering', label: "Recevoir l'offrande du jour", need: 1, have: day('offering'), reward: { kind: 'gems', amount: 30 }, go: TEMPLE },
  { id: 'train', label: "S'entraîner 1 fois", need: 1, have: day('train'), reward: { kind: 'gold', amount: 3000 }, go: TEMPLE },
];
/** Coffre du jour : toutes les quêtes du jour faites. */
export const DAILY_CHEST: PassReward = { kind: 'gems', amount: 100 };

export const WEEKLY: Quest[] = [
  { id: 'win', label: "Gagner 20 combats d'histoire", need: 20, have: week('win'), reward: { kind: 'gems', amount: 150 }, go: HISTOIRE },
  { id: 'pull', label: 'Invoquer 10 héros', need: 10, have: week('pull'), reward: { kind: 'shards', amount: 60 }, go: ORACLE },
  { id: 'levelup', label: 'Monter des héros de 40 niveaux', need: 40, have: week('levelup'), reward: { kind: 'ichor', amount: 20000 }, go: HEROS },
  { id: 'ascend', label: 'Faire monter un héros de rang', need: 1, have: week('ascend'), reward: { kind: 'shards', amount: 40 }, go: HEROS },
  { id: 'idle', label: 'Récolter le butin de combat 10 fois', need: 10, have: week('idle'), reward: { kind: 'gold', amount: 40000 }, go: TEMPLE },
  { id: 'boss', label: 'Attaquer 3 fois le boss de phratrie', need: 3, have: week('boss'), reward: { kind: 'gems', amount: 120 }, go: GUILD },
];

const owned = (s: GameState) => Object.values(s.owned).filter((n) => n > 0).length;
const bestLevel = (s: GameState) => Math.max(1, ...Object.keys(s.owned).filter((id) => s.owned[id] > 0).map((id) => heroLevel(s, id)));
const bestRank = (s: GameState) => Math.max(0, ...Object.keys(s.owned).filter((id) => s.owned[id] > 0).map((id) => s.rank?.[id] ?? 0));
const allStars = (s: GameState) => Object.values(s.stars).reduce((a, b) => a + b, 0);

/** Quêtes d'histoire : des objectifs de progression, à faire une seule fois. */
export const STORY: Quest[] = [
  ...CHAPTERS.slice(0, 4).flatMap((c, ci) => [10, 25, 50].map((k) => ({
    id: `stage-${ci}-${k}`,
    label: k === 50 ? `Vaincre ${c.boss} (${c.label})` : `Terminer l'étape ${LEVELS[chapterStart(ci) + k - 1].name} (${c.label})`,
    need: 1,
    have: (s: GameState) => (s.progress >= chapterStart(ci) + k ? 1 : 0),
    reward: (k === 50 ? { kind: 'gems', amount: 200 } : k === 25 ? { kind: 'shards', amount: 30 } : { kind: 'gold', amount: 8000 }) as PassReward,
    go: HISTOIRE,
  }))),
  { id: 'heroes-5', label: 'Obtenir 5 héros', need: 5, have: owned, reward: { kind: 'gems', amount: 100 }, go: ORACLE },
  { id: 'heroes-15', label: 'Obtenir 15 héros', need: 15, have: owned, reward: { kind: 'gems', amount: 300 }, go: ORACLE },
  { id: 'level-20', label: 'Avoir un héros niveau 20', need: 20, have: bestLevel, reward: { kind: 'ichor', amount: 8000 }, go: HEROS },
  { id: 'level-60', label: 'Avoir un héros niveau 60', need: 60, have: bestLevel, reward: { kind: 'shards', amount: 80 }, go: HEROS },
  { id: 'rank-2', label: `Avoir un héros au rang ${RANKS[2].name}`, need: 2, have: bestRank, reward: { kind: 'gems', amount: 150 }, go: HEROS },
  { id: 'stars-60', label: 'Obtenir 60 étoiles', need: 60, have: allStars, reward: { kind: 'gems', amount: 150 }, go: HISTOIRE },
  { id: 'stars-150', label: 'Obtenir 150 étoiles', need: 150, have: allStars, reward: { kind: 'gems', amount: 300 }, go: HISTOIRE },
  { id: 'guild', label: 'Rejoindre une phratrie', need: 1, have: (s) => (s.guild ? 1 : 0), reward: { kind: 'gems', amount: 50 }, go: GUILD },
];

const prefix = (t: QuestTab) => (t === 'jour' ? 'd' : t === 'hebdo' ? 'w' : 'c');
export const questsOf = (t: QuestTab) => (t === 'jour' ? DAILY : t === 'hebdo' ? WEEKLY : STORY);

export function questClaimed(s: GameState, t: QuestTab, id: string) {
  if (t !== 'histoire' && (t === 'jour' ? s.quests?.day !== rollDay(s) : s.quests?.week !== rollWeek(s))) return false;
  return !!s.quests?.claimed[`${prefix(t)}:${id}`];
}

export const questReady = (s: GameState, t: QuestTab, q: Quest) => !questClaimed(s, t, q.id) && q.have(s) >= q.need;

export function claimQuest(state: GameState, t: QuestTab, q: Quest) {
  if (!questReady(state, t, q)) return { state, message: 'Quête pas encore terminée.' };
  const s = clone(state);
  const log = rollQuests(s);
  log.claimed[`${prefix(t)}:${q.id}`] = true;
  return { state: s, message: grant(s, [q.reward]) };
}

/** Le coffre du jour s'ouvre quand toutes les quêtes du jour sont récupérées. */
export const chestReady = (s: GameState) => DAILY.every((q) => questClaimed(s, 'jour', q.id)) && !questClaimed(s, 'jour', 'chest');
export function claimChest(state: GameState) {
  if (!chestReady(state)) return { state, message: 'Récupérez toutes les quêtes du jour pour ouvrir le coffre.' };
  const s = clone(state);
  rollQuests(s).claimed['d:chest'] = true;
  return { state: s, message: `Coffre du jour : ${grant(s, [DAILY_CHEST])}` };
}

export const questsReady = (s: GameState, t?: QuestTab) =>
  (t ? [t] : (['jour', 'hebdo', 'histoire'] as QuestTab[])).reduce((n, k) => n + questsOf(k).filter((q) => questReady(s, k, q)).length, 0) +
  (!t || t === 'jour' ? Number(chestReady(s)) : 0);
