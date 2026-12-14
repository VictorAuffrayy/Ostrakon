// Portraits des héros (générés avec Gemini, détourés). Clé : id du héros.
import type { ImageSourcePropType } from 'react-native';

export const HERO_IMAGES: Record<string, ImageSourcePropType> = {
  amat: require('../../assets/heros/amat.webp'),
  anubis: require('../../assets/heros/anubis.webp'),
  archer: require('../../assets/heros/archer.webp'),
  artemis: require('../../assets/heros/artemis.webp'),
  arthur: require('../../assets/heros/arthur.webp'),
  ashigaru: require('../../assets/heros/ashigaru.webp'),
  athena: require('../../assets/heros/athena.webp'),
  barde: require('../../assets/heros/barde.webp'),
  bastet: require('../../assets/heros/bastet.webp'),
  berserk: require('../../assets/heros/berserk.webp'),
  druide: require('../../assets/heros/druide.webp'),
  freyja: require('../../assets/heros/freyja.webp'),
  hoplite: require('../../assets/heros/hoplite.webp'),
  moine: require('../../assets/heros/moine.webp'),
  morgane: require('../../assets/heros/morgane.webp'),
  odin: require('../../assets/heros/odin.webp'),
  pretresse: require('../../assets/heros/pretresse.webp'),
  ra: require('../../assets/heros/ra.webp'),
  scribe: require('../../assets/heros/scribe.webp'),
  susanoo: require('../../assets/heros/susanoo.webp'),
  thor: require('../../assets/heros/thor.webp'),
  valk: require('../../assets/heros/valk.webp'),
  wukong: require('../../assets/heros/wukong.webp'),
  zeus: require('../../assets/heros/zeus.webp'),
};

export const ZEUS_BANNER: ImageSourcePropType = require('../../assets/heros/zeus-banniere.jpg');
