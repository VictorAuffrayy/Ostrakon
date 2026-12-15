// Collection : grille de cartes, filtres par rareté et par panthéon.
import { useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { PANTHEON_IDS, PANTHEONS, ROSTER } from '../game/data';
import { useGame } from '../game/GameProvider';
import { canAscend, fmt, heroLevel, heroRank } from '../game/logic';
import { IchorIcon } from '../ui/icons';
import { ICON, MEDAL } from '../ui/assets';
import { FadeIn } from '../ui/anim';
import { HeroCard } from '../ui/HeroCard';
import { compact, Meander, ScreenTitle, Shard, StoneSquare, tap } from '../ui/kit';
import { C, F } from '../ui/theme';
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
          <View style={styles.shards}>
            <Image source={ICON.eclats} style={{ width: 22, height: 22 }} />
            <Text style={styles.shardsText}>{fmt(state.shards ?? 0)}</Text>
            <IchorIcon size={18} />
            <Text style={styles.shardsText}>{compact(state.ichor ?? 0)}</Text>
          </View>
        </View>
        <Meander height={12} color="#c0663a" />
      </View>
      <FlatList
        data={list}
        keyExtractor={(h) => h.id}
        numColumns={3}
        columnWrapperStyle={{ gap: 14, paddingHorizontal: 16 }}
        contentContainerStyle={{ gap: 18, paddingBottom: 96 }}
        ListHeaderComponent={
          <View style={{ gap: 6, paddingTop: 10 }}>
            <View style={styles.chips}>{chip('all', 'Tous')}{chip('5', '★5')}{chip('4', '★4')}{chip('3', '★3')}</View>
            {PANTHEON_IDS.includes(filter as never) ? (
              <Text style={styles.filterName}>Panthéon {PANTHEONS[filter as (typeof PANTHEON_IDS)[number]].name.toLowerCase()}</Text>
            ) : null}
          </View>
        }
        renderItem={({ item, index }) => (
          <FadeIn key={`${filter}-${item.id}`} delay={Math.min(index, 11) * 45}>
          <HeroCard
            hero={item}
            width={cardW}
            locked={!state.owned[item.id]}
            rank={state.owned[item.id] ? heroRank(state, item.id) : undefined}
            level={state.owned[item.id] ? heroLevel(state, item.id) : undefined}
            canUp={canAscend(state, item.id)}
            onPress={() => (state.owned[item.id] ? open({ kind: 'hero', id: item.id }) : showToast('Pas encore invoqué.'))}
          />
          </FadeIn>
        )}
      />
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
  chips: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  filterName: { textAlign: 'center', fontFamily: F.uiBold, fontSize: 14, color: C.goldLight },
  medals: { position: 'absolute', left: 8, right: 8, bottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(26,6,9,0.94)', borderRadius: 30, borderWidth: 2, borderColor: '#8f4424', padding: 5 },
  medal: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent', opacity: 0.75 },
  medalOn: { borderColor: C.goldLight, opacity: 1, transform: [{ scale: 1.08 }] },
  all: { fontFamily: F.uiBold, fontSize: 13, color: C.goldLight },
  chip: { minWidth: 70 },
  shards: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(28,10,12,0.85)', borderRadius: 7, borderWidth: 1.5, borderColor: '#6a4a2a', paddingHorizontal: 6, height: 30 },
  shardsText: { fontFamily: F.uiBold, fontSize: 13, color: C.ink },
});
