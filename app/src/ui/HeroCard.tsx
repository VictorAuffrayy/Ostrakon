// Carte de héros, format 2:3. La rareté se lit au cadre :
// ★3 terre cuite, ★4 noir et vitrail, ★5 or.
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Hero } from '../game/data';
import { HeroArt } from './HeroArt';
import { LockIcon, PantheonMedal } from './icons';
import { Meander, Stars, tap } from './kit';
import { C, F, FILL, textShadow } from './theme';

const FRAME = {
  3: { outer: ['#d07a48', '#a85a30'], border: '#5a2a12', meander: '#5a2a12', plate: '#1c1310', name: C.ink },
  4: { outer: ['#2a1a14', '#140c0a'], border: '#c0663a', meander: '#c0663a', plate: '#140c0a', name: C.ink },
  5: { outer: ['#f7dc8f', '#d99a3a'], border: '#8a5a1a', meander: '#9c6a1f', plate: '#f2ead8', name: '#3a2410' },
} as const;

export function HeroCard({ hero, width, awakening, locked, isNew, onPress, showRole = true }: {
  hero: Hero; width: number; awakening?: number; locked?: boolean; isNew?: boolean;
  onPress?: () => void; showRole?: boolean;
}) {
  const f = FRAME[hero.rarity];
  const height = width * 1.5;
  const pad = Math.max(4, width * 0.05);
  const artW = width - pad * 2;
  const plateH = showRole ? width * 0.3 : width * 0.2;
  const nameSize = Math.max(10, Math.min(16, width * 0.14));
  return (
    <Pressable
      onPress={onPress ? () => { tap(); onPress(); } : undefined}
      style={({ pressed }) => [{ width, height }, pressed && { transform: [{ scale: 0.97 }] }]}
    >
      <LinearGradient
        colors={f.outer as unknown as [string, string]}
        style={[styles.card, { borderColor: f.border, padding: pad }, hero.rarity === 5 && styles.glow5]}
      >
        <Meander height={Math.max(6, pad * 1.1)} color={f.meander} style={{ marginBottom: 2 }} />
        <View style={[styles.art, { borderTopLeftRadius: artW / 2, borderTopRightRadius: artW / 2, borderColor: f.border }]}>
          <HeroArt hero={hero} width="100%" height="100%" glass={hero.rarity >= 4} />
          {locked ? (
            <View style={styles.locked}><LockIcon size={width * 0.28} /></View>
          ) : null}
          <View style={styles.starsRow}><Stars n={hero.rarity} size={Math.max(9, width * 0.1)} /></View>
        </View>
        <View style={[styles.plate, { backgroundColor: f.plate, height: plateH }]}>
          <Text style={[styles.name, { color: f.name, fontSize: nameSize }]} numberOfLines={1} adjustsFontSizeToFit>
            {locked ? '???' : hero.name}
          </Text>
          {showRole ? (
            <Text style={[styles.role, { color: hero.rarity === 5 ? '#5a4a3a' : C.inkDim, fontSize: nameSize * 0.78 }]} numberOfLines={1}>
              {hero.role}
            </Text>
          ) : null}
        </View>
      </LinearGradient>
      <View style={[styles.medal, { left: -width * 0.04, top: -width * 0.04 }]}>
        <PantheonMedal id={hero.pantheon} size={Math.max(18, width * 0.24)} />
      </View>
      {awakening != null && awakening > 0 && !locked ? (
        <View style={[styles.badge, { right: -width * 0.03, top: -width * 0.03, width: width * 0.24, height: width * 0.24, borderRadius: width * 0.12 }]}>
          <Text style={[styles.badgeText, { fontSize: Math.max(9, width * 0.1) }]}>E{awakening}</Text>
        </View>
      ) : null}
      {isNew ? (
        <View style={styles.newTag}><Text style={styles.newText}>Nouveau</Text></View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: 6, borderWidth: 2 },
  glow5: { shadowColor: '#ffd56a', shadowOpacity: 0.8, shadowRadius: 10, shadowOffset: { width: 0, height: 0 }, elevation: 8 },
  art: { flex: 1, overflow: 'hidden', borderWidth: 1.5, backgroundColor: '#1a0609' },
  locked: { ...FILL, backgroundColor: 'rgba(30,14,8,0.72)', alignItems: 'center', justifyContent: 'center' },
  starsRow: { position: 'absolute', bottom: 2, left: 0, right: 0, alignItems: 'center' },
  plate: { marginTop: 3, borderRadius: 2, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  name: { fontFamily: F.uiBold, ...textShadow },
  role: { fontFamily: F.ui, marginTop: -2 },
  medal: { position: 'absolute' },
  badge: { position: 'absolute', backgroundColor: '#c0663a', borderWidth: 1.5, borderColor: '#f6d98a', alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontFamily: F.uiBold, color: '#fff' },
  newTag: { position: 'absolute', top: 6, right: -4, backgroundColor: C.gold, paddingHorizontal: 5, paddingVertical: 1, borderRadius: 2, transform: [{ rotate: '35deg' }] },
  newText: { fontFamily: F.uiBold, fontSize: 9, color: '#3a2410' },
});
