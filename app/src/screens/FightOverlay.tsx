// Combat d'histoire joué en direct : vagues de monstres ou boss, PV des héros, jauges
// d'ultime (auto ou manuel), vitesse ×1/×2, chrono de 90 s. À la fin, l'issue est
// appliquée (resolveFight) et le résultat s'affiche : une étoile par objectif réussi.
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { CHAPTERS, FEATURE_UNLOCK, LEVELS, levelAt, MODES } from '../game/data';
import { useGame } from '../game/GameProvider';
import { combos, fmt, FightResult, progressOf, resolveFight, squadPower, starMaskOf, team, upgradeTarget } from '../game/logic';
import { countStars, objectivesMask, objectivesOf } from '../game/objectives';
import { Glow, PopIn, Pulse } from '../ui/anim';
import { arenaOf, foeOf } from '../ui/assets';
import { Battle, BattleControl, HeroGauge } from '../ui/Battle';
import { ROLE_COLOR } from '../ui/battleFx';
import { HeroArt } from '../ui/HeroArt';
import { Backdrop, GoldPlate, Meander, Shard, Stars, tap } from '../ui/kit';
import { C, F, textShadow } from '../ui/theme';
import { buzz, play } from '../ui/sound';
import { Coach } from '../ui/Coach';

export function FightOverlay({ level, topInset, onClose, onRetry, onAgain, onNext, onOpenHero }: {
  level: number; topInset: number; onClose: () => void;
  /** Retour à la préparation (changer d'équipe). */
  onRetry: () => void;
  /** Relance le même combat, avec la puissance à jour. */
  onAgain: () => void;
  /** Ouvre la préparation de l'étape `next`. */
  onNext: (next: number) => void;
  onOpenHero: (id: string) => void;
}) {
  const { state, setState } = useGame();
  const { width, height } = useWindowDimensions();
  const mode = state.mode ?? 0;
  const L = levelAt(mode, level);
  const chapter = CHAPTERS[L.chapter];
  // L'équipe et sa puissance sont figées au lancement du combat.
  const [squad] = useState(() => team(state));
  const [power] = useState(() => squadPower(state, squad));
  const [active] = useState(() => combos(squad));
  const [auto, setAuto] = useState(state.autoFight ?? true);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [gauges, setGauges] = useState<HeroGauge[]>([]);
  const [wave, setWave] = useState(1);
  const [time, setTime] = useState(90);
  const [result, setResult] = useState<FightResult | null>(null);
  const [arena, setArena] = useState({ w: 0, h: 0 });
  const control = useRef<BattleControl | null>(null);

  const bg = arenaOf(L.chapter);
  const foe = foeOf(L);
  // Les gardiens d'étape (tous les 10 niveaux) se combattent comme un boss : un seul grand adversaire.
  const waves = 2 + Math.floor(L.index / 20);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    if (Math.abs(w - arena.w) > 1 || Math.abs(h - arena.h) > 1) setArena({ w, h });
  };

  const objectives = objectivesOf(level);
  const onEnd = (win: boolean, hpLeft: number, dead: number, seconds: number) => {
    const mask = objectivesMask(level, squad, { win, hpLeft, dead, seconds, auto });
    const r = resolveFight(state, level, win, mask, power);
    setState(r.state);
    setResult(r.result);
    play(win ? 'victoire' : 'defaite');
    buzz(win ? 'success' : 'heavy');
  };

  const cardW = (width - 24 - 3 * 8) / 4;

  // Après le combat : étape suivante si elle est ouverte, sinon diagnostic de la défaite.
  const next = level + 1 < LEVELS.length && level + 1 <= progressOf(state, mode) ? level + 1 : null;
  const ratio = power / L.need;
  const target = upgradeTarget(state, squad);
  const hasTank = squad.some((h) => h.role === 'Gardien' || h.role === 'Soigneur');
  const diagnosis =
    ratio < 0.9
      ? `Puissance ${fmt(power)} pour ${fmt(L.need)} conseillés : il manque environ ${Math.round((1 - ratio) * 100)} %. Montez un héros de niveau ou de rang.`
      : !hasTank
        ? "Votre puissance suffit presque, mais l'équipe n'a ni Gardien ni Soigneur : ajoutez-en un."
        : time <= 0
          ? 'Le temps est écoulé : essayez une équipe plus offensive, ou le mode Manuel pour placer les ultimes.'
          : "C'était serré : réessayez, changez de combo ou passez en Manuel pour placer les ultimes.";

  return (
    <View style={StyleSheet.absoluteFill}>
      <Backdrop source={bg} width={width} height={height} />
      <LinearGradient colors={['rgba(14,10,20,0.6)', 'transparent', 'rgba(14,8,8,0.85)']} locations={[0, 0.35, 1]} style={StyleSheet.absoluteFill} />

      {/* En-tête : étape, vague, chrono, vitesse. */}
      <View style={[styles.top, { paddingTop: topInset + 6 }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>{mode ? `${MODES[mode].name} · ` : ''}{L.boss ? L.name : `${chapter.label} · ${L.elite ? 'gardien ' : 'étape '}${L.name}`}</Text>
          <Text style={styles.sub} numberOfLines={1}>
            {L.boss ? 'Boss' : L.elite ? 'Gardien' : `Vague ${wave}/${waves}`} · ⚔ {fmt(power)} / {fmt(L.need)}
            {active.length ? ` · ${active.length} combo${active.length > 1 ? 's' : ''}` : ''}
          </Text>
        </View>
        <View style={[styles.timer, time <= 15 && { borderColor: '#ff5a4a' }]}>
          <Text style={[styles.timerText, time <= 15 && { color: '#ff8a7a' }]}>{time}s</Text>
        </View>
        <Pressable onPress={() => { tap(); setSpeed((s) => (s === 1 ? 2 : 1)); }} style={styles.speed}>
          <Text style={styles.speedText}>×{speed}</Text>
        </Pressable>
      </View>
      <Meander height={8} color="#5a2a12" />
      {active.length ? (
        <View style={styles.combos}>
          {active.map((c) => (
            <View key={c.id} style={[styles.comboChip, { borderColor: c.color }]}>
              <Text style={[styles.comboText, { color: c.color }]} numberOfLines={1}>{c.name}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={{ flex: 1 }} onLayout={onLayout}>
        {arena.w > 0 ? (
          <Battle
            mode="story"
            team={squad}
            foe={(w, slot) => foeOf(L, w - 1, slot)}
            boss={L.boss || L.elite ? foe : undefined}
            waves={waves}
            ratio={power / L.need}
            width={arena.w}
            height={arena.h}
            auto={auto}
            speed={speed}
            control={control}
            onGauges={setGauges}
            onWave={(w) => setWave(w)}
            onTime={setTime}
            onEnd={onEnd}
          />
        ) : null}
      </View>

      {/* Cartes des héros : PV, jauge d'ultime ; en manuel, toucher lance l'ultime. */}
      <View style={styles.bottom}>
        <View style={styles.modeRow}>
          <Shard title="Auto" active={auto} onPress={() => setAuto(true)} style={styles.mode} textStyle={{ fontSize: 14 }} />
          <Shard title="Manuel" active={!auto} onPress={() => setAuto(false)} style={styles.mode} textStyle={{ fontSize: 14 }} />
          <Text style={styles.modeHint} numberOfLines={2}>{auto ? 'Ultimes automatiques' : 'Touchez un héros à jauge pleine'}</Text>
        </View>
        <View style={styles.cards}>
          {squad.map((h, i) => {
            const g = gauges[i];
            const ready = !!g && !g.dead && g.energy >= 100;
            return (
              <Pressable
                key={h.id}
                disabled={auto || !ready}
                onPress={() => { tap(); control.current?.ulti(i); }}
                style={[styles.card, { width: cardW, opacity: g?.dead ? 0.35 : 1 }, ready && { borderColor: ROLE_COLOR[h.role] }]}
              >
                {ready && !auto ? <Glow style={[styles.cardGlow, { backgroundColor: ROLE_COLOR[h.role] }]} min={0.1} max={0.45} duration={700} /> : null}
                <Pulse active={ready && !auto} scale={1.06} duration={700}>
                  <View style={styles.face}><HeroArt hero={h} width="100%" height="100%" glass={false} /></View>
                </Pulse>
                <Text style={styles.cardName} numberOfLines={1}>{h.name}</Text>
                <View style={styles.bar}><View style={[styles.hpFill, { width: `${g ? (Math.max(0, g.hp) / g.max) * 100 : 100}%` }]} /></View>
                <View style={[styles.bar, { height: 5 }]}><View style={[styles.enFill, { width: `${g?.energy ?? 0}%` }]} /></View>
                {ready && !auto ? <Text style={styles.ready}>ULTIME !</Text> : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      {result ? (
        <View style={styles.dim}>
          <PopIn style={styles.result}>
            <Text style={[styles.resultTitle, { color: result.win ? C.gold : C.red }]}>{result.win ? 'Victoire' : 'Défaite'}</Text>
            {result.win ? (
              <>
                <Stars n={countStars(starMaskOf(state, level))} dim={3 - countStars(starMaskOf(state, level))} size={34} />
                <Text style={styles.resultText}>
                  {result.reward ? `+${result.reward} ambroisie · ` : ''}+{fmt(result.gold)} or
                  {L.boss && result.reward ? '\nChapitre terminé !' : ''}
                  {!mode && level + 1 === FEATURE_UNLOCK.events ? '\nNouveau au Temple : les Événements' : ''}
                  {!mode && level + 1 === FEATURE_UNLOCK.guild ? '\nNouveau au Temple : la Phratrie' : ''}
                </Text>
                <View style={styles.objList}>
                  {objectives.map((o, i) => {
                    const now = !!(result.mask & (1 << i));
                    const before = !!(starMaskOf(state, level) & (1 << i));
                    return (
                      <Text key={i} style={[styles.objLine, { color: now ? '#9ae68a' : before ? C.goldLight : '#c9b8a8' }]}>
                        {now ? '★' : before ? '★' : '☆'} {o.label}{!now && before ? ' (déjà obtenue)' : ''}
                      </Text>
                    );
                  })}
                </View>
              </>
            ) : (
              <>
                <View style={styles.powerRow}>
                  <Text style={styles.powerLabel}>⚔ {fmt(power)} / {fmt(L.need)}</Text>
                  <View style={styles.powerBar}>
                    <View style={[styles.powerFill, { width: `${Math.min(100, ratio * 100)}%`, backgroundColor: ratio < 0.9 ? C.red : C.gold }]} />
                  </View>
                </View>
                <Text style={styles.resultText}>{diagnosis}</Text>
              </>
            )}
            {result.win ? (
              <View style={styles.resultButtons}>
                <Coach id="fight-back" style={{ flex: 1 }}><Shard title="Retour" onPress={onClose} textStyle={{ fontSize: 16 }} /></Coach>
                {next != null ? <GoldPlate size="m" title="Étape suivante" onPress={() => onNext(next)} style={{ flex: 1.4 }} /> : null}
              </View>
            ) : (
              <>
                <View style={styles.resultButtons}>
                  {target ? <GoldPlate size="m" title="Monter un héros" onPress={() => onOpenHero(target)} style={{ flex: 1.3 }} /> : null}
                  <Shard title="Réessayer" onPress={onAgain} style={{ flex: 1 }} textStyle={{ fontSize: 16 }} />
                </View>
                <View style={styles.resultButtons}>
                  <Shard title="Changer d'équipe" color="#6a5a4a" onPress={onRetry} style={{ flex: 1 }} textStyle={{ fontSize: 16 }} />
                  <Shard title="Quitter" color="#6a5a4a" onPress={onClose} style={{ flex: 1 }} textStyle={{ fontSize: 16 }} />
                </View>
              </>
            )}
          </PopIn>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingBottom: 6, backgroundColor: 'rgba(42,12,21,0.85)' },
  title: { fontFamily: F.title, fontSize: 17, color: C.goldLight, ...textShadow },
  sub: { fontFamily: F.ui, fontSize: 12, color: C.ink },
  timer: { borderWidth: 2, borderColor: C.gold, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  timerText: { fontFamily: F.uiBold, fontSize: 16, color: C.ink },
  speed: { width: 40, height: 32, borderRadius: 6, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  speedText: { fontFamily: F.uiBold, fontSize: 16, color: '#3a2410' },
  combos: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 10, paddingTop: 6 },
  comboChip: { borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 1, backgroundColor: 'rgba(20,8,10,0.75)' },
  comboText: { fontFamily: F.uiBold, fontSize: 12 },
  bottom: { paddingHorizontal: 12, paddingBottom: 14, paddingTop: 6, gap: 6, backgroundColor: 'rgba(26,8,10,0.85)', borderTopWidth: 2, borderTopColor: '#5a2a12' },
  modeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mode: { minWidth: 78 },
  modeHint: { flex: 1, fontFamily: F.ui, fontSize: 12, color: C.inkDim, textAlign: 'right' },
  cards: { flexDirection: 'row', gap: 8 },
  card: { alignItems: 'center', padding: 4, borderRadius: 8, borderWidth: 2, borderColor: '#5a3a2a', backgroundColor: 'rgba(40,14,16,0.9)', overflow: 'hidden' },
  cardGlow: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  face: { width: 52, height: 52, borderRadius: 26, overflow: 'hidden', borderWidth: 2, borderColor: '#b8743a' },
  cardName: { fontFamily: F.uiBold, fontSize: 12, color: C.ink, marginTop: 2 },
  bar: { alignSelf: 'stretch', height: 7, borderRadius: 3, backgroundColor: '#2a1008', overflow: 'hidden', marginTop: 2 },
  hpFill: { height: '100%', backgroundColor: '#5ac85a' },
  enFill: { height: '100%', backgroundColor: '#ffcf3a' },
  ready: { position: 'absolute', top: 4, fontFamily: F.uiBold, fontSize: 12, color: '#fff', backgroundColor: '#c33a2a', paddingHorizontal: 4, borderRadius: 3 },
  dim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: 20 },
  result: { backgroundColor: 'rgba(26,6,9,0.96)', borderRadius: 8, borderWidth: 2, borderColor: C.gold, padding: 20, alignItems: 'center', gap: 8 },
  resultTitle: { fontFamily: F.title, fontSize: 40, ...textShadow },
  resultText: { fontFamily: F.ui, fontSize: 16, color: C.ink, textAlign: 'center' },
  objList: { alignSelf: 'stretch', gap: 2 },
  objLine: { fontFamily: F.uiBold, fontSize: 14 },
  resultHint: { fontFamily: F.ui, fontSize: 13, color: C.inkDim },
  powerRow: { alignSelf: 'stretch', gap: 4 },
  powerLabel: { fontFamily: F.uiBold, fontSize: 16, color: C.ink, textAlign: 'center' },
  powerBar: { height: 8, borderRadius: 4, backgroundColor: '#1a0609', overflow: 'hidden' },
  powerFill: { height: 8, borderRadius: 4 },
  resultButtons: { flexDirection: 'row', gap: 10, alignSelf: 'stretch', marginTop: 6, alignItems: 'center' },
});
