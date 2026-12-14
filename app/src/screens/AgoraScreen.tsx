// Boutique simulée : Offrande lunaire, Passe Odyssée et packs d'ambroisie. Aucun paiement réel.
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { MOON_PRICE, PACK_BONUS, PACKS, PASS_PRICE } from '../game/data';
import { useGame } from '../game/GameProvider';
import { buyMoon, buyPack, buyPass, claimPass, eur, fmt, passClaimable, passLevel } from '../game/logic';
import { AmbrosiaIcon } from '../ui/icons';
import { GoldPlate, Meander, ResourceBar, Shard } from '../ui/kit';
import { C, F, textShadow } from '../ui/theme';
import { ScreenProps } from './nav';

/** Vase de plus en plus riche selon la taille du pack. */
function Vase({ i }: { i: number }) {
  const gold = i === 5;
  const body = gold ? '#e2b04a' : i >= 2 ? '#3a1a10' : '#c0663a';
  const band = gold ? '#9c6a1f' : '#c0663a';
  const crystals = Math.min(2 + i * 2, 12);
  return (
    <Svg width={92} height={92} viewBox="0 0 100 100">
      {i === 3 ? <Path d="M20 50c-14-6-18-16-16-24 8 6 14 10 22 12ZM80 50c14-6 18-16 16-24-8 6-14 10-22 12Z" fill="#c0663a" /> : null}
      <Path d="M38 20h24l-2 8c14 6 20 18 18 32-2 16-14 26-28 26S24 76 22 60c-2-14 4-26 18-32Z" fill={body} />
      <Path d="M26 54h48v8H26Z" fill={band} />
      {i >= 2 ? <Path d="M30 58h40" stroke={gold ? '#fff2c0' : '#e0a070'} strokeWidth="1.5" strokeDasharray="4 3" /> : null}
      {Array.from({ length: crystals }, (_, k) => {
        const x = 34 + ((k * 13) % 32);
        const y = 22 - (k % 3) * 5;
        return <Path key={k} d={`M${x} ${y + 10}l4-10 4 10-4 6Z`} fill="#8fe6fa" stroke="#e8fcff" strokeWidth="0.8" />;
      })}
      <G>
        <Path d="M70 84l5-10 5 10-5 6Z" fill="#8fe6fa" />
        <Path d="M80 88l4-8 4 8-4 5Z" fill="#8fe6fa" />
      </G>
    </Svg>
  );
}

function Moon() {
  return (
    <Svg width={84} height={84} viewBox="0 0 84 84">
      <Path d="M52 8a34 34 0 1 0 22 58A28 28 0 1 1 52 8Z" fill="#f0d27a" />
      <Circle cx="70" cy="14" r="2" fill="#fff" />
      <Circle cx="76" cy="40" r="1.5" fill="#fff" />
      <Ellipse cx="34" cy="46" rx="4" ry="3" fill="#d9b25a" />
    </Svg>
  );
}

