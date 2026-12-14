// Données du jeu, reprises du prototype web (prototype/index.html).

export type PantheonId = 'gr' | 'no' | 'eg' | 'ch' | 'jp' | 'ce';
export type Rarity = 3 | 4 | 5;
export type Role = 'Attaquant' | 'Fléau' | 'Gardien' | 'Soigneur' | 'Oracle';
export type Emblem =
  | 'bolt' | 'sun' | 'spear' | 'staff' | 'sword' | 'shield'
  | 'bow' | 'hammer' | 'flower' | 'ankh' | 'moon' | 'wave';

export type Pantheon = { name: string; region: string; color: string; medal: string };

export const PANTHEONS: Record<PantheonId, Pantheon> = {
  gr: { name: 'Grec', region: 'Grèce', color: '#2f6fc0', medal: '#b9773c' },
  no: { name: 'Nordique', region: 'Scandinavie', color: '#6f9fba', medal: '#7d8b99' },
  eg: { name: 'Égyptien', region: 'Égypte', color: '#c9962f', medal: '#c99a3a' },
  ch: { name: 'Chinois', region: 'Chine', color: '#b52a22', medal: '#b8402f' },
  jp: { name: 'Japonais', region: 'Japon', color: '#d77d98', medal: '#c9b9a0' },
  ce: { name: 'Celte', region: 'Celtes', color: '#5e7a4e', medal: '#4f8a55' },
};
export const PANTHEON_IDS = Object.keys(PANTHEONS) as PantheonId[];

export type Hero = {
  id: string;
  name: string;
  rarity: Rarity;
  pantheon: PantheonId;
  emblem: Emblem;
  role: Role;
  epithet: string;
  line: string;
};

const ROLE_LINE: Record<Role, string> = {
  Gardien: 'Derrière mon bouclier, tu ne crains rien.',
  Attaquant: "Montre-moi l'ennemi.",
  Fléau: "Qu'ils viennent tous à la fois.",
  Soigneur: "Personne ne tombe aujourd'hui.",
  Oracle: 'Les signes sont favorables.',
};

type Row = [string, string, Rarity, PantheonId, Emblem, Role, string, string?];

const ROWS: Row[] = [
  ['zeus', 'Zeus', 5, 'gr', 'bolt', 'Fléau', "Roi de l'Olympe", "Le tonnerre n'attend personne, Oracle."],
  ['odin', 'Odin', 5, 'no', 'spear', 'Oracle', 'Le Père de tout', "J'ai donné un œil pour savoir. Que donneras-tu ?"],
  ['ra', 'Râ', 5, 'eg', 'sun', 'Attaquant', 'Le Soleil qui renaît', 'Chaque nuit je meurs. Chaque matin je reviens.'],
  ['wukong', 'Sun Wukong', 5, 'ch', 'staff', 'Attaquant', 'Le Roi des singes', "Des dieux ? J'en ai déjà battu une armée."],
  ['amat', 'Amaterasu', 5, 'jp', 'sun', 'Soigneur', 'La Lumière du ciel', "Ne crains pas l'obscurité. Je suis là."],
  ['arthur', 'Arthur', 5, 'ce', 'sword', 'Gardien', "Le Roi d'Avalon", "Tant que je tiens l'épée, personne ne tombe."],
  ['athena', 'Athéna', 4, 'gr', 'shield', 'Gardien', 'La Stratège', 'Une bataille se gagne avant de commencer.'],
  ['artemis', 'Artémis', 4, 'gr', 'bow', 'Attaquant', 'La Chasseresse', 'Ma flèche ne manque jamais sa proie.'],
  ['thor', 'Thor', 4, 'no', 'hammer', 'Attaquant', 'Le Tonnerre du Nord', 'Un marteau règle bien des débats.'],
  ['freyja', 'Freyja', 4, 'no', 'flower', 'Soigneur', 'La Dame des Vanes', 'Même les guerriers ont besoin de douceur.'],
  ['anubis', 'Anubis', 4, 'eg', 'ankh', 'Fléau', 'Le Gardien des morts', 'Ton cœur sera pesé. Comme tous les autres.'],
  ['bastet', 'Bastet', 4, 'eg', 'moon', 'Oracle', 'La Protectrice', "Plus vite. Je n'aime pas attendre."],
  ['susanoo', 'Susanoo', 4, 'jp', 'wave', 'Fléau', 'Le Dieu des tempêtes', 'La mer et moi avons le même caractère.'],
  ['morgane', 'Morgane', 4, 'ce', 'moon', 'Oracle', "La Fée d'Avalon", 'Ce que tu crois à toi est déjà à moi.'],
  ['hoplite', 'Hoplite', 3, 'gr', 'shield', 'Gardien', 'Soldat de Sparte'],
  ['archer', 'Archer crétois', 3, 'gr', 'bow', 'Attaquant', 'Tireur des îles'],
  ['valk', 'Valkyrie', 3, 'no', 'spear', 'Attaquant', "Messagère d'Odin"],
  ['berserk', 'Berserker', 3, 'no', 'hammer', 'Fléau', 'Guerrier-ours'],
  ['scribe', 'Scribe de Thot', 3, 'eg', 'ankh', 'Oracle', 'Gardien des écrits'],
  ['pretresse', "Prêtresse d'Isis", 3, 'eg', 'moon', 'Soigneur', 'Servante du temple'],
  ['moine', 'Moine de Shaolin', 3, 'ch', 'staff', 'Gardien', 'Poing de fer'],
  ['ashigaru', 'Ashigaru', 3, 'jp', 'spear', 'Fléau', 'Lancier du clan'],
  ['druide', 'Druide', 3, 'ce', 'flower', 'Soigneur', 'Sage du chêne'],
  ['barde', 'Barde', 3, 'ce', 'wave', 'Oracle', 'Voix des légendes'],
];

