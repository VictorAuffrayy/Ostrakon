// Carte de l'Axis : une île flottante par chapitre, de la Grèce (en bas) au Néant (en haut).
import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, ScrollViewInstance, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { CHAPTERS, CONCORD_UNLOCK, ENERGY_MAX, LEVELS, RANK_UNLOCK, RANKS, TRAIN_COST } from '../game/data';
import { useGame } from '../game/GameProvider';
import { concordCircle, fmt, team, teamPower, train, trainGain } from '../game/logic';
import { Float, Pulse } from '../ui/anim';
import { DECOR, ISLAND } from '../ui/assets';
import { HeroArt } from '../ui/HeroArt';
import { EnergyIcon, IchorIcon, LockIcon, SwordsIcon } from '../ui/icons';
import { Backdrop, compact, GoldPlate, Meander, ResourcePill, Shard, StoneSquare, tap } from '../ui/kit';
import { C, F, textShadow } from '../ui/theme';
import { ScreenProps } from './nav';

/** Île flottante d'un chapitre (illustration générée), grisée tant qu'elle est verrouillée. */
function Island({ index, dim }: { index: number; dim: boolean }) {
  return <Image source={ISLAND[index]} resizeMode="contain" style={{ width: 200, height: 170, opacity: dim ? 0.5 : 1 }} />;
}

/** Ce que l'on débloque en finissant les étapes [from, to) : rangs d'ascension, Cercle de Concorde. */
function chapterUnlocks(from: number, to: number) {
  const out: string[] = [];
  RANK_UNLOCK.forEach((v, r) => { if (v > from && v <= to) out.push(`rang ${RANKS[r].name}`); });
  if (CONCORD_UNLOCK > from && CONCORD_UNLOCK <= to) out.push('Cercle de Concorde');
  return out;
}

