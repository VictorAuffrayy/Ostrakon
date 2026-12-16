// Sons et musiques. Les réglages du joueur (musique, effets, vibrations) sont recopiés ici
// par App, pour que n'importe quel bouton puisse jouer un son sans passer par le contexte.
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const SFX = {
  tap: require('../../assets/sons/tap.mp3'),
  pieces: require('../../assets/sons/pieces.mp3'),
  niveau: require('../../assets/sons/niveau.mp3'),
  autel: require('../../assets/sons/autel.mp3'),
  rare3: require('../../assets/sons/rare3.mp3'),
  rare4: require('../../assets/sons/rare4.mp3'),
  rare5: require('../../assets/sons/rare5.mp3'),
  victoire: require('../../assets/sons/victoire.mp3'),
  defaite: require('../../assets/sons/defaite.mp3'),
  ultime: require('../../assets/sons/ultime.mp3'),
  coup: require('../../assets/sons/coup.mp3'),
  refus: require('../../assets/sons/refus.mp3'),
};
export type Sfx = keyof typeof SFX;

const VOLUME: Partial<Record<Sfx, number>> = { tap: 0.35, coup: 0.3, refus: 0.6 };

const MUSIC = {
  temple: require('../../assets/sons/musique-temple.mp3'),
  combat: require('../../assets/sons/musique-combat.mp3'),
};
export type Track = keyof typeof MUSIC;

const prefs = { music: true, sfx: true, haptics: true };
const players: Partial<Record<Sfx, AudioPlayer>> = {};
let music: AudioPlayer | null = null;
let playing: Track | null = null;
let wanted: Track | null = 'temple';
let ready = false;

function init() {
  if (ready) return;
  ready = true;
  // Respecte le bouton silencieux de l'iPhone et laisse jouer la musique d'une autre application.
  setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
}

function applyMusic() {
  init();
  const target = prefs.music ? wanted : null;
  if (target === playing) return;
  try {
    music?.pause();
    music?.remove();
  } catch {}
  music = null;
  playing = target;
  if (!target) return;
  try {
    music = createAudioPlayer(MUSIC[target]);
    music.loop = true;
    music.volume = 0.3;
    music.play();
  } catch {}
}

/** Recopie les réglages du joueur. */
export function configureSound(p: { music: boolean; sfx: boolean; haptics: boolean }) {
  Object.assign(prefs, p);
  applyMusic();
}

/** Choisit la musique de fond (null : silence). */
export function setMusic(track: Track | null) {
  wanted = track;
  applyMusic();
}

export function play(name: Sfx) {
  init();
  // Sur le web, le navigateur bloque le son tant qu'on n'a rien touché : on relance la musique au premier geste.
  if (music && !music.playing) try { music.play(); } catch {}
  if (!prefs.sfx) return;
  try {
    const p = (players[name] ??= createAudioPlayer(SFX[name]));
    p.volume = VOLUME[name] ?? 0.8;
    p.seekTo(0).catch(() => {});
    p.play();
  } catch {}
}

/** Vibration légère, si le joueur l'a laissée active. */
export function buzz(kind: 'select' | 'success' | 'heavy' = 'select') {
  if (!prefs.haptics || Platform.OS === 'web') return;
  const run =
    kind === 'success' ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    : kind === 'heavy' ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
    : Haptics.selectionAsync();
  run.catch(() => {});
}
