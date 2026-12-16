// Écran d'accueil : l'équipe combat en boucle les monstres du chapitre en cours,
// le butin s'accumule (12 h max) et se récolte ici. Les étapes et les boss se défient à part.
import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode, useEffect, useState } from 'react';
import { Image, LayoutChangeEvent, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { CHAPTERS, FEATURE_UNLOCK, levelAt, LEVELS, Mode, MODES } from '../game/data';
import { useGame } from '../game/GameProvider';
import { questsReady } from '../game/quests';
import { eventsReady } from '../game/social';
import { claimDaily, claimIdle, concordCircle, fmt, IDLE_CAP_MIN, idleLoot, oracleReady, progressOf, setMode, team, teamPower, today } from '../game/logic';
import { FadeIn, Float, Glow, Pulse } from '../ui/anim';
import { arenaOf, BRAND, foeOf, ICON, SHOP } from '../ui/assets';
import { ZEUS_BANNER } from '../ui/heroImages';
import { Battle } from '../ui/Battle';
import { AmbrosiaIcon, CoinIcon, IchorIcon, SwordsIcon } from '../ui/icons';
import { Backdrop, compact, GoldPlate, Meander, ResourceBar, Shard, tap } from '../ui/kit';
import { C, F, textShadow } from '../ui/theme';
import { ScreenProps } from './nav';
import { play } from '../ui/sound';
import { Coach } from '../ui/Coach';

/** Petit bouton rond au bord de l'arène (offrande du jour, événement, carte). */
function RoundButton({ onPress, dot, label, children }: { onPress: () => void; dot?: boolean; label: string; children: ReactNode }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={({ pressed }) => [styles.round, pressed && { transform: [{ scale: 0.92 }] }]} accessibilityLabel={label}>
      <LinearGradient colors={['#d99a5a', '#9a5a2a']} style={styles.roundIn}>{children}</LinearGradient>
      {dot ? <View style={styles.dot} /> : null}
      <Text style={styles.roundLabel} numberOfLines={1}>{label}</Text>
    </Pressable>
  );
}

