// Collection : grille de cartes, filtres par rareté et par panthéon.
import { useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { PANTHEON_IDS, PANTHEONS, ROSTER } from '../game/data';
import { useGame } from '../game/GameProvider';
import { awakening } from '../game/logic';
import { HeroCard } from '../ui/HeroCard';
import { Meander, ScreenTitle, Shard, StoneSquare } from '../ui/kit';
import { C } from '../ui/theme';
import { ScreenProps } from './nav';

type Filter = 'all' | '3' | '4' | '5' | (typeof PANTHEON_IDS)[number];

export function HerosScreen({ go, open, topInset }: ScreenProps) {
  const { state, showToast } = useGame();
  const { width } = useWindowDimensions();
  const [filter, setFilter] = useState<Filter>('all');
  const owned = ROSTER.filter((h) => state.owned[h.id]).length;
  const cardW = (width - 16 * 2 - 14 * 2) / 3;
  const list = ROSTER.filter((h) => filter === 'all' || String(h.rarity) === filter || h.pantheon === filter)
    // Héros obtenus d'abord, puis par rareté.
    .sort((a, b) => Number(!!state.owned[b.id]) - Number(!!state.owned[a.id]) || b.rarity - a.rarity);

  const chip = (f: Filter, label: string) => (
    <Shard key={f} title={label} active={filter === f} onPress={() => setFilter(f)} style={styles.chip} textStyle={{ fontSize: 15 }} />
  );

  return (
    <View style={{ flex: 1, backgroundColor: C.wine }}>
      <View style={{ paddingTop: topInset + 4 }}>
        <Meander height={12} color="#c0663a" />
        <View style={styles.header}>
          <StoneSquare onPress={() => go('temple')} />
          <ScreenTitle title="HÉROS" subtitle={`${owned} / ${ROSTER.length} héros`} />
          <View style={{ width: 44 }} />
        </View>
        <Meander height={12} color="#c0663a" />
      </View>
      <FlatList
        data={list}
        keyExtractor={(h) => h.id}
        numColumns={3}
        columnWrapperStyle={{ gap: 14, paddingHorizontal: 16 }}
        contentContainerStyle={{ gap: 18, paddingBottom: 24 }}
        ListHeaderComponent={
          <View style={{ gap: 6, paddingTop: 10 }}>
            <View style={styles.chips}>{chip('all', 'Tous')}{chip('5', '★5')}{chip('4', '★4')}{chip('3', '★3')}</View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
              {PANTHEON_IDS.map((p) => chip(p, PANTHEONS[p].name))}
            </ScrollView>
          </View>
        }
        renderItem={({ item }) => (
          <HeroCard
            hero={item}
            width={cardW}
            locked={!state.owned[item.id]}
            awakening={awakening(state, item.id)}
            onPress={() => (state.owned[item.id] ? open({ kind: 'hero', id: item.id }) : showToast('Pas encore invoqué.'))}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 6 },
  chips: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  chipsScroll: { gap: 6, paddingHorizontal: 12 },
  chip: { minWidth: 70 },
});
