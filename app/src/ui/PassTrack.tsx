// Piste du Pass Odyssée : récompenses illustrées qui défilent de gauche à droite.
// Ligne du haut : piste gratuite ; milieu : numéros de palier sur une barre de progression ; bas : piste héroïque.
import { useEffect, useRef } from 'react';
import { Image, Pressable, ScrollView, ScrollViewInstance, StyleSheet, Text, View } from 'react-native';

import { HERO_BY_ID, PASS_TIERS, PassReward, passFree, passHeroic } from '../game/data';
import { fmt } from '../game/logic';
import { Glow, Pulse } from './anim';
import { ICON } from './assets';
import { HeroArt } from './HeroArt';
import { tap } from './kit';
import { C, F } from './theme';

const COL = 92; // largeur d'une colonne (carte + marge)
const CARD = 80;

type State = 'got' | 'ready' | 'locked' | 'future';

function RewardCard({ r, state, heroic, onPress }: { r: PassReward; state: State; heroic: boolean; onPress: () => void }) {
  const hero = r.kind === 'hero' ? HERO_BY_ID[r.id] : null;
  const icon = r.kind === 'gems' ? ICON.ambroisie : r.kind === 'gold' ? ICON.or : r.kind === 'shards' ? ICON.eclats : null;
  const label = hero ? hero.name : r.kind === 'gold' ? fmt(r.amount) : `×${fmt(r.amount)}`;
  const body = (
    <Pressable
      onPress={state === 'ready' ? () => { tap(); onPress(); } : undefined}
      style={[
        styles.card,
        heroic ? styles.cardHeroic : styles.cardFree,
        hero && styles.cardHero,
        state === 'ready' && styles.cardReady,
        (state === 'future' || state === 'locked') && { opacity: 0.75 },
      ]}
    >
      {state === 'ready' ? <Glow style={styles.readyGlow} min={0.15} max={0.55} duration={1300} /> : null}
      <View style={styles.iconBox}>
        {hero ? (
          <View style={styles.portrait}><HeroArt hero={hero} width="100%" height="100%" /></View>
        ) : (
          <Image source={icon!} resizeMode="contain" style={{ width: 46, height: 46 }} />
        )}
      </View>
      <Text style={[styles.amount, hero && styles.amountHero]} numberOfLines={1} adjustsFontSizeToFit>{label}</Text>
      {state === 'got' ? (
        <View style={styles.gotVeil}><Text style={styles.check}>✓</Text></View>
      ) : null}
      {state === 'locked' ? <View style={styles.lock}><Text style={styles.lockText}>🔒</Text></View> : null}
    </Pressable>
  );
  return state === 'ready' ? <Pulse scale={1.04} duration={1300}>{body}</Pulse> : body;
}

