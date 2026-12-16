// Taux affichés (exigence Apple et Google), historique des tirages et outils de test.
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { FEATURED, FEATURED_4, HERO_BY_ID, PACK_BONUS, PACKS, PULL_COST, RARITY_COLOR, RATE_4, RATE_5 } from '../game/data';
import { resetState, useGame } from '../game/GameProvider';
import { eur, featured4Share, fmt, heroRates, nextDay } from '../game/logic';
import { Meander, ScreenTitle, Shard, tap } from '../ui/kit';
import { C, F } from '../ui/theme';

export function RatesSheet({ onClose, topInset }: { onClose: () => void; topInset: number }) {
  const { state, setState, showToast } = useGame();
  const [price, gems] = PACKS[5];
  const worst = 180 * PULL_COST;
  const worstCost = (worst / (gems + PACK_BONUS[5])) * price;
  const pct = (x: number) => `${(x * 100).toLocaleString('fr-FR', { maximumFractionDigits: 2, minimumFractionDigits: 1 })} %`;
  const tiers = [[5, RATE_5], [4, RATE_4], [3, 1 - RATE_5 - RATE_4]] as const;
  const names4 = FEATURED_4.map((id) => HERO_BY_ID[id].name).join(', ');
  const avg = state.pityAt5.length ? Math.round(state.pityAt5.reduce((a, b) => a + b, 0) / state.pityAt5.length) : '–';

  const Row = ({ k, v }: { k: string; v: string | number }) => (
    <View style={styles.kv}><Text style={styles.k}>{k}</Text><Text style={styles.v}>{v}</Text></View>
  );

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: C.wine }]}>
      <View style={{ paddingTop: topInset + 6 }}>
        <ScreenTitle title="Taux" />
        <Meander height={10} color="#8f4424" style={{ marginTop: 6 }} />
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.dim}>Probabilités affichées avant tout achat, comme l'exigent Apple et Google.</Text>
        {tiers.map(([r, v]) => (
          <View key={r} style={styles.rate}>
            <Text style={[styles.rateLabel, { color: RARITY_COLOR[r] }]}>★{r}</Text>
            <View style={styles.bar}><View style={[styles.barFill, { width: `${Math.max(v * 100, 1.5)}%`, backgroundColor: RARITY_COLOR[r] }]} /></View>
            <Text style={styles.rateValue}>{pct(v)}</Text>
          </View>
        ))}

        <Text style={styles.h}>Faveur des dieux</Text>
        <Text style={styles.p}>• ★5 garanti au plus tard au 90e tirage. Dès le 74e, la chance augmente de 6 points par tirage. Taux réel moyen : environ 1,6 %.</Text>
        <Text style={styles.p}>• ★4 ou mieux garanti tous les 10 tirages. {Math.round(featured4Share() * 100)} % des ★4 sont {names4}.</Text>
        <Text style={styles.p}>• 50/50 sur {HERO_BY_ID[FEATURED].name}. Si le ★5 n'est pas {HERO_BY_ID[FEATURED].name}, le suivant l'est.</Text>
        <Text style={styles.p}>• La faveur est conservée d'une bannière limitée à l'autre.</Text>

        <Text style={styles.h}>Taux par héros</Text>
        <Text style={styles.dimSmall}>Taux de base, avant la faveur des dieux.</Text>
        {heroRates().map(({ hero, rate }) => (
          <View key={hero.id} style={styles.kv}>
            <Text style={[styles.k, { color: RARITY_COLOR[hero.rarity] }]}>
              {'★'.repeat(hero.rarity)} {hero.name}{hero.id === FEATURED || FEATURED_4.includes(hero.id) ? ' · en vedette' : ''}
            </Text>
            <Text style={styles.v}>{pct(rate)}</Text>
          </View>
        ))}

        <Text style={styles.h}>Zeus au pire</Text>
        <Row k="Tirages" v="180" />
        <Row k="Ambroisie" v={fmt(worst)} />
        <Row k="Coût au meilleur pack" v={`≈ ${eur(Math.round(worstCost))}`} />

        <Text style={styles.h}>Vos statistiques</Text>
        <Row k="Tirages" v={fmt(state.totalPulls)} />
        <Row k="★5 obtenus" v={state.pityAt5.length} />
        <Row k="Faveur moyenne au ★5" v={avg} />
        <Row k="Dépensé (simulé)" v={eur(state.spent)} />

        <Text style={styles.h}>Historique (30 derniers)</Text>
        {state.history.length ? state.history.map(([id, n], i) => {
          const h = HERO_BY_ID[id];
          return (
            <View key={i} style={styles.kv}>
              <Text style={[styles.k, { color: RARITY_COLOR[h.rarity], fontFamily: h.rarity > 3 ? F.uiBold : F.ui }]}>{'★'.repeat(h.rarity)} {h.name}</Text>
              <Text style={styles.dimSmall}>tirage n° {n}</Text>
            </View>
          );
        }) : <Text style={styles.dim}>Aucun tirage pour le moment.</Text>}

        <Text style={styles.h}>Outils de test</Text>
        <View style={styles.tools}>
          <Shard title="Jour suivant" onPress={() => { setState(nextDay(state)); showToast('Un jour a passé : énergie rechargée.'); }} />
          <Shard title="+10 000 ambroisie" onPress={() => { setState({ ...state, gems: state.gems + 10000 }); showToast('+10 000 ambroisie'); }} />
          <Shard title="+50 000 or et ichor" onPress={() => { setState({ ...state, gold: state.gold + 50000, ichor: state.ichor + 50000, shards: state.shards + 100 }); showToast('+50 000 or · +50 000 ichor · +100 éclats'); }} />
          <Shard title="Réinitialiser" color="#7a2a1a" onPress={() => { setState(resetState(state)); showToast('Partie réinitialisée.'); onClose(); }} />
        </View>
      </ScrollView>
      <Pressable onPress={() => { tap(); onClose(); }} style={[styles.close, { top: topInset + 8 }]} accessibilityLabel="Fermer">
        <Text style={styles.closeText}>✕</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { padding: 16, paddingBottom: 40, gap: 6 },
  dim: { fontFamily: F.ui, fontSize: 15, color: C.inkDim },
  dimSmall: { fontFamily: F.ui, fontSize: 14, color: C.inkDim },
  rate: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rateLabel: { fontFamily: F.uiBold, fontSize: 17, width: 34 },
  bar: { flex: 1, height: 10, backgroundColor: '#1a0609', borderRadius: 5, overflow: 'hidden' },
  barFill: { height: 10, borderRadius: 5 },
  rateValue: { fontFamily: F.uiBold, fontSize: 15, color: C.ink, width: 58, textAlign: 'right' },
  h: { fontFamily: F.title, fontSize: 20, color: C.goldLight, marginTop: 14 },
  p: { fontFamily: F.ui, fontSize: 15, color: C.ink },
  kv: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(255,255,255,0.15)', paddingVertical: 4 },
  k: { fontFamily: F.ui, fontSize: 15, color: C.ink },
  v: { fontFamily: F.uiBold, fontSize: 15, color: C.ink },
  tools: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  close: { position: 'absolute', right: 14, width: 42, height: 42, borderRadius: 21, backgroundColor: '#e9e2d4', borderWidth: 2, borderColor: '#8a7a6a', alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 20, color: '#5a4a3a', fontWeight: '700' },
});