export function HistoireScreen({ go, open, topInset }: ScreenProps) {
  const { state, setState, showToast } = useGame();
  const { width, height } = useWindowDimensions();
  const scroll = useRef<ScrollViewInstance>(null);
  const current = Math.min(state.progress, LEVELS.length - 1);
  const [selected, setSelected] = useState(current);
  useEffect(() => setSelected(current), [current]);
  const L = LEVELS[selected];
  const power = teamPower(state);

  const onFight = () => open({ kind: 'prep', level: selected });

  const chapters = CHAPTERS.map((c, ci) => ({ c, ci })).reverse();

  return (
    <View style={{ flex: 1 }}>
      <Backdrop source={DECOR.axis} width={width} height={height} />
      <View style={[styles.header, { paddingTop: topInset + 4 }]}>
        <View style={styles.titleRow}>
          <StoneSquare onPress={() => go('temple')} color="#e9e2d4" />
          <Text style={styles.title}>L'Axis</Text>
          <ResourcePill kind="energy" value={`${state.energy}/${ENERGY_MAX}`} />
        </View>
        <Meander height={10} color="#a89a86" bg="#e9e2d4" />
        <View style={styles.teamRow}>
          {team(state).map((h) => (
            <Pressable key={h.id} onPress={() => open({ kind: 'hero', id: h.id })} style={styles.teamFace}>
              <HeroArt hero={h} width="100%" height="100%" glass={false} />
            </Pressable>
          ))}
          <View style={styles.stat}><Text style={styles.statLabel} numberOfLines={1}>Puissance</Text><Text style={styles.statValue}>⚔ {fmt(power)}</Text></View>
          <View style={styles.stat}><Text style={styles.statLabel} numberOfLines={1}>Concorde</Text><Text style={styles.statValue}>Niv. {concordCircle(state).level}</Text></View>
        </View>
      </View>

      <ScrollView ref={scroll} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })} contentContainerStyle={{ paddingVertical: 20 }}>
        {chapters.map(({ c, ci }, k) => {
          const levels = LEVELS.map((l, i) => ({ l, i })).filter(({ l }) => l.chapter === ci);
          const first = levels[0].i;
          const cleared = levels.filter(({ i }) => i < state.progress).length;
          const locked = first > state.progress;
          const done = cleared === c.levels;
          const isCurrent = L.chapter === ci;
          const starsTotal = levels.reduce((s, { i }) => s + (state.stars[i] ?? 0), 0);
          const left = k % 2 === 0;
          return (
            <View key={ci} style={[styles.island, { alignItems: left ? 'flex-start' : 'flex-end' }]}>
              <Pressable
                disabled={locked}
                // Sélectionne le niveau en cours du chapitre (ou son boss s'il est terminé).
                onPress={() => { tap(); setSelected(Math.min(state.progress, levels[levels.length - 1].i)); }}
                style={{ alignItems: 'center' }}
              >
                <Float amp={7} duration={4200 + (ci % 3) * 600} delay={ci * 250}>
                  <Island index={ci} dim={locked} />
                  {locked ? <View style={styles.lock}><LockIcon size={26} color="#f2f2f2" /></View> : null}
                </Float>
                {/* Plaque de pierre sous l'île : nom du chapitre et avancement. */}
                <View style={[styles.plaque, isCurrent && !locked && styles.plaqueOn, locked && { opacity: 0.85 }]}>
                  <Text style={styles.islandName} numberOfLines={1}>{c.pantheon === 'all' ? 'Le Néant' : c.label}</Text>
                  <Text style={styles.islandSub} numberOfLines={1}>
                    {locked ? 'Verrouillé' : done ? `Complété · ${starsTotal}/${c.levels * 3} ★` : `${c.title} · ${cleared}/${c.levels}`}
                  </Text>
                  {chapterUnlocks(first, first + c.levels).length ? (
                    <Text style={[styles.unlocks, done && { opacity: 0.6 }]} numberOfLines={2}>
                      {done ? '✓ ' : '🔓 '}{chapterUnlocks(first, first + c.levels).join(' · ')}
                    </Text>
                  ) : null}
                </View>
              </Pressable>
              {isCurrent && !locked ? (
                <View style={styles.nodes}>
                  {levels.map(({ l, i }) => {
                    const avail = i <= state.progress;
                    const on = i === selected;
                    return (
                      <Pulse key={i} active={on} scale={1.1} duration={1400}>
                        <Pressable
                          disabled={!avail}
                          onPress={() => { tap(); setSelected(i); }}
                          style={[styles.node, l.boss && styles.nodeBoss, on && styles.nodeOn, !avail && { opacity: 0.45 }]}
                        >
                          <Text style={[styles.nodeText, on && { color: '#3a2410' }]}>{l.boss ? '☠' : `${l.index + 1}`}</Text>
                        </Pressable>
                        <Text style={styles.nodeStars}>{state.stars[i] ? '★'.repeat(state.stars[i]) : ' '}</Text>
                      </Pulse>
                    );
                  })}
                </View>
              ) : null}
            </View>
          );
        })}
      </ScrollView>

      <View style={styles.bottom}>
        <View style={styles.levelInfo}>
          <Text style={styles.levelName} numberOfLines={1}>
            {CHAPTERS[L.chapter].label} · {L.boss ? `Boss : ${L.name}` : `niveau ${L.name}`}
          </Text>
          <Text numberOfLines={1} style={[styles.need, { color: power >= L.need ? '#2a6a2a' : '#a8301a' }]}>
            Puissance conseillée {fmt(L.need)} · la vôtre {fmt(power)}
          </Text>
        </View>
        <View style={styles.actions}>
          <Shard
            onPress={() => { const r = train(state); setState(r.state); showToast(r.message); }}
            style={styles.train}
            disabled={state.energy < TRAIN_COST}
          >
            <View style={{ alignItems: 'center' }}>
              <Text style={styles.trainText}>S'entraîner</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <EnergyIcon size={16} /><Text style={styles.trainCost}> {TRAIN_COST} ➜ </Text>
                <IchorIcon size={15} /><Text style={styles.trainCost}> {compact(trainGain(state))}</Text>
              </View>
            </View>
          </Shard>
          <GoldPlate
            title={selected < state.progress ? 'Rejouer' : 'Combattre'}
            icon={<SwordsIcon size={24} color="#3b2410" />}
            onPress={onFight}
            style={{ flex: 1.4 }}
            disabled={state.progress >= LEVELS.length && selected >= LEVELS.length}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: '#efe8da', borderBottomWidth: 3, borderBottomColor: '#bfa36a' },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingBottom: 6 },
  title: { fontFamily: F.title, fontSize: 36, color: '#5a4a3a' },
  teamRow: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 8 },
  teamFace: { width: 44, height: 44, borderRadius: 22, overflow: 'hidden', borderWidth: 2, borderColor: '#b8743a' },
  stat: { flex: 1, backgroundColor: '#f6f1e6', borderWidth: 1.5, borderColor: '#cfc6b6', borderRadius: 4, paddingVertical: 2, alignItems: 'center' },
  statLabel: { fontFamily: F.ui, fontSize: 12, color: '#5a4a3a' },
  statValue: { fontFamily: F.uiBold, fontSize: 18, color: '#2a1a10' },
  island: { paddingHorizontal: 20, marginBottom: 18 },
  lock: { position: 'absolute', top: 62, alignSelf: 'center', width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(20,20,30,0.55)', alignItems: 'center', justifyContent: 'center' },
  plaque: { marginTop: -10, minWidth: 150, maxWidth: 230, alignItems: 'center', paddingHorizontal: 14, paddingVertical: 4, borderRadius: 6, backgroundColor: 'rgba(239,232,218,0.92)', borderWidth: 1.5, borderColor: '#bfa36a', shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 4, shadowOffset: { width: 0, height: 2 }, elevation: 3 },
  plaqueOn: { borderColor: C.gold, borderWidth: 2.5, backgroundColor: '#f7eed8' },
  islandName: { fontFamily: F.title, fontSize: 19, color: '#3a2a1a' },
  islandSub: { fontFamily: F.uiBold, fontSize: 13, color: '#6a5a4a', marginTop: -2 },
  nodes: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, rowGap: 4, marginTop: 10, alignSelf: 'center', maxWidth: 300 },
  node: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#e9e2d4', borderWidth: 2, borderColor: '#8a7a6a', alignItems: 'center', justifyContent: 'center' },
  nodeBoss: { backgroundColor: '#c0663a', borderColor: '#5a2a12' },
  nodeOn: { backgroundColor: C.gold, borderColor: '#fff', transform: [{ scale: 1.12 }] },
  nodeText: { fontFamily: F.uiBold, fontSize: 18, color: '#3a2a1a' },
  nodeStars: { fontSize: 10, color: C.goldDark, textAlign: 'center', marginTop: 1, ...textShadow },
  bottom: { backgroundColor: 'rgba(42,12,21,0.92)', paddingHorizontal: 12, paddingTop: 8, paddingBottom: 10, gap: 8 },
  levelInfo: { alignItems: 'center' },
  levelName: { fontFamily: F.uiBold, fontSize: 17, color: C.ink, ...textShadow },
  need: { fontFamily: F.uiBold, fontSize: 14, backgroundColor: '#efe8da', paddingHorizontal: 8, borderRadius: 3, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  train: { flex: 1, minHeight: 56 },
  unlocks: { fontFamily: F.uiBold, fontSize: 11, color: '#7a3a8a', textAlign: 'center', marginTop: 1 },
  trainText: { fontFamily: F.uiBold, fontSize: 18, color: '#fff3e0', ...textShadow },
  trainCost: { fontFamily: F.uiBold, fontSize: 13, color: '#ffe8c8' },
});
