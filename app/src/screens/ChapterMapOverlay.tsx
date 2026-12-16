// Carte d'un chapitre : un chemin de 50 niveaux qui monte, du bas (niveau 1) vers le boss (en haut).
// Un gardien d'étape tous les 10 niveaux. Appuyer sur un niveau débloqué le sélectionne ; « Combattre » ouvre la préparation.
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, ScrollViewInstance, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { CHAPTERS, chapterColor, chapterStart, levelAt, LEVELS, MODES } from '../game/data';
import { useGame } from '../game/GameProvider';
import { favoriteHero, fmt, levelRewards, progressOf, starKey, starMaskOf, teamPower } from '../game/logic';
import { Float, Glow, Pulse } from '../ui/anim';
import { arenaOf, foeOf, ICON } from '../ui/assets';
import { HeroArt } from '../ui/HeroArt';
import { ObjectiveList } from '../ui/ObjectiveList';
import { IchorIcon, LockIcon, SwordsIcon } from '../ui/icons';
import { Backdrop, GoldPlate, Meander, StoneSquare, tap } from '../ui/kit';
import { C, F, textShadow } from '../ui/theme';
import { Coach } from '../ui/Coach';

const STEP = 84; // écart vertical entre deux niveaux
const NODE = 48;
const ELITE = 64;
const BOSS = 120;