export function AgoraScreen({ go, topInset }: ScreenProps) {
  const { state, setState, showToast } = useGame();
  const { width } = useWindowDimensions();
  const apply = (r: { state: typeof state; message: string }) => { setState(r.state); showToast(r.message); };
  const pl = passLevel(state);
  const claimable = passClaimable(state);
  const packW = (width - 16 * 2 - 10 * 2) / 3;

  return (
    <View style={{ flex: 1, backgroundColor: '#d9c8a6' }}>
      <LinearGradient colors={['#bcd0e0', '#e9e2d4', '#d9c8a6']} locations={[0, 0.25, 0.5]} style={StyleSheet.absoluteFill} />
      <View style={{ paddingTop: topInset + 6, paddingHorizontal: 10 }}>
        <ResourceBar gems={state.gems} gold={state.gold} onShop={() => {}} />
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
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
              onPress={() => apply(buyMoon(state))}
              style={{ width: 110 }}
            />
          </View>
        </LinearGradient>

        {/* Passe Odyssée */}
        <View style={styles.pass}>
          <Meander height={10} color="#c0663a" />
          <Text style={styles.passTitle}>⛵ Passe Odyssée</Text>
          {(['Gratuit', 'Héroïque'] as const).map((track) => {
            const heroic = track === 'Héroïque';
            const claimed = heroic ? state.passHeroic : state.passFree;
            return (
              <View key={track} style={styles.track}>
                <Text style={styles.trackLabel}>{track}</Text>
                <View style={styles.trackNodes}>
                  {Array.from({ length: 10 }, (_, i) => {
                    const reached = i < pl && (!heroic || state.pass);
                    const got = i < claimed;
                    return (
                      <View key={i} style={[styles.reward, heroic && styles.rewardHeroic, reached && styles.rewardReached, got && styles.rewardGot]}>
                        <Text style={styles.rewardText}>{heroic ? (i === 9 ? 'skin' : '120') : '60'}</Text>
                        {heroic && !state.pass ? <Text style={styles.lockMini}>🔒</Text> : null}
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          })}
          <Text style={styles.passLevel}>Palier {pl}/10 · un palier tous les 2 combats gagnés</Text>
          <View style={styles.passButtons}>
            <Shard
              title={claimable ? `Récupérer ${fmt(claimable)}` : 'Rien à récupérer'}
              onPress={() => apply(claimPass(state))}
              disabled={!claimable}
              style={{ flex: 1 }}
            />
            <Shard
              title={state.pass ? 'Piste héroïque active' : `Piste héroïque · ${eur(PASS_PRICE)}`}
              color="#a8301a"
              onPress={() => apply(buyPass(state))}
              disabled={state.pass}
              style={{ flex: 1.2 }}
            />
          </View>
          <Meander height={10} color="#c0663a" />
        </View>

        {/* Packs */}
        <View style={styles.packsTitle}>
          <View style={styles.rule} />
          <Text style={styles.packsTitleText}>Offrandes d'Ambroisie</Text>
          <View style={styles.rule} />
        </View>
        <View style={styles.packs}>
          {PACKS.map(([price, gems], i) => {
            const first = !state.bought[i];
            return (
              <View key={i} style={[styles.pack, { width: packW }]}>
                <View style={styles.packHead}>
                  <Text style={styles.packGems}>{fmt(gems)}</Text>
                  <AmbrosiaIcon size={20} />
                </View>
                <Vase i={i} />
                <Text style={styles.bonus}>{first ? 'Première offrande ×2' : `+${fmt(PACK_BONUS[i])} bonus`}</Text>
                <GoldPlate size="s" title={eur(price)} onPress={() => apply(buyPack(state, i))} style={{ alignSelf: 'stretch' }} />
              </View>
            );
          })}
        </View>
        <Text style={styles.spent}>Dépensé (simulé) : {eur(state.spent)}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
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
  day: { width: 17, height: 17, borderRadius: 2, backgroundColor: '#e9e2d4', alignItems: 'center', justifyContent: 'center' },
  dayOn: { backgroundColor: C.gold },
  dayText: { fontSize: 8, fontFamily: F.uiBold, color: '#3a2a1a' },
  pass: { marginHorizontal: 12, marginTop: 14, backgroundColor: '#f2e6cc', borderRadius: 4, borderWidth: 2, borderColor: '#c9a86a', paddingHorizontal: 8, paddingVertical: 6, gap: 6 },
  passTitle: { fontFamily: F.title, fontSize: 24, color: '#6a3a1a', textAlign: 'center' },
  track: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  trackLabel: { fontFamily: F.uiBold, fontSize: 13, color: '#6a3a1a', width: 54 },
  trackNodes: { flex: 1, flexDirection: 'row', gap: 3 },
  reward: { flex: 1, aspectRatio: 1, borderRadius: 4, backgroundColor: '#cfc0a0', borderWidth: 1.5, borderColor: '#8a6a3a', alignItems: 'center', justifyContent: 'center', opacity: 0.6 },
  rewardHeroic: { backgroundColor: '#d9a441' },
  rewardReached: { opacity: 1, borderColor: '#3a2410' },
  rewardGot: { backgroundColor: '#8aa86a', opacity: 0.7 },
  rewardText: { fontFamily: F.uiBold, fontSize: 9, color: '#3a2410' },
  lockMini: { position: 'absolute', top: -6, right: -4, fontSize: 9 },
  passLevel: { fontFamily: F.ui, fontSize: 13, color: '#6a4a2a', textAlign: 'center' },
  passButtons: { flexDirection: 'row', gap: 8 },
  packsTitle: { flexDirection: 'row', alignItems: 'center', gap: 8, marginHorizontal: 12, marginTop: 18 },
  rule: { flex: 1, height: 2, backgroundColor: '#a88a5a' },
  packsTitleText: { fontFamily: F.title, fontSize: 20, color: '#4a2a18', backgroundColor: '#efe8da', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 4, borderWidth: 1.5, borderColor: '#bfa36a' },
  packs: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 16, marginTop: 12 },
  pack: { backgroundColor: '#6a2418', borderRadius: 6, borderWidth: 2, borderColor: '#3a1008', alignItems: 'center', padding: 6, gap: 2 },
  packHead: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  packGems: { fontFamily: F.uiBold, fontSize: 20, color: C.ink, ...textShadow },
  bonus: { fontFamily: F.uiBold, fontSize: 11, color: '#3a2a1a', backgroundColor: '#efe8da', paddingHorizontal: 4, borderRadius: 2, marginBottom: 4, textAlign: 'center' },
  spent: { fontFamily: F.ui, fontSize: 14, color: '#4a3a2a', textAlign: 'center', marginTop: 14 },
});
