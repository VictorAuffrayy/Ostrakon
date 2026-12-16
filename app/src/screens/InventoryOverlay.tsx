// Inventaire en sac à cases : ressources et exemplaires de héros en double.
// Chaque case : icône, nombre en coin, fond selon la rareté. Toucher une case affiche son détail.
import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HERO_BY_ID, ROSTER, SOURCES } from '../game/data';
import { useGame } from '../game/GameProvider';
import { ascendCheck, fmt, spareCopies } from '../game/logic';
import { PopIn } from '../ui/anim';
import { ICON } from '../ui/assets';
import { HeroArt } from '../ui/HeroArt';
import { IchorIcon } from '../ui/icons';
import { compact, Shard, tap } from '../ui/kit';
import { Page } from '../ui/Page';
import { C, F, textShadow } from '../ui/theme';

type Kind = 'ressources' | 'heros';
type Item = { id: string; kind: Kind; name: string; count: number; tier: 0 | 1 | 2 | 3; icon: (s: number) => ReactNode; use: string; from: string };

// Fonds des cases par rareté : commun, rare, épique, légendaire.
const TIER: [string, string][] = [['#4a3a34', '#221614'], ['#2f5f9a', '#132440'], ['#6a3a9a', '#26123c'], ['#b8862a', '#4a2a0a']];
const TABS: [Kind | 'tout', string][] = [['tout', 'Tout'], ['ressources', 'Ressources'], ['heros', 'Héros']];

