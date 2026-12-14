// Icônes dessinées en SVG, dans l'esprit des maquettes (bronze, terre cuite, or).
import type { ReactElement } from 'react';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { PantheonId } from '../game/data';
import { C } from './theme';

type P = { size?: number; color?: string };

export const TempleIcon = ({ size = 36, color = C.marble }: P) => (
  <Svg width={size} height={size} viewBox="0 0 40 40">
    <Path d="M4 13 20 4l16 9Z" fill={color} />
    <Rect x="5" y="13" width="30" height="3" fill={color} />
    {[8, 15, 22, 29].map((x) => <Rect key={x} x={x} y="17" width="3.4" height="15" fill={color} />)}
    <Rect x="4" y="32" width="32" height="3" fill={color} />
    <Rect x="2" y="35" width="36" height="2.5" fill={color} />
  </Svg>
);

export const HelmetIcon = ({ size = 36 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 40 40">
    <Path d="M20 2c-6 0-11 2-13 6 5-2 9-2 13-1 4-1 8-1 13 1-2-4-7-6-13-6Z" fill="#c33a2a" />
    <Path d="M9 10c-3 6-3 14-1 22l7 4V24l-3-2V15h16v7l-3 2v12l7-4c2-8 2-16-1-22-6-3-16-3-22 0Z" fill="#d9a441" />
    <Path d="M18 15h4v20h-4Z" fill="#8f5a1c" />
    <Path d="M9 10c6-3 16-3 22 0" stroke="#f6d98a" strokeWidth="1.5" fill="none" />
  </Svg>
);

export const BrazierIcon = ({ size = 36 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 40 40">
    <Path d="M20 3c4 6 8 9 7 15-1 4-4 5-7 5s-6-1-7-5c-1-6 3-9 7-15Z" fill="#f08a24" />
    <Path d="M20 11c2 3 4 5 3 8-.5 2-2 2.5-3 2.5s-2.5-.5-3-2.5c-1-3 1-5 3-8Z" fill="#ffd45c" />
    <Path d="M6 21h28c0 6-6 10-14 10S6 27 6 21Z" fill="#a8652a" />
    <Path d="M14 31h12l-2 6h-8Z" fill="#7c4a20" />
    <Rect x="11" y="36" width="18" height="2.5" rx="1" fill="#7c4a20" />
  </Svg>
);

export const ScrollIcon = ({ size = 36 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 40 40">
    <Path d="M10 6h20v26H10Z" fill="#efe1c0" />
    <Rect x="7" y="3" width="26" height="5" rx="2.5" fill="#c99a5a" />
    <Rect x="7" y="31" width="26" height="5" rx="2.5" fill="#c99a5a" />
    {[12, 16, 20, 24].map((y) => <Rect key={y} x="13" y={y} width="14" height="1.4" fill="#a88a64" />)}
    <Circle cx="26" cy="27" r="3" fill="#b8402f" />
  </Svg>
);

export const StallIcon = ({ size = 36 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 40 40">
    <Path d="M4 12 8 4h24l4 8Z" fill="#c33a2a" />
    {[4, 12, 20, 28].map((x) => <Path key={x} d={`M${x} 12h8v3a4 4 0 0 1-8 0Z`} fill={x % 16 === 4 ? '#efe1c0' : '#c33a2a'} />)}
    <Rect x="7" y="17" width="2.5" height="18" fill="#8f5a2c" />
    <Rect x="30.5" y="17" width="2.5" height="18" fill="#8f5a2c" />
    <Rect x="5" y="26" width="30" height="10" rx="1.5" fill="#a8652a" />
    <Circle cx="14" cy="24" r="3" fill="#e2605a" />
    <Circle cx="20" cy="23" r="3" fill="#d9a441" />
    <Circle cx="26" cy="24" r="3" fill="#7aa64a" />
  </Svg>
);

/** Amphore de cristal : l'ambroisie. */
export const AmbrosiaIcon = ({ size = 22 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Defs>
      <LinearGradient id="amb" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor="#bff4ff" />
        <Stop offset="1" stopColor="#2ba6c9" />
      </LinearGradient>
    </Defs>
    <Path d="M9 3h6l-1 3c4 1 6 4 6 8 0 5-4 8-8 8s-8-3-8-8c0-4 2-7 6-8Z" fill="#b9773c" />
    <Path d="M12 7l5 5-5 8-5-8Z" fill="url(#amb)" />
    <Path d="M12 7l2 5-2 8-2-8Z" fill="#e8fcff" opacity="0.8" />
  </Svg>
);

/** Tesson frappé d'un éclair : l'énergie. */
export const EnergyIcon = ({ size = 22 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M3 6 11 2l10 3-2 13-9 4-6-6Z" fill="#c0663a" />
    <Path d="M3 6 11 2l10 3-2 13" stroke="#e9a070" strokeWidth="1" fill="none" />
    <Path d="M13 5 8 13h4l-2 7 6-9h-4l2-6Z" fill="#7fd6f0" />
  </Svg>
);

/** Drachme à la chouette : l'or. */
export const CoinIcon = ({ size = 22 }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle cx="12" cy="12" r="10.5" fill="#c99a2a" />
    <Circle cx="12" cy="12" r="8.5" fill="#f0c654" />
    <Ellipse cx="12" cy="13" rx="4" ry="5" fill="#b8862a" />
    <Circle cx="10.4" cy="11.5" r="1.3" fill="#f6e3a0" />
    <Circle cx="13.6" cy="11.5" r="1.3" fill="#f6e3a0" />
  </Svg>
);

export const LockIcon = ({ size = 24, color = '#e9e2d4' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M7 10V7a5 5 0 0 1 10 0v3" stroke={color} strokeWidth="2.4" fill="none" />
    <Rect x="4.5" y="10" width="15" height="11" rx="2" fill={color} />
    <Rect x="11" y="13.5" width="2" height="4" rx="1" fill="#6b5a4a" />
  </Svg>
);

export const SwordsIcon = ({ size = 26, color = '#e9e2d4' }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <G stroke={color} strokeWidth="2.2" strokeLinecap="round">
      <Path d="M4 4l11 11M20 4 9 15" />
      <Path d="M13 17l4-4M11 17l-4-4" />
      <Path d="M17 17l3 3M7 17l-3 3" />
    </G>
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

/** Médaillon de panthéon : chouette, corbeau, ankh, nuage, soleil levant, triskèle. */
export function PantheonMedal({ id, size = 26 }: { id: PantheonId; size?: number }) {
  const face: Record<PantheonId, [string, string]> = {
    gr: ['#b9773c', '#f0c88a'],
    no: ['#6e7d8c', '#d6e0ea'],
    eg: ['#c99a2a', '#fbe08a'],
    ch: ['#b8402f', '#f5c8b0'],
    jp: ['#d8cbb2', '#c33a2a'],
    ce: ['#3f7d48', '#c8f0c0'],
  };
  const [bg, fg] = face[id];
  const glyph: Record<PantheonId, ReactElement> = {
    gr: (
      <G fill={fg}>
        <Ellipse cx="12" cy="13" rx="4.5" ry="5.5" />
        <Circle cx="10.2" cy="11.5" r="1.4" fill={bg} />
        <Circle cx="13.8" cy="11.5" r="1.4" fill={bg} />
      </G>
    ),
    no: <Path d="M5 14c3-1 5-4 7-6 1 2 3 3 6 3-2 1-3 3-3 5l-3-2-4 3Z" fill={fg} />,
    eg: (
      <G stroke={fg} strokeWidth="2" fill="none">
        <Ellipse cx="12" cy="8.5" rx="2.6" ry="3.2" />
        <Path d="M12 11.7v7M8.5 13h7" />
      </G>
    ),
    ch: <Path d="M6 14c0-2 2-3 3.5-2.5C10 9 13 8 15 10c2 0 3 1.5 3 3s-1 2-2 2H8c-1.2 0-2-.6-2-1Z" fill={fg} />,
    jp: (
      <G>
        <Path d="M6 15a6 6 0 0 1 12 0Z" fill={fg} />
        <Path d="M5 17h14" stroke="#6b7fa0" strokeWidth="1.4" />
      </G>
    ),
    ce: (
      <G stroke={fg} strokeWidth="1.6" fill="none">
        <Path d="M12 12c0-3 3-4 4.5-2.5S16 14 14 13" />
        <Path d="M12 12c-2.6-1.5-2.6-4.7-.6-5.3s3.8 2.3 1.9 3.6" />
        <Path d="M12 12c2.6 1.5.4 4.6-1.6 4.3S8.2 13 10.4 12.7" />
      </G>
    ),
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="11.5" fill="#3a2414" />
      <Circle cx="12" cy="12" r="10.3" fill={bg} />
      <Circle cx="12" cy="12" r="8.6" fill="none" stroke={fg} strokeWidth="0.6" opacity="0.6" />
      {glyph[id]}
    </Svg>
  );
}