export function ChapterMapOverlay({ chapter, topInset, onClose, onFight }: {
  chapter: number; topInset: number; onClose: () => void; onFight: (level: number) => void;
}) {
  const { state } = useGame();
  const { width, height } = useWindowDimensions();
  const scroll = useRef<ScrollViewInstance>(null);
  const c = CHAPTERS[chapter];
  const first = chapterStart(chapter);
  const count = c.levels;
  const mode = state.mode ?? 0;
  const progress = progressOf(state, mode);
  const current = Math.min(Math.max(progress, first), first + count - 1);
  const [selected, setSelected] = useState(current);
  const L = levelAt(mode, selected);
  const power = teamPower(state);
  const cleared = Math.max(0, Math.min(count, progress - first));
  const starsTotal = Array.from({ length: count }, (_, k) => state.stars[starKey(mode, first + k)] ?? 0).reduce((a, b) => a + b, 0);
  const color = chapterColor(c);

  // Position de chaque niveau : un chemin en lacets ; niveau 1 en bas, boss en haut.
  const topPad = BOSS + 130; // place pour l'en-tête
  const bottomPad = 300; // place pour le panneau du niveau
  const total = topPad + count * STEP + bottomPad;
  const pos = useMemo(() => Array.from({ length: count }, (_, k) => {
    const boss = k === count - 1;
    const x = boss ? width / 2 : width / 2 + Math.sin(k * 0.62) * (width * 0.3);
    const y = total - bottomPad - k * STEP;
    return { x, y };
  }), [count, width, total, bottomPad]);
  const path = useMemo(() => pos.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' '), [pos]);
  // Portion du chemin déjà parcourue.
  const donePath = useMemo(() => pos.slice(0, cleared + 1).map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' '), [pos, cleared]);

  useEffect(() => {
    const k = current - first;
    const t = setTimeout(() => scroll.current?.scrollTo({ y: Math.max(0, pos[k].y - height * 0.45), animated: false }), 50);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hero = favoriteHero(state);
  const ratio = power / L.need;
  const { gold, ichor, gems: firstGems } = levelRewards(L, mode);
  const gems = selected >= progress ? firstGems : 0;

  return (
    <View style={StyleSheet.absoluteFill}>
      <Backdrop source={arenaOf(chapter)} width={width} height={height} />
      <LinearGradient colors={['rgba(14,6,8,0.75)', 'rgba(14,6,8,0.35)', 'rgba(14,6,8,0.8)']} style={StyleSheet.absoluteFill} />

      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ height: total }} showsVerticalScrollIndicator={false}>
        <Svg width={width} height={total} style={StyleSheet.absoluteFill}>
          <Path d={path} stroke="rgba(240,225,190,0.35)" strokeWidth={10} strokeDasharray="2 14" strokeLinecap="round" fill="none" />
          <Path d={donePath} stroke={C.gold} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.9} />
        </Svg>

        {pos.map((p, k) => {
          const i = first + k;
          const l = LEVELS[i];
          const done = i < progress;
          const open = i <= progress;
          const isCurrent = i === progress;
          const on = i === selected;
          const size = l.boss ? BOSS : l.elite ? ELITE : NODE;
          const stars = state.stars[starKey(mode, i)] ?? 0;
          const node = (
            <Pressable
              disabled={!open}
              onPress={() => { tap(); setSelected(i); }}
              style={[
                styles.node,
                { width: size, height: size, borderRadius: size / 2 },
                l.elite && styles.elite,
                l.boss && styles.boss,
                done && styles.done,
                isCurrent && styles.current,
                on && styles.selected,
                !open && styles.locked,
              ]}
            >
              {l.boss || l.elite ? (
                <Image source={foeOf(l)} resizeMode="contain" style={{ width: size * 0.82, height: size * 0.82, opacity: open ? 1 : 0.45 }} />
              ) : !open ? (
                <LockIcon size={18} color="#cfc6b6" />
              ) : (
                <Text style={[styles.num, done && { color: '#3a2410' }]}>{k + 1}</Text>
              )}
            </Pressable>
          );
          return (
            <View key={i} style={[styles.slot, { left: p.x - size / 2, top: p.y - size / 2, width: size }]}>
              {isCurrent ? <Glow style={[styles.halo, { width: size + 26, height: size + 26, borderRadius: (size + 26) / 2, left: -13, top: -13 }]} min={0.2} max={0.7} duration={1400} /> : null}
              {isCurrent ? <Pulse scale={1.08} duration={1300}>{node}</Pulse> : node}
              {l.boss || l.elite ? (
                <Text style={[styles.tag, l.boss && { fontSize: 14, color: '#ffd0c0' }]} numberOfLines={1}>{l.boss ? l.name : `Gardien ${k + 1}`}</Text>
              ) : null}
              {done ? <Text style={styles.stars}>{'★'.repeat(stars)}<Text style={{ color: 'rgba(255,255,255,0.25)' }}>{'★'.repeat(3 - stars)}</Text></Text> : null}
              {/* Le héros favori marche sur le chemin, au niveau en cours. */}
              {isCurrent ? (
                <Float amp={5} duration={1600} style={[styles.avatar, { left: size / 2 + 10 }]}>
                  <View style={styles.avatarRing}><HeroArt hero={hero} width="100%" height="100%" /></View>
                </Float>
              ) : null}
            </View>
          );
        })}
      </ScrollView>

      {/* En-tête : retour, chapitre, avancement. */}
      <View style={[styles.header, { paddingTop: topInset + 6 }]}>
        <StoneSquare onPress={onClose} color="#e9e2d4" />
        <View style={{ flex: 1 }}>
          <Text style={styles.chapter} numberOfLines={1}>
            {c.label}{mode ? <Text style={{ color: MODES[mode].color }}>{` · ${MODES[mode].name}`}</Text> : null}
          </Text>
          <Text style={styles.title} numberOfLines={1}>{c.title}</Text>
        </View>
        <View style={[styles.count, { borderColor: color }]}>
          <Text style={styles.countText}>{cleared}/{count}</Text>
          <Text style={styles.countStars}>★ {starsTotal}/{count * 3}</Text>
        </View>
      </View>
      <Meander height={8} color="#8f4424" bg="rgba(42,12,21,0.85)" style={{ position: 'absolute', top: topInset + 62, left: 0, right: 0 }} />

      {/* Panneau du niveau choisi. */}
      <View style={styles.panel}>
        <View style={styles.panelRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.levelName} numberOfLines={1}>
              {L.boss ? `Boss : ${L.name}` : L.elite ? `Gardien · étape ${L.name}` : `Étape ${L.name}`}
            </Text>
            <Text style={[styles.need, { color: ratio >= 1 ? '#8ad87a' : '#ff8a6a' }]} numberOfLines={1}>
              Puissance conseillée {fmt(L.need)} · la vôtre {fmt(power)}
            </Text>
          </View>
        </View>
        <ObjectiveList level={selected} mask={selected < progress ? starMaskOf(state, selected) : 0} compact />
        <View style={styles.rewards}>
          <Text style={styles.rewardsLabel}>Butin</Text>
          <Image source={ICON.or} style={styles.rIcon} /><Text style={styles.rText}>{fmt(gold)}</Text>
          <IchorIcon size={18} /><Text style={styles.rText}>{fmt(ichor)}</Text>
          {gems ? <><Image source={ICON.ambroisie} style={styles.rIcon} /><Text style={styles.rText}>{gems}</Text></> : null}
        </View>
        <Coach id="map-fight">
          <GoldPlate
            title={selected < progress ? 'Rejouer' : L.boss ? 'Affronter le boss' : 'Combattre'}
            icon={<SwordsIcon size={24} color="#3b2410" />}
            onPress={() => onFight(selected)}
            size="m"
          />
        </Coach>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slot: { position: 'absolute', alignItems: 'center' },
  node: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#3a1a12', borderWidth: 3, borderColor: '#c9a86a' },
  elite: { backgroundColor: '#4a1420', borderColor: '#ff8a5a' },
  boss: { backgroundColor: '#2a0a10', borderColor: '#ff5a4a', borderWidth: 4 },
  done: { backgroundColor: C.gold, borderColor: '#8a5a1a' },
  current: { borderColor: '#fff6c0', borderWidth: 4 },
  selected: { transform: [{ scale: 1.12 }], borderColor: '#ffffff' },
  locked: { backgroundColor: 'rgba(30,20,18,0.85)', borderColor: '#6a5a4a' },
  halo: { position: 'absolute', backgroundColor: '#fff2a0' },
  num: { fontFamily: F.uiBold, fontSize: 18, color: C.ink, ...textShadow },
  tag: { fontFamily: F.uiBold, fontSize: 12, color: '#ffd8b0', marginTop: 2, width: 140, textAlign: 'center', ...textShadow },
  stars: { fontSize: 12, color: C.gold, marginTop: 1, ...textShadow },
  avatar: { position: 'absolute', top: -14 },
  avatarRing: { width: 42, height: 42, borderRadius: 21, overflow: 'hidden', borderWidth: 2, borderColor: C.gold, backgroundColor: '#1a0609' },
  header: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, paddingBottom: 6, backgroundColor: 'rgba(42,12,21,0.88)' },
  chapter: { fontFamily: F.uiBold, fontSize: 13, color: '#e8c9a0' },
  title: { fontFamily: F.title, fontSize: 20, color: C.ink },
  count: { alignItems: 'center', borderWidth: 2, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, backgroundColor: 'rgba(0,0,0,0.35)' },
  countText: { fontFamily: F.uiBold, fontSize: 16, color: C.ink },
  countStars: { fontFamily: F.uiBold, fontSize: 12, color: C.gold },
  panel: { position: 'absolute', left: 10, right: 10, bottom: 12, backgroundColor: 'rgba(42,12,21,0.94)', borderRadius: 10, borderWidth: 2, borderColor: '#8f4424', padding: 10, gap: 8 },
  panelRow: { flexDirection: 'row', alignItems: 'center' },
  levelName: { fontFamily: F.title, fontSize: 18, color: C.ink },
  need: { fontFamily: F.uiBold, fontSize: 13 },
  rewards: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  rewardsLabel: { fontFamily: F.uiBold, fontSize: 13, color: '#e8c9a0', marginRight: 4 },
  rIcon: { width: 20, height: 20 },
  rText: { fontFamily: F.uiBold, fontSize: 14, color: C.ink, marginRight: 6 },
});