export const ROSTER: Hero[] = ROWS.map(([id, name, rarity, pantheon, emblem, role, epithet, line]) => ({
  id, name, rarity, pantheon, emblem, role, epithet, line: line ?? ROLE_LINE[role],
}));
export const HERO_BY_ID: Record<string, Hero> = Object.fromEntries(ROSTER.map((h) => [h.id, h]));

export const RARITY_COLOR: Record<Rarity, string> = { 3: '#4e8fd1', 4: '#9b5de5', 5: '#e7b54a' };

// Bannière limitée en cours
export const FEATURED = 'zeus';
export const FEATURED_4 = ['athena', 'artemis', 'thor'];
export const BANNER_DAYS_LEFT = 13;

export const PULL_COST = 160;
export const PITY_SOFT = 74;
export const PITY_HARD = 90;
export const ENERGY_MAX = 160;
export const TRAIN_COST = 20;
export const TEAM_LEVEL_MAX = 80;

// [prix en euros, ambroisie]
export const PACKS: [number, number][] = [
  [0.99, 60], [4.99, 300], [14.99, 980], [29.99, 1980], [49.99, 3280], [99.99, 6480],
];
export const PACK_BONUS = [0, 30, 110, 260, 600, 1600];
export const MOON_PRICE = 4.99;
export const PASS_PRICE = 9.99;

export const BASE_POWER: Record<Rarity, number> = { 3: 300, 4: 550, 5: 900 };

// --- Rangs d'ascension ---
// Un héros monte de rang en sacrifiant des exemplaires de lui-même (doublons d'invocation),
// de l'or et des éclats d'étoile. Chaque rang a sa couleur de cadre et ses étoiles.
// ★3 commence Commun (bleu), ★4 Rare (violet), ★5 Légendaire (argent).
// Plafonds : ★3 → Élite+, ★4 → Légendaire+, ★5 → Divin.
export type Rank = {
  name: string;
  color: string; // couleur principale (étoiles, textes)
  stars: number;
  plus: boolean;
  power: number; // puissance de base d'un héros à ce rang
  cost: { copies: number; gold: number; shards: number } | null; // pour passer au rang suivant
};

export const RANKS: Rank[] = [
  { name: 'Commun', color: '#5aa0e8', stars: 3, plus: false, power: 300, cost: { copies: 1, gold: 1500, shards: 10 } },
  { name: 'Rare', color: '#b07aff', stars: 4, plus: false, power: 550, cost: { copies: 1, gold: 4000, shards: 25 } },
  { name: 'Élite', color: '#ff5a4a', stars: 5, plus: false, power: 690, cost: { copies: 1, gold: 8000, shards: 45 } },
  { name: 'Élite+', color: '#ff5a4a', stars: 5, plus: true, power: 800, cost: { copies: 2, gold: 15000, shards: 80 } },
  { name: 'Légendaire', color: '#e4e9f0', stars: 5, plus: false, power: 900, cost: { copies: 1, gold: 25000, shards: 120 } },
  { name: 'Légendaire+', color: '#e4e9f0', stars: 5, plus: true, power: 1080, cost: { copies: 2, gold: 40000, shards: 180 } },
  { name: 'Mythique', color: '#ff9ae6', stars: 5, plus: false, power: 1350, cost: { copies: 2, gold: 60000, shards: 260 } },
  { name: 'Mythique+', color: '#ff9ae6', stars: 5, plus: true, power: 1650, cost: { copies: 3, gold: 90000, shards: 400 } },
  { name: 'Divin', color: '#fff0b0', stars: 5, plus: false, power: 2100, cost: null },
];

