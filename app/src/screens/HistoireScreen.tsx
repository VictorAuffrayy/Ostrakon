// Carte de l'Axis : une île flottante par chapitre, de la Grèce (en bas) au Néant (en haut).
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { CHAPTERS, chapterColor, ENERGY_MAX, LEVELS, TRAIN_COST } from '../game/data';
import { useGame } from '../game/GameProvider';
import { fight, fmt, team, teamPower, train } from '../game/logic';
import { HeroArt } from '../ui/HeroArt';
import { EnergyIcon, LockIcon, SwordsIcon } from '../ui/icons';
import { GoldPlate, Meander, ResourcePill, Shard, StoneSquare, tap } from '../ui/kit';
import { C, F, textShadow } from '../ui/theme';
import { ScreenProps } from './nav';

function Landmark({ p }: { p: string }) {
  switch (p) {
    case 'gr': return (
      <G>
        <Path d="M40 40 70 26 100 40Z" fill="#efe8da" />
        {[44, 56, 68, 80, 92].map((x) => <Rect key={x} x={x - 3} y="41" width="5" height="22" fill="#e9e2d4" />)}
        <Rect x="38" y="62" width="64" height="5" fill="#cfc6b6" />
      </G>
    );
    case 'eg': return (
      <G>
        <Path d="M40 66 68 24 96 66Z" fill="#e2b866" /><Path d="M68 24 96 66H76Z" fill="#c4964a" />
        <Path d="M88 66 102 46 116 66Z" fill="#d6ac5c" />
      </G>
    );
    case 'no': return (
      <G>
        <Path d="M36 66 64 22 92 66Z" fill="#dfe8f0" /><Path d="M64 22 74 38 64 34 56 40Z" fill="#fff" />
        <Path d="M96 66V50l-6-4 8-10 4 6 6-2-2 8 4 18Z" fill="#2a2f3a" />
      </G>
    );
    case 'ch': return (
      <G fill="#7a3a2a">
        <Path d="M50 40h40l6-6H44Z" fill="#3a4a3a" /><Rect x="56" y="40" width="28" height="12" />
        <Path d="M46 54h48l6-6H40Z" fill="#3a4a3a" /><Rect x="52" y="54" width="36" height="12" />
      </G>
    );
    case 'jp': return (
      <G fill="#b8402f">
        <Rect x="50" y="26" width="44" height="6" rx="2" /><Rect x="54" y="36" width="36" height="4" />
        <Rect x="56" y="30" width="5" height="36" /><Rect x="83" y="30" width="5" height="36" />
      </G>
    );
    case 'ce': return (
      <G fill="#9a9a8a">
        <Rect x="48" y="34" width="10" height="32" /><Rect x="82" y="34" width="10" height="32" />
        <Rect x="44" y="28" width="52" height="8" rx="2" /><Rect x="64" y="44" width="10" height="22" />
      </G>
    );
    default: return (
      <G>
        <Circle cx="70" cy="44" r="20" fill="#1a0a2a" /><Circle cx="70" cy="44" r="12" fill="none" stroke="#9a6ad0" strokeWidth="2" />
        <Circle cx="70" cy="44" r="5" fill="#000" />
      </G>
    );
  }
}

function Island({ color, p, dim }: { color: string; p: string; dim: boolean }) {
  return (
    <Svg width={170} height={120} viewBox="0 0 140 100" opacity={dim ? 0.55 : 1}>
      <Path d="M10 66 Q70 56 130 66 L112 80 96 98 78 86 64 100 50 84 30 90Z" fill="#8a6a4a" />
      <Path d="M30 80 50 84 64 100 78 86 96 98 112 80" fill="#6a4a30" />
      <Ellipse cx="70" cy="66" rx="62" ry="12" fill={dim ? '#8a8a8a' : color} />
      <Ellipse cx="70" cy="64" rx="56" ry="9" fill="#ffffff" opacity="0.18" />
      <Landmark p={p} />
    </Svg>
  );
}