export function PassTrack({ level, claimedFree, claimedHeroic, heroicOn, onClaim }: {
  level: number; claimedFree: number; claimedHeroic: number; heroicOn: boolean; onClaim: () => void;
}) {
  const scroll = useRef<ScrollViewInstance>(null);
  // Centre la piste sur le premier palier à récupérer, sinon sur le palier en cours.
  const focus = Math.min(PASS_TIERS - 1, Math.min(claimedFree, heroicOn ? claimedHeroic : claimedFree, level));
  useEffect(() => {
    const t = setTimeout(() => scroll.current?.scrollTo({ x: Math.max(0, focus * COL - COL), animated: true }), 250);
    return () => clearTimeout(t);
  }, [focus]);

  const stateOf = (t: number, heroic: boolean): State => {
    const claimed = heroic ? claimedHeroic : claimedFree;
    if (heroic && !heroicOn) return 'locked';
    if (t < claimed) return 'got';
    if (t < level) return 'ready';
    return 'future';
  };
  const fill = Math.min(1, level / PASS_TIERS);

  return (
    <View style={styles.wrap}>
      <View style={styles.labels}>
        <View style={[styles.labelBox, { height: CARD + 18 }]}><Text style={styles.label}>Gratuit</Text></View>
        <View style={{ height: 34 }} />
        <View style={[styles.labelBox, styles.labelHeroic, { height: CARD + 18 }]}><Text style={[styles.label, { color: '#fff3d0' }]}>Héroïque</Text></View>
      </View>
      <ScrollView ref={scroll} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 12 }}>
        <View>
          <View style={styles.row}>
            {Array.from({ length: PASS_TIERS }, (_, t) => (
              <View key={t} style={styles.cell}>
                <RewardCard r={passFree(t)} state={stateOf(t, false)} heroic={false} onPress={onClaim} />
              </View>
            ))}
          </View>
          {/* Barre de progression et numéros de palier */}
          <View style={styles.trackRow}>
            <View style={styles.bar}><View style={[styles.barFill, { width: `${fill * 100}%` }]} /></View>
            {Array.from({ length: PASS_TIERS }, (_, t) => (
              <View key={t} style={styles.cell}>
                <View style={[styles.node, t < level && styles.nodeOn, t === level && styles.nodeNext]}>
                  <Text style={[styles.nodeText, t < level && { color: '#3a2410' }]}>{t + 1}</Text>
                </View>
              </View>
            ))}
          </View>
          <View style={styles.row}>
            {Array.from({ length: PASS_TIERS }, (_, t) => (
              <View key={t} style={styles.cell}>
                <RewardCard r={passHeroic(t)} state={stateOf(t, true)} heroic onPress={onClaim} />
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row' },
  labels: { width: 30, marginRight: 4, paddingTop: 4 },
  labelBox: { borderRadius: 4, backgroundColor: '#8aa86a', alignItems: 'center', justifyContent: 'center' },
  labelHeroic: { backgroundColor: '#a8301a' },
  label: { fontFamily: F.uiBold, fontSize: 13, color: '#1e2a10', transform: [{ rotate: '-90deg' }], width: 90, textAlign: 'center' },
  row: { flexDirection: 'row', paddingVertical: 4 },
  cell: { width: COL, alignItems: 'center' },
  card: { width: CARD, height: CARD + 10, borderRadius: 8, borderWidth: 2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  cardFree: { backgroundColor: '#efe4c8', borderColor: '#a8925e' },
  cardHeroic: { backgroundColor: '#f0c868', borderColor: '#8a5a1a' },
  cardHero: { backgroundColor: '#5a2a7a', borderColor: '#f0c868' },
  cardReady: { borderColor: '#fff6c0', borderWidth: 3 },
  readyGlow: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#fff6b0' },
  iconBox: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  portrait: { width: 56, height: 56, borderRadius: 28, overflow: 'hidden', borderWidth: 2, borderColor: '#f0c868' },
  amountHero: { fontSize: 12, color: '#fff3d0', textShadowColor: 'rgba(0,0,0,0.6)' },
  amount: { fontFamily: F.uiBold, fontSize: 15, color: '#3a2410', marginTop: 2, paddingHorizontal: 4, textShadowColor: 'rgba(255,255,255,0.6)', textShadowRadius: 2 },
  gotVeil: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(40,60,20,0.55)', alignItems: 'center', justifyContent: 'center' },
  check: { fontFamily: F.uiBold, fontSize: 34, color: '#e8ffd0' },
  lock: { position: 'absolute', top: 3, right: 3, backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 10, paddingHorizontal: 3 },
  lockText: { fontSize: 12 },
  trackRow: { height: 34, flexDirection: 'row', alignItems: 'center' },
  bar: { position: 'absolute', left: COL / 2, right: COL / 2, height: 8, borderRadius: 4, backgroundColor: '#cbb88e', overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: C.gold },
  node: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#e8dcc0', borderWidth: 2, borderColor: '#a8925e', alignItems: 'center', justifyContent: 'center' },
  nodeOn: { backgroundColor: C.gold, borderColor: '#8a5a1a' },
  nodeNext: { borderColor: '#a8301a', borderWidth: 3 },
  nodeText: { fontFamily: F.uiBold, fontSize: 13, color: '#6a5a3a' },
});
