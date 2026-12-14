// Icônes du jeu : illustrations générées (assets.ts) pour les objets et onglets,
// SVG pour les petits pictogrammes d'interface (cadenas, chevron, laurier).
import { Image } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { PantheonId } from '../game/data';
import { ICON, MEDAL } from './assets';
import { C } from './theme';

type P = { size?: number; color?: string };

export const LockIcon = ({ size = 24, color = '#e9e2d4' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M7 10V7a5 5 0 0 1 10 0v3" stroke={color} strokeWidth="2.4" fill="none" />
    <Rect x="4.5" y="10" width="15" height="11" rx="2" fill={color} />
    <Rect x="11" y="13.5" width="2" height="4" rx="1" fill="#6b5a4a" />
  </Svg>
);

export const ChevronLeft = ({ size = 22, color = C.ink }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M15 4 7 12l8 8" stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

/** Branche de laurier, à gauche ; flip pour la droite. */
export const Laurel = ({ size = 26, color = C.gold, flip = false }: P & { flip?: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" style={flip ? { transform: [{ scaleX: -1 }] } : undefined}>
    <Path d="M18 22C9 19 5 12 7 3" stroke={color} strokeWidth="1.4" fill="none" />
    {[0, 1, 2, 3, 4].map((i) => (
      <G key={i}>
        <Ellipse cx={6 + i * 0.6} cy={5 + i * 3.6} rx="1.6" ry="3.2" fill={color} transform={`rotate(-35 ${6 + i * 0.6} ${5 + i * 3.6})`} />
        <Ellipse cx={10 + i * 1.3} cy={4 + i * 3.8} rx="1.5" ry="3" fill={color} transform={`rotate(40 ${10 + i * 1.3} ${4 + i * 3.8})`} />
      </G>
    ))}
  </Svg>
);

/** Ichor (le sang doré des dieux) : goutte dorée, pour les niveaux des héros. */
export const IchorIcon = ({ size = 22 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Defs>
      <LinearGradient id="ichor" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#fff6c0" />
        <Stop offset="0.45" stopColor="#f2b23e" />
        <Stop offset="1" stopColor="#a8521a" />
      </LinearGradient>
    </Defs>
    <Path d="M12 2C12 2 4.5 10.5 4.5 15a7.5 7.5 0 0 0 15 0C19.5 10.5 12 2 12 2Z" fill="url(#ichor)" stroke="#6a2a0a" strokeWidth="1.2" />
    <Ellipse cx="9.2" cy="14" rx="1.6" ry="2.8" fill="#fffbe6" opacity="0.8" />
  </Svg>
);

type IconProps = { size?: number; color?: string };
const pic = (src: number | object, def: number) => ({ size = def }: IconProps) => (
  <Image source={src as never} style={{ width: size, height: size }} resizeMode="contain" />
);

export const TempleIcon = pic(ICON.temple, 36);
export const HelmetIcon = pic(ICON.heros, 36);
export const BrazierIcon = pic(ICON.oracle, 36);
export const ScrollIcon = pic(ICON.histoire, 36);
export const StallIcon = pic(ICON.agora, 36);
export const AmbrosiaIcon = pic(ICON.ambroisie, 22);
export const EnergyIcon = pic(ICON.energie, 22);
export const CoinIcon = pic(ICON.or, 22);
export const SwordsIcon = pic(ICON.epees, 26);

/** Médaillon de panthéon : chouette, corbeau, ankh, nuage, soleil levant, triskèle. */
export function PantheonMedal({ id, size = 26 }: { id: PantheonId; size?: number }) {
  return <Image source={MEDAL[id]} style={{ width: size, height: size }} resizeMode="contain" />;
}
