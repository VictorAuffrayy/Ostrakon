// Préparation d'un combat d'histoire : choisir jusqu'à 4 héros, voir les combos actifs
// et la puissance obtenue, choisir le mode (auto ou manuel), puis lancer le combat.
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { CHAPTERS, HERO_BY_ID, LEVELS, ROSTER } from '../game/data';
import { useGame } from '../game/GameProvider';
import { combos, heroLevel, heroRank, fmt, starMaskOf, heroPower, setSquad, squadPower, team } from '../game/logic';
import { FadeIn, Float, PopIn } from '../ui/anim';
import { arenaOf, foeOf } from '../ui/assets';
import { HeroCard } from '../ui/HeroCard';
import { Backdrop, GoldPlate, Meander, Shard, StoneSquare, tap } from '../ui/kit';
import { SwordsIcon } from '../ui/icons';
import { ObjectiveList } from '../ui/ObjectiveList';
import { C, F, textShadow } from '../ui/theme';

export function PrepOverlay({ level, topInset, onClose, onStart }: {
  level: number; topInset: number; onClose: () => void; onStart: () => void;
}) {
  const { state, setState, showToast } = useGame();
  const { width, height } = useWindowDimensions();
  const L = LEVELS[level];
  const chapter = CHAPTERS[L.chapter];
  const [picked, setPicked] = useState<string[]>(() => team(state).map((h) => h.id));
  const [auto, setAuto] = useState(state.autoFight ?? true);

  const heroes = picked.map((id) => HERO_BY_ID[id]);
  const active = combos(heroes);
  const power = squadPower(state, heroes);
  const ratio = power / L.need;
  const verdict = ratio >= 1.25 ? ['Facile', '#5ac85a'] : ratio >= 1 ? ['Équilibré', C.goldLight] : ratio >= 0.85 ? ['Risqué', '#ffa040'] : ['Très difficile', '#ff5a4a'];
  const owned = ROSTER.filter((h) => state.owned[h.id]).sort((a, b) => heroPower(state, b) - heroPower(state, a));
  const slotW = (width - 24 - 3 * 8) / 4;
  const cardW = (width - 24 - 4 * 8) / 5;

  const arena = arenaOf(L.chapter);
  const foe = foeOf(L);
  const big = L.boss || L.elite;

  const toggle = (id: string) => {
    tap();
    setPicked((p) => {
      if (p.includes(id)) return p.filter((x) => x !== id);
      if (p.length >= 4) { showToast('Équipe complète : retirez d\'abord un héros.'); return p; }
      return [...p, id];
    });
  };

  const start = () => {
    if (!picked.length) return showToast('Choisissez au moins un héros.');
    setState(setSquad(state, picked, auto));
    onStart();
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      <Backdrop source={arena} width={width} height={height} />
      <LinearGradient colors={['rgba(20,8,10,0.75)', 'rgba(20,8,10,0.92)']} style={StyleSheet.absoluteFill} />

      <View style={[styles.header, { paddingTop: topInset + 6 }]}>
        <StoneSquare onPress={onClose} />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={styles.title}>Préparation</Text>
          <Text style={styles.sub} numberOfLines={1}>{chapter.label} · {L.boss ? `Boss : ${L.name}` : `${L.elite ? 'gardien' : 'étape'} ${L.name}`}</Text>
        </View>
        <View style={{ width: 44 }} />
      </View>
      <Meander height={10} color="#8f4424" />

      <ScrollView contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: 20 }}>
        {/* Adversaire */}
        <View style={styles.enemy}>
          <Float amp={4} duration={2800}>
            <Image source={foe} resizeMode="contain" style={{ width: big ? 96 : 76, height: big ? 96 : 76 }} />
          </Float>
          <View style={{ flex: 1 }}>
            <Text style={styles.enemyName} numberOfLines={1}>{L.boss ? L.name : L.elite ? `Gardien · ${chapter.title}` : `Monstres · ${chapter.title}`}</Text>
            <Text style={styles.enemyInfo}>{big ? 'Un seul adversaire, attaque de zone tous les 3 tours' : `${2 + Math.floor(L.index / 20)} vagues de 3 monstres`}</Text>
            <Text style={styles.enemyInfo}>Puissance conseillée <Text style={{ color: C.goldLight }}>{fmt(L.need)}</Text></Text>
          </View>
        </View>

        {/* Équipe choisie */}
        <Text style={styles.section}>Votre équipe ({picked.length}/4)</Text>
        <View style={styles.slots}>
          {[0, 1, 2, 3].map((i) => {
            const id = picked[i];
            return id ? (
              <PopIn key={id} from={0.7}>
                <HeroCard hero={HERO_BY_ID[id]} width={slotW} rank={heroRank(state, id)} level={heroLevel(state, id)} onPress={() => toggle(id)} />
              </PopIn>
            ) : (
              <View key={`empty-${i}`} style={[styles.empty, { width: slotW, height: slotW * 1.35 }]}>
                <Text style={styles.emptyText}>+</Text>
              </View>
            );
          })}
        </View>

        {/* Puissance et combos */}
        <View style={styles.powerBox}>
          <View style={{ flex: 1 }}>
            <Text style={styles.powerLabel}>Puissance de l'équipe</Text>
            <Text style={styles.power}>⚔ {fmt(power)}</Text>
          </View>
          <View style={[styles.verdict, { borderColor: verdict[1] }]}>
            <Text style={[styles.verdictText, { color: verdict[1] }]}>{verdict[0]}</Text>
          </View>
        </View>

        <Text style={styles.section}>Objectifs · 3 étoiles</Text>
        <View style={styles.objBox}>
          <ObjectiveList level={level} mask={starMaskOf(state, level)} heroes={heroes} />
        </View>

        <Text style={styles.section}>Combos actifs</Text>
        {active.length ? (
          <View style={{ gap: 6 }}>
            {active.map((c, k) => (
              <FadeIn key={c.id} delay={k * 60}>
                <View style={[styles.combo, { borderLeftColor: c.color }]}>
                  <Text style={[styles.comboName, { color: c.color }]}>{c.name}</Text>
                  <Text style={styles.comboDesc}>{c.desc}</Text>
                </View>
              </FadeIn>
            ))}
          </View>
        ) : (
          <Text style={styles.hint}>
            Aucun combo. Associez des héros du même panthéon, un Gardien et un Soigneur, un Attaquant et un Fléau, 4 rôles différents, ou des duos légendaires (Zeus et Athéna, Odin et Thor…).
          </Text>
        )}

        {/* Héros disponibles */}
        <Text style={styles.section}>Héros disponibles · touchez pour ajouter ou retirer</Text>
        <View style={styles.grid}>
          {owned.map((h) => {
            const on = picked.includes(h.id);
            return (
              <View key={h.id} style={{ opacity: on ? 0.45 : 1 }}>
                <HeroCard hero={h} width={cardW} showRole={false} rank={heroRank(state, h.id)} level={heroLevel(state, h.id)} onPress={() => toggle(h.id)} />
                {on ? <View pointerEvents="none" style={styles.check}><Text style={styles.checkText}>✓</Text></View> : null}
              </View>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.modeRow}>
          <Text style={styles.modeLabel}>Ultimes</Text>
          <Shard title="Auto" active={auto} onPress={() => setAuto(true)} style={styles.mode} textStyle={{ fontSize: 15 }} />
          <Shard title="Manuel" active={!auto} onPress={() => setAuto(false)} style={styles.mode} textStyle={{ fontSize: 15 }} />
        </View>
        <Text style={styles.modeHint}>
          {auto ? 'Les héros lancent leur ultime dès que leur jauge est pleine.' : 'Touchez la carte d\'un héros quand sa jauge dorée est pleine.'}
        </Text>
        <GoldPlate
          title={L.boss ? 'Affronter le boss' : 'Combattre'}
          icon={<SwordsIcon size={24} color="#3b2410" />}
          onPress={start}
          disabled={!picked.length}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 8, backgroundColor: 'rgba(42,12,21,0.9)' },
  title: { fontFamily: F.title, fontSize: 26, color: C.goldLight, ...textShadow },
  sub: { fontFamily: F.ui, fontSize: 14, color: C.inkDim },
  enemy: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: 8, backgroundColor: 'rgba(60,14,14,0.7)', borderWidth: 1.5, borderColor: '#8a2a1a' },
  enemyName: { fontFamily: F.title, fontSize: 17, color: '#ffb0a0' },
  enemyInfo: { fontFamily: F.ui, fontSize: 13, color: C.ink },
  objBox: { backgroundColor: 'rgba(26,6,9,0.75)', borderRadius: 8, borderWidth: 1.5, borderColor: '#6a4a2a', padding: 8 },
  section: { fontFamily: F.uiBold, fontSize: 14, color: C.goldLight, marginBottom: -4 },
  slots: { flexDirection: 'row', gap: 8 },
  empty: { borderRadius: 8, borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(231,181,74,0.5)', alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontFamily: F.uiBold, fontSize: 30, color: 'rgba(231,181,74,0.6)' },
  powerBox: { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: 8, backgroundColor: 'rgba(28,10,12,0.85)', borderWidth: 1.5, borderColor: '#6a4a2a' },
  powerLabel: { fontFamily: F.ui, fontSize: 13, color: C.inkDim },
  power: { fontFamily: F.uiBold, fontSize: 24, color: C.ink },
  verdict: { borderWidth: 2, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 4 },
  verdictText: { fontFamily: F.uiBold, fontSize: 15 },
  combo: { backgroundColor: 'rgba(28,10,12,0.85)', borderRadius: 6, borderLeftWidth: 4, paddingHorizontal: 10, paddingVertical: 6 },
  comboName: { fontFamily: F.title, fontSize: 15 },
  comboDesc: { fontFamily: F.ui, fontSize: 13, color: C.ink },
  hint: { fontFamily: F.ui, fontSize: 13, color: C.inkDim },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  check: { position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: 11, backgroundColor: '#4a9a3a', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  checkText: { color: '#fff', fontFamily: F.uiBold, fontSize: 13 },
  footer: { padding: 12, paddingBottom: 16, gap: 6, backgroundColor: 'rgba(42,12,21,0.95)', borderTopWidth: 2, borderTopColor: '#8f4424' },
  modeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modeLabel: { fontFamily: F.uiBold, fontSize: 15, color: C.ink, flex: 1 },
  mode: { minWidth: 92 },
  modeHint: { fontFamily: F.ui, fontSize: 12, color: C.inkDim },
});
