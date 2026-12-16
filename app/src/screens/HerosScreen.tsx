// Collection en deux onglets :
// « Mes héros » : vignettes compactes des héros obtenus, triées par puissance (▲ = ascension possible) ;
// « Galerie » : les cartes de tout le roster, les héros à invoquer estompés mais consultables.
// Filtres par rareté en haut, par panthéon dans la barre de médaillons en bas.
import { useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Hero, PANTHEON_IDS, PANTHEONS, ROSTER } from '../game/data';
import { useGame } from '../game/GameProvider';
import { canAscend, fmt, heroLevel, heroPower, heroRank } from '../game/logic';
import { FadeIn } from '../ui/anim';
import { ICON, MEDAL } from '../ui/assets';
import { HeroCard } from '../ui/HeroCard';
import { HeroTile } from '../ui/HeroTile';
import { IchorIcon } from '../ui/icons';
import { compact, Meander, ScreenTitle, Shard, StoneSquare, tap } from '../ui/kit';
import { C, F, FILL } from '../ui/theme';
import { ScreenProps } from './nav';
import { Coach } from '../ui/Coach';

type Filter = 'all' | '3' | '4' | '5' | (typeof PANTHEON_IDS)[number];
type Mode = 'mine' | 'gallery';

export function HerosScreen({ go, open, topInset }: ScreenProps) {
  const { state } = useGame();
  const { width } = useWindowDimensions();
  const [filter, setFilter] = useState<Filter>('all');
  const [view, setView] = useState<Mode>('mine');
  const ownedCount = ROSTER.filter((h) => state.owned[h.id]).length;
  const match = (h: Hero) => filter === 'all' || String(h.rarity) === filter || h.pantheon === filter;

  const mine = ROSTER.filter((h) => state.owned[h.id] && match(h)).sort((a, b) => heroPower(state, b) - heroPower(state, a) || b.rarity - a.rarity);
  const gallery = ROSTER.filter(match).sort((a, b) => b.rarity - a.rarity || Number(!!state.owned[b.id]) - Number(!!state.owned[a.id]));
  const ascendable = ROSTER.some((h) => state.owned[h.id] && canAscend(state, h.id));

  const cols = view === 'mine' ? 5 : 3;
  const gap = view === 'mine' ? 10 : 14;
  const cell = Math.floor((width - 16 * 2 - gap * (cols - 1)) / cols) - 1;

  const chip = (f: Filter, label: string) => (
    <Shard key={f} title={label} active={filter === f} onPress={() => setFilter(f)} style={styles.chip} textStyle={{ fontSize: 14 }} />
  );

  const header = (
    <View style={{ gap: 6, paddingTop: 10, paddingBottom: 4 }}>
      <View style={styles.chips}>{chip('all', 'Tous')}{chip('5', '★5')}{chip('4', '★4')}{chip('3', '★3')}</View>
      {PANTHEON_IDS.includes(filter as never) ? (
        <Text style={styles.filterName}>Panthéon {PANTHEONS[filter as (typeof PANTHEON_IDS)[number]].name.toLowerCase()}</Text>
      ) : null}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.wine }}>
      <View style={{ paddingTop: topInset + 4 }}>
        <Meander height={12} color="#c0663a" />
        <View style={styles.header}>
          <StoneSquare onPress={() => go('temple')} />
          <ScreenTitle title="HÉROS" subtitle={`${ownedCount} / ${ROSTER.length} héros`} />
          <View style={styles.shards}>
            <Image source={ICON.eclats} style={{ width: 22, height: 22 }} />
            <Text style={styles.shardsText}>{fmt(state.shards ?? 0)}</Text>
            <IchorIcon size={18} />
            <Text style={styles.shardsText}>{compact(state.ichor ?? 0)}</Text>
          </View>
        </View>
        {/* Onglets */}
        <View style={styles.tabs}>
          {([['mine', 'Mes héros'], ['gallery', 'Galerie']] as const).map(([v, label]) => (
            <Pressable key={v} onPress={() => { tap(); setView(v); }} style={[styles.tab, view === v && styles.tabOn]}>
              <Text style={[styles.tabText, view === v && { color: '#3b2410' }]}>{label}</Text>
              {v === 'mine' && ascendable ? <View style={styles.dot} /> : null}
            </Pressable>
          ))}
        </View>
        <Meander height={10} color="#c0663a" />
      </View>

      {view === 'mine' ? (
        <FlatList
          key="mine"
          data={mine}
          keyExtractor={(h) => h.id}
          numColumns={5}
          columnWrapperStyle={{ gap, paddingHorizontal: 16 }}
          contentContainerStyle={{ gap: 12, paddingBottom: 96 }}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <Text style={styles.empty}>
              Aucun héros obtenu avec ce filtre. Consultez la Galerie ou invoquez à l&apos;Oracle.
            </Text>
          }
          renderItem={({ item, index }) => (
            <FadeIn key={`${filter}-${item.id}`} delay={Math.min(index, 14) * 30} style={{ width: cell, alignItems: 'center' }}>
              <Coach id={index === 0 ? 'heros-first' : ''}>
                <HeroTile
                  hero={item}
                  size={cell}
                  rank={heroRank(state, item.id)}
                  level={heroLevel(state, item.id)}
                  canUp={canAscend(state, item.id)}
                  onPress={() => open({ kind: 'hero', id: item.id })}
                />
              </Coach>
              <Text style={styles.tileName} numberOfLines={2}>{item.name}</Text>
            </FadeIn>
          )}
        />
      ) : (
        <FlatList
          key="gallery"
          data={gallery}
          keyExtractor={(h) => h.id}
          numColumns={3}
          columnWrapperStyle={{ gap, paddingHorizontal: 16 }}
          contentContainerStyle={{ gap: 18, paddingBottom: 96 }}
          ListHeaderComponent={header}
          renderItem={({ item, index }) => {
            const has = !!state.owned[item.id];
            return (
              <FadeIn key={`${filter}-${item.id}`} delay={Math.min(index, 11) * 40}>
                <View style={{ opacity: has ? 1 : 0.55 }}>
                  <HeroCard
                    hero={item}
                    width={cell}
                    rank={has ? heroRank(state, item.id) : undefined}
                    level={has ? heroLevel(state, item.id) : undefined}
                    onPress={() => open({ kind: 'hero', id: item.id })}
                  />
                  {!has ? <View pointerEvents="none" style={[FILL, styles.sepia]} /> : null}
                </View>
                {!has ? <View pointerEvents="none" style={styles.missing}><Text style={styles.missingText}>À invoquer</Text></View> : null}
              </FadeIn>
            );
          }}
        />
      )}

      {/* Barre de panthéons en bas, à portée de pouce. */}
      <View style={styles.medals}>
        <Pressable onPress={() => { tap(); setFilter('all'); }} style={[styles.medal, filter === 'all' && styles.medalOn]}>
          <Text style={styles.all}>Tous</Text>
        </Pressable>
        {PANTHEON_IDS.map((p) => (
          <Pressable key={p} onPress={() => { tap(); setFilter(filter === p ? 'all' : p); }} style={[styles.medal, filter === p && styles.medalOn]} accessibilityLabel={PANTHEONS[p].name}>
            <Image source={MEDAL[p]} resizeMode="contain" style={{ width: '100%', height: '100%' }} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 6 },
  tabs: { flexDirection: 'row', gap: 6, paddingHorizontal: 16 },
  tab: {
    flex: 1, alignItems: 'center', paddingVertical: 7, borderTopLeftRadius: 8, borderTopRightRadius: 8, backgroundColor: C.terracottaDark,
    borderWidth: 1.5, borderBottomWidth: 0, borderColor: '#5a2a14',
  },
  tabOn: { backgroundColor: C.gold, borderColor: C.goldLight },
  tabText: { fontFamily: F.uiBold, fontSize: 16, color: '#f6e0d0' },
  dot: { position: 'absolute', top: 4, right: 10, width: 12, height: 12, borderRadius: 6, backgroundColor: '#e02a20', borderWidth: 2, borderColor: '#fff' },
  chips: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  chip: { minWidth: 64 },
  filterName: { textAlign: 'center', fontFamily: F.uiBold, fontSize: 14, color: C.goldLight },
  tileName: { fontFamily: F.uiBold, fontSize: 12, lineHeight: 14, color: C.ink, marginTop: 3, maxWidth: '100%', textAlign: 'center' },
  empty: { fontFamily: F.ui, fontSize: 15, color: C.inkDim, textAlign: 'center', paddingHorizontal: 30, paddingTop: 30 },
  sepia: { backgroundColor: 'rgba(60,40,20,0.35)', borderRadius: 8 },
  missing: {
    position: 'absolute', alignSelf: 'center', top: '42%', backgroundColor: 'rgba(26,6,9,0.9)', borderWidth: 1, borderColor: C.gold,
    borderRadius: 4, paddingHorizontal: 6, paddingVertical: 1,
  },
  missingText: { fontFamily: F.uiBold, fontSize: 12, color: C.goldLight },
  medals: {
    position: 'absolute', left: 8, right: 8, bottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: 'rgba(26,6,9,0.94)', borderRadius: 30, borderWidth: 2, borderColor: '#8f4424', padding: 5,
  },
  medal: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent', opacity: 0.75 },
  medalOn: { borderColor: C.goldLight, opacity: 1, transform: [{ scale: 1.08 }] },
  all: { fontFamily: F.uiBold, fontSize: 13, color: C.goldLight },
  shards: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(28,10,12,0.85)', borderRadius: 7, borderWidth: 1.5, borderColor: '#6a4a2a', paddingHorizontal: 6, height: 30 },
  shardsText: { fontFamily: F.uiBold, fontSize: 13, color: C.ink },
});
