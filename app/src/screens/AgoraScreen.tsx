// Boutique simulée : Offrande lunaire, Pass Odyssée et packs d'ambroisie. Aucun paiement réel.
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import { Image, ScrollView, ScrollViewInstance, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { MOON_PRICE, PACK_BONUS, PACKS, PASS_PRICE, PASS_STEP, PASS_TIERS } from '../game/data';
import { useGame } from '../game/GameProvider';
import { buyMoon, buyPack, buyPass, claimPass, eur, fmt, passClaimable, passLevel } from '../game/logic';
import { FadeIn, Float, Glow } from '../ui/anim';
import { DECOR, SHOP } from '../ui/assets';
import { AmbrosiaIcon } from '../ui/icons';
import { Backdrop, GoldPlate, Meander, ResourceBar, Shard } from '../ui/kit';
import { ConfirmDialog, ConfirmSpec } from '../ui/Confirm';
import { PassTrack } from '../ui/PassTrack';
import { C, F, textShadow } from '../ui/theme';
import { ScreenProps } from './nav';
import { play } from '../ui/sound';

/** Vase de plus en plus riche selon la taille du pack (illustrations générées). */
function Vase({ i }: { i: number }) {
  return (
    <Float amp={4} duration={2600 + i * 250} delay={i * 180}>
      <Image source={SHOP.vases[i]} resizeMode="contain" style={{ width: 92, height: 92 }} />
    </Float>
  );
}

function Moon() {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Glow style={styles.moonGlow} min={0.15} max={0.5} duration={3000} />
      <Float amp={4} duration={3600}>
        <Image source={SHOP.lune} resizeMode="contain" style={{ width: 84, height: 84 }} />
      </Float>
    </View>
  );
}