export function InventoryOverlay({ topInset, onClose, onOpenHero }: { topInset: number; onClose: () => void; onOpenHero: (id: string) => void }) {
  const { state } = useGame();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState<Kind | 'tout'>('tout');
  const [sel, setSel] = useState<string | null>(null);
  const cell = Math.floor((Math.min(width, 520) - 24 - 4 * 8) / 5);

  const img = (src: number | object) => (s: number) => <Image source={src as never} resizeMode="contain" style={{ width: s, height: s }} />;
  const resources: Item[] = [
    { id: 'ambroisie', kind: 'ressources', tier: 2, name: 'Ambroisie', count: state.gems, icon: img(ICON.ambroisie), use: 'Invoquer des héros à l’Oracle, faire des dons à la phratrie.', from: SOURCES.gems },
    { id: 'or', kind: 'ressources', tier: 3, name: 'Or', count: state.gold, icon: img(ICON.or), use: 'Monter les niveaux et les rangs des héros.', from: SOURCES.gold },
    { id: 'ichor', kind: 'ressources', tier: 3, name: 'Ichor', count: state.ichor, icon: (s) => <IchorIcon size={s * 0.9} />, use: 'Monter les niveaux des héros.', from: SOURCES.ichor },
    { id: 'eclats', kind: 'ressources', tier: 2, name: "Éclats d'étoile", count: state.shards, icon: img(ICON.eclats), use: 'Ascension des héros et percées tous les 10 niveaux.', from: SOURCES.shards },
    { id: 'energie', kind: 'ressources', tier: 1, name: 'Énergie', count: state.energy, icon: img(ICON.energie), use: 'S’entraîner (contre de l’ichor).', from: 'Se recharge chaque jour.' },
    { id: 'jetons', kind: 'ressources', tier: 1, name: 'Jetons de phratrie', count: state.guildCoins ?? 0, icon: (s) => <Text style={[styles.phi, { fontSize: s * 0.7 }]}>Φ</Text>, use: 'Boutique de la phratrie.', from: 'Dons à l’autel, assauts contre le boss de phratrie.' },
  ];
  const copies: Item[] = ROSTER.filter((h) => spareCopies(state, h.id) > 0).sort((a, b) => b.rarity - a.rarity).map((h) => ({
    id: h.id, kind: 'heros', tier: (h.rarity - 2) as 1 | 2 | 3, name: `Exemplaire : ${h.name}`, count: spareCopies(state, h.id),
    icon: (s) => <View style={{ width: s + 8, height: s + 8 }}><HeroArt hero={h} width="100%" height="100%" /></View>,
    use: 'Sert à l’ascension de ce héros (passer au rang suivant).', from: 'Invocations en double, Pass, événements, boutique de phratrie.',
  }));
  const items = [...resources, ...copies].filter((x) => tab === 'tout' || x.kind === tab);
  const item = [...resources, ...copies].find((x) => x.id === sel) ?? null;

  return (
    <View style={StyleSheet.absoluteFill}>
      <Page title="INVENTAIRE" subtitle={`${resources.length} ressources · ${copies.length} héros en double`} topInset={topInset} onClose={onClose} bottomPad={(item ? 260 : 90) + insets.bottom}>
        <View style={styles.grid}>
          {items.map((x) => (
            <Pressable key={x.id} onPress={() => { tap(); setSel(x.id === sel ? null : x.id); }} style={({ pressed }) => [pressed && { transform: [{ scale: 0.94 }] }]}>
              <LinearGradient colors={TIER[x.tier]} style={[styles.cell, { width: cell, height: cell }, sel === x.id && styles.cellOn]}>
                {x.icon(cell * 0.62)}
                <Text style={styles.count}>{compact(x.count)}</Text>
              </LinearGradient>
              <Text style={[styles.label, { width: cell }]} numberOfLines={2}>{x.kind === 'heros' ? HERO_BY_ID[x.id].name : x.name}</Text>
            </Pressable>
          ))}
          {!items.length ? <Text style={styles.v}>Aucun héros en double pour l’instant. Les doublons viennent des invocations.</Text> : null}
        </View>
      </Page>

      {/* Détail de la case choisie, au-dessus des onglets. */}
      {item ? (
        <PopIn style={[styles.detail, { bottom: 76 + insets.bottom }]} key={item.id}>
          <View style={styles.detailRow}>
            <LinearGradient colors={TIER[item.tier]} style={[styles.cell, { width: 62, height: 62 }]}>{item.icon(42)}</LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.big}>{fmt(item.count)}</Text>
            </View>
            <Pressable onPress={() => setSel(null)} hitSlop={10}><Text style={styles.x}>✕</Text></Pressable>
          </View>
          <Text style={styles.v}><Text style={styles.k}>Usage · </Text>{item.use}</Text>
          <Text style={styles.v}><Text style={styles.k}>Où en trouver · </Text>{item.from}</Text>
          {item.kind === 'heros' ? (
            <>
              <Text style={styles.v}>{(() => { const c = ascendCheck(state, item.id); return c.next != null ? `Prochain rang : ${c.copies} exemplaire(s) demandés` : 'Rang maximal atteint'; })()}</Text>
              <Shard title={`Voir ${HERO_BY_ID[item.id].name}`} onPress={() => onOpenHero(item.id)} />
            </>
          ) : null}
        </PopIn>
      ) : null}

      <View style={[styles.tabs, { paddingBottom: Math.max(14, insets.bottom + 6) }]}>
        {TABS.map(([t, label]) => (
          <Pressable key={t} onPress={() => { tap(); setTab(t); setSel(null); }} style={[styles.tab, tab === t && styles.tabOn]}>
            <Text style={[styles.tabText, tab === t && { color: '#3a2410' }]}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignSelf: 'center', maxWidth: 520 },
  cell: { borderRadius: 8, borderWidth: 2, borderColor: '#1a0a08', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  cellOn: { borderColor: C.goldLight },
  label: { fontFamily: F.uiBold, fontSize: 12, lineHeight: 14, color: C.ink, textAlign: 'center', marginTop: 3 },
  count: { position: 'absolute', right: 4, bottom: 1, fontFamily: F.uiBold, fontSize: 13, color: '#fff', ...textShadow },
  phi: { fontFamily: F.titleBlack, color: C.gold, ...textShadow },
  detail: { position: 'absolute', left: 10, right: 10, bottom: 76, backgroundColor: 'rgba(42,12,21,0.98)', borderRadius: 12, borderWidth: 2, borderColor: C.gold, padding: 12, gap: 6 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { fontFamily: F.title, fontSize: 18, color: C.goldLight },
  big: { fontFamily: F.uiBold, fontSize: 20, color: C.ink },
  x: { fontFamily: F.uiBold, fontSize: 20, color: C.inkDim, padding: 4 },
  k: { fontFamily: F.uiBold, color: C.goldLight },
  v: { fontFamily: F.ui, fontSize: 14, color: C.inkDim },
  tabs: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: 6, padding: 8, paddingBottom: 14, backgroundColor: '#2a0c15', borderTopWidth: 2, borderTopColor: '#8f4424' },
  tab: { flex: 1, backgroundColor: '#a8402a', paddingVertical: 10, minHeight: 44, justifyContent: 'center', borderRadius: 6, alignItems: 'center' },
  tabOn: { backgroundColor: C.gold },
  tabText: { fontFamily: F.uiBold, fontSize: 16, color: '#f6e0d0' },
});
