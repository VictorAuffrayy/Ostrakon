// Portrait d'un héros : fond en vitrail aux couleurs du panthéon, puis l'illustration.
// Sans illustration, une silhouette provisoire avec l'emblème du héros.
import { useId } from 'react';
import { DimensionValue, Image, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Emblem, Hero, PANTHEONS } from '../game/data';
import { HERO_IMAGES } from './heroImages';

function EmblemShape({ e, col }: { e: Emblem; col: string }) {
  const s = { fill: col, stroke: 'rgba(255,255,255,0.55)', strokeWidth: 1.5 };
  switch (e) {
    case 'bolt': return <Path d="M58 6 34 50h14l-8 34 30-46H54l12-32Z" {...s} />;
    case 'sun': return (
      <G {...s}>
        {Array.from({ length: 12 }, (_, i) => (
          <Rect key={i} x="48" y="6" width="4" height="14" rx="2" transform={`rotate(${i * 30} 50 36)`} />
        ))}
        <Circle cx="50" cy="36" r="16" />
      </G>
    );
    case 'spear': return <G {...s}><Rect x="74" y="22" width="4" height="120" /><Path d="M76 4 84 26H68Z" /></G>;
    case 'staff': return (
      <G {...s}>
        <Rect x="6" y="44" width="88" height="6" rx="3" transform="rotate(-25 50 47)" />
        <Circle cx="10" cy="66" r="5" /><Circle cx="90" cy="28" r="5" />
      </G>
    );
    case 'sword': return <G {...s}><Path d="M50 4 55 14V62H45V14Z" /><Rect x="34" y="60" width="32" height="5" rx="2" /></G>;
    case 'shield': return <G {...s}><Circle cx="50" cy="36" r="26" /><Circle cx="50" cy="36" r="11" fill="none" /></G>;
    case 'bow': return (
      <G fill="none" stroke={col} strokeWidth={4}>
        <Path d="M18 8Q62 38 18 78" /><Path d="M18 8V78" strokeWidth={1.5} stroke="rgba(255,255,255,0.55)" />
      </G>
    );
    case 'hammer': return <G {...s}><Rect x="28" y="10" width="44" height="24" rx="3" /><Rect x="47" y="34" width="6" height="32" /></G>;
    case 'flower': return (
      <G {...s}>
        {Array.from({ length: 6 }, (_, i) => (
          <Ellipse key={i} cx="50" cy="20" rx="7" ry="14" transform={`rotate(${i * 60} 50 36)`} />
        ))}
        <Circle cx="50" cy="36" r="6" fill="#fff" />
      </G>
    );
    case 'ankh': return (
      <G fill="none" stroke={col} strokeWidth={6}>
        <Ellipse cx="50" cy="18" rx="9" ry="12" /><Path d="M50 30v36M36 36h28" />
      </G>
    );
    case 'moon': return <Path d="M62 8a28 28 0 1 0 0 56a22 22 0 1 1 0-56Z" {...s} />;
    case 'wave': return <Path d="M6 46c10-22 26-22 30-4 4-18 22-18 26 0 4-18 22-18 30 4v10H6Z" {...s} />;
  }
}

// fit « full » : le héros en pied ; « bust » : cadré de la tête aux cuisses (cartes).
export function HeroArt({ hero, width, height, glass = true, bare = false, fit }: {
  hero: Hero; width: DimensionValue; height: DimensionValue; glass?: boolean; bare?: boolean; fit?: 'full' | 'bust';
}) {
  const id = 'h' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const pc = PANTHEONS[hero.pantheon].color;
  const img = HERO_IMAGES[hero.id];
  const mode = fit ?? (bare ? 'full' : 'bust');
  return (
    <View style={{ width, height, overflow: 'hidden' }}>
      <Svg width="100%" height="100%" viewBox="0 0 100 150" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute' }}>
      <Defs>
        <RadialGradient id={id} cx="0.5" cy="0.35" r="0.8">
          <Stop offset="0" stopColor="#fff2c8" stopOpacity="0.95" />
          <Stop offset="0.35" stopColor={pc} />
          <Stop offset="1" stopColor="#1a0609" />
        </RadialGradient>
      </Defs>
      {bare ? null : <Rect width="100" height="150" fill={`url(#${id})`} />}
      {glass && !bare ? (
        <G opacity="0.55">
          <Circle cx="50" cy="58" r="44" fill="none" stroke="#2a1408" strokeWidth="2" />
          <Circle cx="50" cy="58" r="30" fill="none" stroke="#2a1408" strokeWidth="1.5" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            return (
              <Path key={i} d={`M${50 + Math.cos(a) * 30} ${58 + Math.sin(a) * 30}L${50 + Math.cos(a) * 44} ${58 + Math.sin(a) * 44}`} stroke="#2a1408" strokeWidth="1.5" />
            );
          })}
        </G>
      ) : null}
      {img ? null : <Placeholder hero={hero} pc={pc} />}
    </Svg>
      {img ? (
        <Image
          source={img}
          resizeMode="contain"
          style={mode === 'full'
            ? { position: 'absolute', top: '2%', left: 0, width: '100%', height: '98%' }
            : { position: 'absolute', top: '3%', left: '-25%', width: '150%', height: '150%' }}
        />
      ) : null}
    </View>
  );
}

function Placeholder({ hero, pc }: { hero: Hero; pc: string }) {
  return (
    <G>
      <G opacity="0.9" transform="translate(0 10)"><EmblemShape e={hero.emblem} col={pc} /></G>
      <Path d="M8 150C10 112 28 100 50 100S90 112 92 150Z" fill="#1a0810" />
      <Path d="M8 150C10 112 28 100 50 100" fill="none" stroke={pc} strokeWidth="2" />
      <Rect x="43" y="88" width="14" height="16" fill="#1a0810" />
      <Circle cx="50" cy="78" r="17" fill="#1a0810" />
      <Path d="M33 78a17 17 0 0 1 17-17" fill="none" stroke={pc} strokeWidth="2" />
      {hero.rarity === 5 ? <Path d="M35 62 39 50 44 58 50 45 56 58 61 50 65 62Z" fill="#e7b54a" /> : null}
    </G>
  );
}