export function HistoireScreen({ go, open, topInset }: ScreenProps) {
  const { state, setState, showToast } = useGame();
  const scroll = useRef<ScrollViewInstance>(null);
  const current = Math.min(state.progress, LEVELS.length - 1);
  const [selected, setSelected] = useState(current);
  useEffect(() => setSelected(current), [current]);
  const L = LEVELS[selected];
  const power = teamPower(state);

  const onFight = () => {
    const r = fight(state, selected);
    setState(r.state);
    open({ kind: 'fight', result: r.result });
  };

  const chapters = CHAPTERS.map((c, ci) => ({ c, ci })).reverse();

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={['#6a8aa8', '#9ab8cf', '#c9dbe6']} style={StyleSheet.absoluteFill} />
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
          <View style={styles.stat}><Text style={styles.statLabel}>Puissance</Text><Text style={styles.statValue}>⚔ {fmt(power)}</Text></View>
          <View style={styles.stat}><Text style={styles.statLabel}>Niveau d'équipe</Text><Text style={styles.statValue}>{state.teamLevel}/80</Text></View>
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
                <Island color={chapterColor(c)} p={c.pantheon} dim={locked} />
                {locked ? <View style={styles.lock}><LockIcon size={30} color="#f2f2f2" /></View> : null}
                <Text style={styles.islandName}>{c.pantheon === 'all' ? 'Le Néant' : `${c.label}`}</Text>
                <Text style={styles.islandSub}>
                  {locked ? 'Verrouillé' : done ? `Complété · ${starsTotal}/${c.levels * 3} ★` : `${c.title} · ${cleared}/${c.levels}`}
                </Text>
              </Pressable>
              {isCurrent && !locked ? (
                <View style={styles.nodes}>
                  {levels.map(({ l, i }) => {
                    const avail = i <= state.progress;
                    const on = i === selected;
                    return (
                      <Pressable
                        key={i}
                        disabled={!avail}
                        onPress={() => { tap(); setSelected(i); }}
                        style={[styles.node, l.boss && styles.nodeBoss, on && styles.nodeOn, !avail && { opacity: 0.45 }]}
                      >
                        <Text style={[styles.nodeText, on && { color: '#3a2410' }]}>{l.boss ? '☠' : `${l.index + 1}`}</Text>
                        {state.stars[i] ? <Text style={styles.nodeStars}>{'★'.repeat(state.stars[i])}</Text> : null}
                      </Pressable>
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
          <Text style={styles.levelName}>
            {CHAPTERS[L.chapter].label} · {L.boss ? `Boss : ${L.name}` : `niveau ${L.name}`}
          </Text>
          <Text style={[styles.need, { color: power >= L.need ? '#2a6a2a' : '#a8301a' }]}>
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
                <EnergyIcon size={16} /><Text style={styles.trainCost}> {TRAIN_COST}</Text>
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
  island: { paddingHorizontal: 24, marginBottom: 8 },
  lock: { position: 'absolute', top: 30, alignSelf: 'center' },
  islandName: { fontFamily: F.title, fontSize: 20, color: '#1f2a3a', marginTop: -6, textShadowColor: '#fff', textShadowRadius: 6, textShadowOffset: { width: 0, height: 0 } },
  islandSub: { fontFamily: F.uiBold, fontSize: 14, color: '#2a3a4a', textShadowColor: '#fff', textShadowRadius: 4, textShadowOffset: { width: 0, height: 0 } },
  nodes: { flexDirection: 'row', gap: 8, marginTop: 8, flexWrap: 'wrap' },
  node: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#e9e2d4', borderWidth: 2, borderColor: '#8a7a6a', alignItems: 'center', justifyContent: 'center' },
  nodeBoss: { backgroundColor: '#c0663a', borderColor: '#5a2a12' },
  nodeOn: { backgroundColor: C.gold, borderColor: '#fff', transform: [{ scale: 1.12 }] },
  nodeText: { fontFamily: F.uiBold, fontSize: 18, color: '#3a2a1a' },
  nodeStars: { position: 'absolute', bottom: -10, fontSize: 9, color: C.goldDark },
  bottom: { backgroundColor: 'rgba(42,12,21,0.92)', paddingHorizontal: 12, paddingTop: 8, paddingBottom: 10, gap: 8 },
  levelInfo: { alignItems: 'center' },
  levelName: { fontFamily: F.uiBold, fontSize: 17, color: C.ink, ...textShadow },
  need: { fontFamily: F.uiBold, fontSize: 14, backgroundColor: '#efe8da', paddingHorizontal: 8, borderRadius: 3, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  train: { flex: 1, minHeight: 56 },
  trainText: { fontFamily: F.uiBold, fontSize: 18, color: '#fff3e0', ...textShadow },
  trainCost: { fontFamily: F.uiBold, fontSize: 13, color: '#ffe8c8' },
});