export function TempleScreen({ go, open, topInset }: ScreenProps) {
  const { state, setState, showToast } = useGame();
  const { width, height } = useWindowDimensions();
  const [arena, setArena] = useState({ w: 0, h: 0 });
  const [wave, setWave] = useState(1);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // Le bouton suit le mode d'histoire choisi sur l'Axis ; le combat d'attente reste sur l'avancée en Normal.
  const mode = state.mode ?? 0;
  const finished = progressOf(state, mode) >= LEVELS.length;
  const levelIndex = Math.min(progressOf(state, mode), LEVELS.length - 1);
  const level = levelAt(mode, levelIndex);
  const idleLevel = LEVELS[Math.min(state.progress, LEVELS.length - 1)];
  const chapter = CHAPTERS[level.chapter];
  const dailyDone = state.lastDaily === today(state);
  const loot = idleLoot(state, now);
  const power = teamPower(state);
  const squad = team(state);

  const bg = arenaOf(idleLevel.chapter);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    if (Math.abs(w - arena.w) > 1 || Math.abs(h - arena.h) > 1) setArena({ w, h });
  };

  const challenge = () => {
    if (finished && mode < 2) { tap(); setState(setMode(state, (mode + 1) as Mode)); return; }
    open({ kind: 'prep', level: levelIndex });
  };

  const harvest = () => {
    const r = claimIdle(state);
    play(r.state !== state ? 'pieces' : 'refus');
    setState(r.state);
    showToast(r.message);
  };

  const hours = Math.floor(loot.minutes / 60);
  const mins = Math.floor(loot.minutes % 60);

  return (
    <View style={{ flex: 1, backgroundColor: '#1a0a0c' }}>
      <Backdrop source={bg} width={width} height={height} />
      <LinearGradient colors={['rgba(20,8,10,0.35)', 'transparent', 'rgba(20,8,10,0.8)']} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />

      <View style={[styles.top, { paddingTop: topInset + 6 }]}>
        <Pressable style={styles.profile} onPress={() => { tap(); open({ kind: 'settings' }); }} accessibilityRole="button" accessibilityLabel="Profil et réglages" hitSlop={6}>
          <LinearGradient colors={['#f0e8da', '#c9bfae']} style={styles.avatar}>
            <Image source={BRAND.avatar} style={{ width: 34, height: 34 }} />
          </LinearGradient>
          <View style={styles.levelBox}>
            <Text style={styles.levelText}>Niv. {concordCircle(state).level}</Text>
            <View style={styles.xp}><View style={[styles.xpFill, { width: `${(concordCircle(state).level / 200) * 100}%` }]} /></View>
          </View>
          <View style={styles.gear}><Text style={styles.gearText}>⚙</Text></View>
        </Pressable>
        <View style={{ flex: 1 }}>
          <ResourceBar gems={state.gems} gold={state.gold} energy={`${state.energy}`} onShop={() => go('agora')} />
        </View>
      </View>
      <Meander height={10} color="#8f4424" bg="rgba(42,12,21,0.85)" />

      {/* Bandeau : où l'équipe combat, et quelle vague. */}
      <View style={styles.stage}>
        <View style={{ flex: 1 }}>
          <Text style={styles.stageTitle} numberOfLines={1}>{CHAPTERS[idleLevel.chapter].label} · {CHAPTERS[idleLevel.chapter].title}</Text>
          <Text style={styles.stageSub} numberOfLines={1}>Combat automatique · vague {wave} · ⚔ {fmt(power)}</Text>
        </View>
        <View style={styles.live}>
          <Glow style={styles.liveDot} min={0.3} max={1} duration={1000} />
          <Text style={styles.liveText}>EN COURS</Text>
        </View>
      </View>

      <View style={{ flex: 1, flexDirection: 'row' }}>
        {/* Colonne gauche : phratrie, événements, inventaire. */}
        <View style={[styles.side, { width: 56 }]}>
          {state.progress >= FEATURE_UNLOCK.guild ? <FadeIn delay={150}>
            <RoundButton label="Phratrie" dot={!!state.guild && (state.guildDonated !== today(state) || state.guildBossDay !== today(state))} onPress={() => open({ kind: 'guild' })}>
              <Image source={ICON.medHeros} resizeMode="contain" style={styles.sideImg} />
            </RoundButton>
          </FadeIn> : null}
          {state.progress >= FEATURE_UNLOCK.events ? <FadeIn delay={250}>
            <RoundButton label="Événements" dot={eventsReady(state) > 0} onPress={() => open({ kind: 'events' })}>
              <Image source={ICON.ticket} resizeMode="contain" style={styles.sideImg} />
            </RoundButton>
          </FadeIn> : null}
          <FadeIn delay={350}>
            <RoundButton label="Inventaire" onPress={() => open({ kind: 'inventory' })}>
              <Image source={SHOP.coffres[0]} resizeMode="contain" style={styles.sideImg} />
            </RoundButton>
          </FadeIn>
        </View>
        <View style={{ flex: 1 }} onLayout={onLayout}>
          {arena.w > 0 ? (
            <Battle
              key={`${state.progress}-${squad.map((h) => h.id).join()}`}
              mode="idle"
              auto
              team={squad}
              foe={(w, slot) => foeOf({ ...idleLevel, boss: false, elite: false }, w - 1, slot)}
              width={arena.w}
              height={arena.h}
              onWave={setWave}
            />
          ) : null}
        </View>
        <View style={styles.side}>
          <FadeIn delay={50}>
            <RoundButton label="Quêtes" dot={questsReady(state) > 0} onPress={() => open({ kind: 'quests' })}>
              <Image source={ICON.medQuete} resizeMode="contain" style={styles.sideImg} />
            </RoundButton>
          </FadeIn>
          <FadeIn delay={100}>
            <RoundButton label="Offrande" dot={!dailyDone} onPress={() => { const r = claimDaily(state); play(r.state !== state ? 'pieces' : 'refus'); setState(r.state); showToast(r.message); }}>
              <AmbrosiaIcon size={30} />
            </RoundButton>
          </FadeIn>
          <FadeIn delay={200}>
            <RoundButton label="Zeus" dot={state.tutorialDone && oracleReady(state)} onPress={() => go('oracle')}>
              <Image source={ZEUS_BANNER} resizeMode="cover" style={styles.eventImg} />
            </RoundButton>
          </FadeIn>
          <FadeIn delay={300}>
            <RoundButton label="Carte" onPress={() => go('histoire')}>
              <SwordsIcon size={28} />
            </RoundButton>
          </FadeIn>
        </View>
      </View>

      <View style={styles.bottom}>
        {/* Butin accumulé pendant les combats automatiques. */}
        <View style={styles.loot}>
          <Float amp={3} duration={2400}>
            <Image source={SHOP.coffres[loot.full ? 2 : 1]} resizeMode="contain" style={{ width: 62, height: 56 }} />
          </Float>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.lootTitle}>Butin de combat</Text>
            <View style={styles.lootRow}>
              <CoinIcon size={18} /><Text style={styles.lootValue}>{fmt(loot.gold)}</Text>
              <AmbrosiaIcon size={18} /><Text style={styles.lootValue}>{loot.gems}</Text>
              <Image source={ICON.eclats} style={{ width: 18, height: 18 }} /><Text style={styles.lootValue}>{loot.shards}</Text>
              <IchorIcon size={16} /><Text style={styles.lootValue}>{compact(loot.ichor)}</Text>
            </View>
            <View style={styles.lootBar}>
              <View style={[styles.lootFill, { width: `${(loot.minutes / IDLE_CAP_MIN) * 100}%` }]} />
            </View>
            <Text style={styles.lootTime}>{loot.full ? 'Coffre plein : récoltez !' : `${hours} h ${String(mins).padStart(2, '0')} / 12 h`}</Text>
          </View>
          <Pulse scale={1.06} duration={1200} active={loot.gold >= 100}>
            <Shard title="Récolter" onPress={harvest} color="#4a7a2a" disabled={loot.gold < 1} style={styles.harvest} textStyle={{ fontSize: 16 }} />
          </Pulse>
        </View>

        <Coach id="temple-fight" style={{ marginHorizontal: 18 }}>
        <GoldPlate
          title={finished ? (mode < 2 ? `Passer en ${MODES[mode + 1].name}` : 'Histoire terminée') : level.boss ? 'Défier le boss' : level.elite ? `Défier le gardien ${level.name}` : `Défier l'étape ${level.name}`}
          subtitle={
            finished
              ? mode < 2 ? `Histoire finie en ${MODES[mode].name} · puissance ×${MODES[mode + 1].need}, butin ×${MODES[mode + 1].loot}` : 'Le Néant est vaincu dans tous les modes'
              : `${mode ? `${MODES[mode].name} · ` : ''}${level.boss ? `${level.name} · puissance ${fmt(level.need)}` : `${chapter.label} · puissance conseillée ${fmt(level.need)}`}`
          }
          icon={<SwordsIcon size={24} color="#3b2410" />}
          onPress={challenge}
          disabled={finished && mode >= 2}
        />
        </Coach>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 6, gap: 6, backgroundColor: 'rgba(42,12,21,0.85)' },
  profile: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  gear: { position: 'absolute', left: 28, bottom: -2, width: 20, height: 20, borderRadius: 10, backgroundColor: '#3a1018', borderWidth: 1.5, borderColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  gearText: { fontSize: 12, color: C.goldLight, lineHeight: 14 },
  avatar: { width: 42, height: 42, borderRadius: 6, padding: 4, borderWidth: 1.5, borderColor: '#8a7a6a' },
  levelBox: { marginLeft: 4, backgroundColor: 'rgba(28,10,12,0.85)', borderRadius: 6, borderWidth: 1.5, borderColor: '#6a4a2a', paddingHorizontal: 6, paddingVertical: 3 },
  levelText: { fontFamily: F.uiBold, color: C.ink, fontSize: 14 },
  xp: { height: 5, width: 34, borderRadius: 3, backgroundColor: '#3a2a20', marginTop: 2 },
  xpFill: { height: 5, borderRadius: 3, backgroundColor: C.gold },
  stage: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 10, marginTop: 8, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6, backgroundColor: 'rgba(26,8,10,0.72)', borderWidth: 1, borderColor: 'rgba(231,181,74,0.5)' },
  stageTitle: { fontFamily: F.title, fontSize: 16, color: C.goldLight },
  stageSub: { fontFamily: F.ui, fontSize: 12, color: '#e8d8c0' },
  live: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#ff4a3a' },
  liveText: { fontFamily: F.uiBold, fontSize: 12, color: '#ffb0a0', letterSpacing: 1 },
  sideImg: { width: 38, height: 38 },
  side: { width: 62, alignItems: 'center', gap: 10, paddingTop: 10 },
  round: { alignItems: 'center' },
  roundIn: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderColor: '#5a3014', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  roundLabel: { fontFamily: F.uiBold, fontSize: 12, color: '#fff3e0', marginTop: 1, ...textShadow },
  eventImg: { width: 80, height: 46 },
  dot: { position: 'absolute', top: 0, right: 2, width: 12, height: 12, borderRadius: 6, backgroundColor: '#e02a20', borderWidth: 2, borderColor: '#fff' },
  bottom: { paddingBottom: 12, gap: 10 },
  loot: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 12, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8, backgroundColor: 'rgba(26,8,10,0.85)', borderWidth: 1.5, borderColor: '#8a5a2a' },
  lootTitle: { fontFamily: F.title, fontSize: 15, color: C.goldLight },
  lootRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  lootValue: { fontFamily: F.uiBold, fontSize: 15, color: C.ink, marginRight: 8 },
  lootBar: { height: 6, borderRadius: 3, backgroundColor: '#3a2a20', overflow: 'hidden' },
  lootFill: { height: '100%', backgroundColor: C.gold },
  lootTime: { fontFamily: F.ui, fontSize: 12, color: C.inkDim },
  harvest: { minWidth: 96, minHeight: 46 },
});