export const BASE_RANK: Record<Rarity, number> = { 3: 0, 4: 1, 5: 4 };
export const MAX_RANK: Record<Rarity, number> = { 3: 3, 4: 5, 5: 8 };

export type Chapter = {
  label: string;
  title: string;
  pantheon: PantheonId | 'all';
  boss: string;
  bossPower: number;
  levels: number;
  synopsis: string;
};

export const CHAPTERS: Chapter[] = [
  { label: 'Prologue', title: 'La Déchirure', pantheon: 'gr', boss: 'Une ombre du Voile', bossPower: 1000, levels: 5,
    synopsis: "À Delphes, l'Oracle s'éveille au moment où le Voile se déchire. Zeus accuse Odin." },
  { label: 'Chapitre 1', title: "L'Olympe en flammes", pantheon: 'gr', boss: 'Typhon', bossPower: 3000, levels: 10,
    synopsis: "Typhon profite du chaos pour attaquer l'Olympe. Apprenez à partager vos points d'action." },
  { label: 'Chapitre 2', title: 'Le Fleuve des morts', pantheon: 'eg', boss: 'Apophis', bossPower: 7000, levels: 10,
    synopsis: 'Apophis a avalé la barque de Râ : le soleil ne se lève plus. Ses malédictions exigent un Soigneur.' },
  { label: 'Chapitre 3', title: "L'Hiver sans fin", pantheon: 'no', boss: 'Fenrir', bossPower: 13000, levels: 10,
    synopsis: 'Le Fimbulvetr gèle Midgard. Odin croit à une attaque grecque. La vitesse décide de tout.' },
  { label: 'Chapitre 4', title: 'La Révolte du ciel', pantheon: 'ch', boss: 'Niu Mowang', bossPower: 21000, levels: 10,
    synopsis: "Le Roi Démon Taureau s'empare du Palais de Jade. Ses vagues d'ennemis réclament un Fléau." },
  { label: 'Chapitre 5', title: 'La Nuit de Takamagahara', pantheon: 'jp', boss: 'Yamata no Orochi', bossPower: 32000, levels: 10,
    synopsis: "Amaterasu s'est enfermée dans sa grotte. Dans le noir, l'Oracle découvre le vrai coupable : le Néant." },
  { label: 'Chapitre 6', title: 'Le Royaume sous la colline', pantheon: 'ce', boss: 'Balor', bossPower: 46000, levels: 10,
    synopsis: "Balor rouvre au Néant la route d'Avalon. Ses soldats se relèvent : il faut finir vite." },
  { label: 'Finale', title: 'Le Crépuscule de tous', pantheon: 'all', boss: 'Le Néant', bossPower: 62000, levels: 10,
    synopsis: "Les six panthéons s'unissent enfin contre le vide originel." },
];

export type Level = { chapter: number; index: number; boss: boolean; need: number; name: string };

// Difficulté en dents de scie ; à partir du chapitre 3, le boss est un « mur » (×1,06).
export const LEVELS: Level[] = CHAPTERS.flatMap((c, ci) => {
  const prev = ci ? CHAPTERS[ci - 1].bossPower : 400;
  return Array.from({ length: c.levels }, (_, k) => {
    const boss = k === c.levels - 1;
    let need = Math.round((prev + ((c.bossPower - prev) * (k + 1)) / c.levels) / 10) * 10;
    if (boss && ci >= 3) need = Math.round((need * 1.06) / 10) * 10;
    return { chapter: ci, index: k, boss, need, name: boss ? c.boss : `${ci ? ci : 'P'}-${k + 1}` };
  });
});

export const chapterColor = (c: Chapter) => (c.pantheon === 'all' ? '#7a4a8a' : PANTHEONS[c.pantheon].color);