export function AgoraScreen({ go, topInset }: ScreenProps) {
  const { state, setState, showToast } = useGame();
  const { width, height } = useWindowDimensions();
  const apply = (r: { state: typeof state; message: string }) => { if (r.state !== state) play('pieces'); else play('refus'); setState(r.state); showToast(r.message); };
  const [ask, setAsk] = useState<ConfirmSpec | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const [packsY, setPacksY] = useState(0);
  /** Tout achat passe par une confirmation : contenu, prix, total dépensé après l'achat. */
  const confirm = (title: string, content: string, price: number, run: () => { state: typeof state; message: string }) =>
    setAsk({
      title,
      lines: [content, `Prix : ${eur(price)} (simulé)`, `Total dépensé après cet achat : ${eur(state.spent + price)}`],
      ok: `Payer ${eur(price)}`,
      onOk: () => apply(run()),
    });
  const pl = passLevel(state);
  const claimable = passClaimable(state);
  // Arrondi vers le bas : au pixel près, la 3e carte passe à la ligne sur iPhone.
  const packW = Math.floor((width - 16 * 2 - 10 * 2) / 3) - 1;

  return (
    <View style={{ flex: 1, backgroundColor: '#d9c8a6' }}>
      <Backdrop source={DECOR.agora} width={width} height={height} />
      <View style={{ paddingTop: topInset + 6, paddingHorizontal: 10 }}>
        <ResourceBar gems={state.gems} gold={state.gold} onShop={() => scroll.current?.scrollTo({ y: packsY, animated: true })} />
      </View>
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={styles.pediment}>
          <View style={styles.pedimentRoof} />
          <View style={styles.pedimentBody}><Text style={styles.agora}>AGORA</Text></View>
        </View>
        <Text style={styles.sim}>Simulation : aucun paiement réel</Text>

        {/* Offrande lunaire */}
        <LinearGradient colors={['#101a38', '#1e2c58']} style={styles.moonCard}>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <Moon />
            <View style={{ flex: 1 }}>
              <Text style={styles.moonTitle}>Offrande lunaire</Text>
              <Text style={styles.moonSub}>Bénédiction de 30 jours · +90 ambroisie par jour</Text>
            </View>
          </View>
          <View style={styles.calRow}>
            <View style={styles.cal}>
              {Array.from({ length: 30 }, (_, i) => (
                <View key={i} style={[styles.day, state.moonDays > 0 && i < state.moonUsed % 30 && styles.dayOn]}>
                  <Text style={styles.dayText}>{i + 1}</Text>
                </View>
              ))}
            </View>
            <GoldPlate
              size="s"
              title={state.moonDays ? 'Prolonger' : eur(MOON_PRICE)}
              subtitle={state.moonDays ? `${state.moonDays} jours restants` : undefined}
              onPress={() => confirm('Offrande lunaire', '+300 ambroisie maintenant, puis +90 par jour pendant 30 jours.', MOON_PRICE, () => buyMoon(state))}
              style={{ width: 110 }}
            />
          </View>
        </LinearGradient>

        {/* Pass Odyssée */}
        <View style={styles.pass}>
          <Meander height={10} color="#c0663a" />
          <View style={styles.passHead}>
            <Image source={SHOP.navire} resizeMode="contain" style={{ width: 44, height: 44 }} />
            <Text style={styles.passTitle}>Pass Odyssée</Text>
          </View>
          <PassTrack
            level={pl}
            claimedFree={state.passFree}
            claimedHeroic={state.passHeroic}
            heroicOn={state.pass}
            onClaim={() => apply(claimPass(state))}
          />
          <Text style={styles.passLevel}>Palier {pl}/{PASS_TIERS} · 1 palier tous les {PASS_STEP} combats gagnés</Text>
          <View style={styles.passButtons}>
            <Shard
              title={claimable ? `Récupérer (${claimable})` : 'Rien à récupérer'}
              onPress={() => apply(claimPass(state))}
              disabled={!claimable}
              style={{ flex: 1 }}
            />
            <Shard
              title={state.pass ? 'Piste héroïque active' : `Piste héroïque · ${eur(PASS_PRICE)}`}
              color="#a8301a"
              onPress={() => confirm('Piste héroïque', `Débloque la piste héroïque du Pass Odyssée (${PASS_TIERS} paliers), y compris les paliers déjà atteints.`, PASS_PRICE, () => buyPass(state))}
              disabled={state.pass}
              style={{ flex: 1.2 }}
            />
          </View>
          <Meander height={10} color="#c0663a" />
        </View>

        {/* Packs */}
        <View style={styles.packsTitle} onLayout={(e) => setPacksY(e.nativeEvent.layout.y)}>
          <View style={styles.rule} />
          <Text style={styles.packsTitleText}>Offrandes d'Ambroisie</Text>
          <View style={styles.rule} />
        </View>
        <View style={styles.packs}>
          {PACKS.map(([price, gems], i) => {
            const first = !state.bought[i];
            return (
              <FadeIn key={i} delay={i * 70} style={[styles.pack, { width: packW }]}>
                <View style={styles.packHead}>
                  <Text style={styles.packGems}>{fmt(gems)}</Text>
                  <AmbrosiaIcon size={20} />
                </View>
                <Vase i={i} />
                <Text style={styles.bonus} numberOfLines={2}>{first ? 'Première offrande ×2' : `+${fmt(PACK_BONUS[i])} bonus`}</Text>
                <GoldPlate size="m" title={eur(price)} onPress={() => confirm(`${fmt(gems)} ambroisie`, first ? `Première offrande : ${fmt(gems)} + ${fmt(gems)} offertes.` : `${fmt(gems)} + ${fmt(PACK_BONUS[i])} en bonus.`, price, () => buyPack(state, i))} style={{ alignSelf: 'stretch' }} />
              </FadeIn>
            );
          })}
        </View>
        <Text style={styles.spent}>Dépensé (simulé) : {eur(state.spent)}</Text>
      </ScrollView>
      <ConfirmDialog spec={ask} onClose={() => setAsk(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  moonGlow: { position: 'absolute', width: 80, height: 80, borderRadius: 40, backgroundColor: '#ffe6a0' },
  passHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  pediment: { alignItems: 'center', marginTop: 8 },
  pedimentRoof: { width: 0, height: 0, borderLeftWidth: 110, borderRightWidth: 110, borderBottomWidth: 30, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: '#e9e2d4' },
  pedimentBody: { backgroundColor: '#e9e2d4', paddingHorizontal: 40, paddingVertical: 6, borderWidth: 2, borderColor: '#bfb3a0' },
  agora: { fontFamily: F.title, fontSize: 38, color: '#6a5040', letterSpacing: 3 },
  sim: { alignSelf: 'center', fontFamily: F.ui, fontSize: 15, color: '#3a2a1a', borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#8a7a6a', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 4, marginTop: 8, backgroundColor: 'rgba(255,255,255,0.5)' },
  moonCard: { marginHorizontal: 12, marginTop: 14, borderRadius: 6, borderWidth: 2, borderColor: C.gold, padding: 12 },
  moonTitle: { fontFamily: F.title, fontSize: 24, color: C.ink },
  moonSub: { fontFamily: F.ui, fontSize: 14, color: '#c9d4ea' },
  calRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  cal: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 3, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 4, padding: 4 },
  day: { width: 19, height: 19, borderRadius: 2, backgroundColor: '#e9e2d4', alignItems: 'center', justifyContent: 'center' },
  dayOn: { backgroundColor: C.gold },
  dayText: { fontSize: 10, fontFamily: F.uiBold, color: '#3a2a1a' },
  pass: { marginHorizontal: 8, marginTop: 14, backgroundColor: '#f2e6cc', borderRadius: 4, borderWidth: 2, borderColor: '#c9a86a', paddingHorizontal: 6, paddingVertical: 6, gap: 6 },
  passTitle: { fontFamily: F.title, fontSize: 24, color: '#6a3a1a', textAlign: 'center' },
  passLevel: { fontFamily: F.ui, fontSize: 13, color: '#6a4a2a', textAlign: 'center' },
  passButtons: { flexDirection: 'row', gap: 8 },
  packsTitle: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 12, marginTop: 18 },
  rule: { flex: 1, height: 2, backgroundColor: '#a88a5a' },
  packsTitleText: { fontFamily: F.title, fontSize: 20, color: '#4a2a18', backgroundColor: '#efe8da', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 4, borderWidth: 1.5, borderColor: '#bfa36a' },
  packs: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 16, marginTop: 12 },
  pack: { backgroundColor: '#6a2418', borderRadius: 6, borderWidth: 2, borderColor: '#3a1008', alignItems: 'center', padding: 6, gap: 2 },
  packHead: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  packGems: { fontFamily: F.uiBold, fontSize: 20, color: C.ink, ...textShadow },
  bonus: { fontFamily: F.uiBold, fontSize: 12, color: '#3a2a1a', backgroundColor: '#efe8da', paddingHorizontal: 4, borderRadius: 2, marginBottom: 4, textAlign: 'center' },
  spent: { fontFamily: F.ui, fontSize: 14, color: '#4a3a2a', textAlign: 'center', marginTop: 14 },
});
