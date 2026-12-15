// Icône d'une récompense (ambroisie, or, éclats, ichor ou portrait de héros) et son libellé.
import { Image, View } from 'react-native';

import { HERO_BY_ID, PassReward } from '../game/data';
import { fmt } from '../game/logic';
import { ICON } from './assets';
import { HeroArt } from './HeroArt';
import { IchorIcon } from './icons';

export function RewardIcon({ r, size = 40 }: { r: PassReward; size?: number }) {
  if (r.kind === 'hero') {
    return (
      <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', borderWidth: 2, borderColor: '#f0c868', backgroundColor: '#1a0609' }}>
        <HeroArt hero={HERO_BY_ID[r.id]} width="100%" height="100%" />
      </View>
    );
  }
  if (r.kind === 'ichor') return <IchorIcon size={size * 0.9} />;
  const src = r.kind === 'gems' ? ICON.ambroisie : r.kind === 'gold' ? ICON.or : ICON.eclats;
  return <Image source={src} resizeMode="contain" style={{ width: size, height: size }} />;
}

export const rewardLabel = (r: PassReward) =>
  r.kind === 'hero' ? `${HERO_BY_ID[r.id].name} ×${r.amount}` : r.kind === 'gold' ? fmt(r.amount) : `×${fmt(r.amount)}`;
