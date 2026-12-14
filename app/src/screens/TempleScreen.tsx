// Écran d'accueil : le héros favori devant le temple, au crépuscule.
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { CHAPTERS, ENERGY_MAX, HERO_BY_ID, LEVELS } from '../game/data';
import { useGame } from '../game/GameProvider';
import { claimDaily, dailyGift, favoriteHero, today } from '../game/logic';
import { HeroArt } from '../ui/HeroArt';
import { AmbrosiaIcon, HelmetIcon } from '../ui/icons';
import { BronzeMedal, GoldPlate, Meander, ResourceBar, Shard, tap } from '../ui/kit';
import { C, F, textShadow } from '../ui/theme';
import { ScreenProps } from './nav';

/** Décor : ciel du soir, constellations, temple dorique, cyprès et stèles. */
function Scenery({ width, height }: { width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 400 700" preserveAspectRatio="xMidYMax slice" style={StyleSheet.absoluteFill}>
      {[[250, 120], [290, 90], [330, 130], [300, 170], [360, 200]].map(([x, y], i) => (
        <Circle key={i} cx={x} cy={y} r="2.4" fill="#fff6d0" opacity="0.9" />
      ))}
      <Path d="M250 120 290 90 330 130 300 170 360 200" stroke="#fff6d0" strokeWidth="0.8" opacity="0.6" fill="none" />
      <Circle cx="310" cy="300" r="150" fill="none" stroke="rgba(255,220,180,0.18)" strokeWidth="18" />
      <Path d="M0 420 Q120 380 220 410 T400 400 V700 H0Z" fill="#8a5a6a" opacity="0.5" />
      <G>
        <Path d="M-10 160 150 95 300 160Z" fill="#e9e2d4" />
        <Rect x="-10" y="160" width="300" height="22" fill="#d6cdbc" />
        <Rect x="-10" y="182" width="300" height="10" fill="#bfb4a0" />
        {[0, 60, 120, 180, 240].map((x) => (
          <G key={x}>
            <Rect x={x} y="192" width="34" height="250" fill="#e9e2d4" />
            {[6, 14, 22].map((dx) => <Rect key={dx} x={x + dx} y="196" width="2" height="244" fill="#cfc6b6" />)}
          </G>
        ))}
        <Rect x="-20" y="440" width="330" height="16" fill="#d6cdbc" />
        <Rect x="-30" y="456" width="350" height="16" fill="#c9bfae" />
        <Rect x="-40" y="472" width="370" height="16" fill="#bdb29f" />
      </G>
      <Path d="M330 470 c-6-60 4-120 10-150 6 30 16 90 10 150Z" fill="#3e5a2a" />
      <Path d="M365 480 c-5-50 3-100 8-125 5 25 13 75 8 125Z" fill="#4a6a32" />
      <Path d="M300 490 h50 v-70 q-25-20-50 0Z" fill="#cfc6b6" />
      <Rect x="0" y="488" width="400" height="212" fill="#d9c8a6" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Path key={i} d={`M${i * 80 - 20} 700 L${i * 80 + 30} 488`} stroke="#c2b08c" strokeWidth="1.5" />
      ))}
      <Path d="M0 560 H400 M0 620 H400" stroke="#c2b08c" strokeWidth="1.5" />
      <Ellipse cx="60" cy="640" rx="70" ry="22" fill="#5a7a3a" opacity="0.6" />
    </Svg>
  );
}

export function TempleScreen({ go, open, topInset }: ScreenProps) {
  const { state, setState, showToast } = useGame();
  const { width, height } = useWindowDimensions();
  const [bubble, setBubble] = useState(true);
  const hero = favoriteHero(state);
  const level = LEVELS[Math.min(state.progress, LEVELS.length - 1)];
  const chapter = CHAPTERS[level.chapter];
  const finished = state.progress >= LEVELS.length;
  const dailyDone = state.lastDaily === today(state);
  const featured = HERO_BY_ID.zeus;

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={['#5a4a8a', '#b87a8a', '#f0b88a']} locations={[0, 0.45, 0.7]} style={StyleSheet.absoluteFill} />
      <Scenery width={width} height={height} />

      <View style={[styles.top, { paddingTop: topInset + 6 }]}>
        <View style={styles.profile}>
          <LinearGradient colors={['#f0e8da', '#c9bfae']} style={styles.avatar}>
            <View style={styles.avatarIn}><HelmetIcon size={28} /></View>
          </LinearGradient>
          <View style={styles.levelBox}>
            <Text style={styles.levelText}>Niv. {state.teamLevel}</Text>
            <View style={styles.xp}><View style={[styles.xpFill, { width: `${(state.teamLevel / 80) * 100}%` }]} /></View>
          </View>
        </View>
        <View style={{ flex: 1 }}>
          <ResourceBar gems={state.gems} gold={state.gold} energy={`${state.energy}/${ENERGY_MAX}`} onShop={() => go('agora')} />
        </View>
      </View>
      <Meander height={10} color="#8f4424" bg="rgba(42,12,21,0.85)" />

      <View style={styles.side}>
        <BronzeMedal onPress={() => open({ kind: 'rates' })} dot={!dailyDone}>
          <Text style={styles.medalGlyph}>?</Text>
        </BronzeMedal>
        <BronzeMedal onPress={() => go('heros')}><HelmetIcon size={34} /></BronzeMedal>
        <BronzeMedal onPress={() => go('histoire')} dot={state.progress < LEVELS.length}>
          <Text style={styles.medalGlyph}>⚔</Text>
        </BronzeMedal>
      </View>

      <Pressable
        style={[styles.hero, { height: height * 0.42 }]}
        onPress={() => { tap(); setBubble((b) => !b); }}
        onLongPress={() => open({ kind: 'hero', id: hero.id })}
        accessibilityLabel={`${hero.name}, toucher pour parler`}
      >
        <View style={styles.heroGlow} />
        <HeroArt hero={hero} width="100%" height="100%" bare />
        <View style={styles.heroName}>
          <Text style={styles.heroNameText}>{hero.name}</Text>
          <Text style={styles.heroEp}>{hero.epithet}</Text>
        </View>
      </Pressable>
      {bubble ? (
        <View style={[styles.bubble, { top: topInset + 120 }]}>
          <Text style={styles.bubbleText}>{hero.line}</Text>
        </View>
      ) : null}

      <View style={styles.bottom}>
        <View style={styles.cards}>
          <Pressable onPress={() => { tap(); go('oracle'); }} style={styles.event}>
            <LinearGradient colors={['#2a3a6a', '#4a6aa8']} style={styles.eventIn}>
              <View style={styles.eventArt}><HeroArt hero={featured} width="100%" height="100%" /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.eventTag}>ÉVÉNEMENT</Text>
                <Text style={styles.eventText} numberOfLines={2}>Colère de l'Olympe · Zeus</Text>
              </View>
            </LinearGradient>
          </Pressable>
          <Shard
            onPress={() => { const r = claimDaily(state); setState(r.state); showToast(r.message); }}
            style={styles.daily}
            disabled={dailyDone}
          >
            <View style={styles.dailyRow}>
              <AmbrosiaIcon size={30} />
              <View>
                <Text style={styles.dailyTitle}>{dailyDone ? 'Offrande reçue' : 'Offrande du jour'}</Text>
                <Text style={styles.dailySub}>{dailyDone ? 'revenez demain' : `+${dailyGift(state)} ambroisie`}</Text>
              </View>
            </View>
          </Shard>
        </View>
        <GoldPlate
          title={finished ? 'Histoire terminée' : "Continuer l'histoire"}
          subtitle={finished ? 'mode Difficile bientôt' : `${chapter.label} · ${level.boss ? `boss ${level.name}` : `niveau ${level.name}`}`}
          onPress={() => go('histoire')}
          style={{ marginHorizontal: 24 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 6, gap: 6, backgroundColor: 'rgba(42,12,21,0.85)' },
  profile: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 48, height: 48, borderRadius: 6, padding: 4, borderWidth: 1.5, borderColor: '#8a7a6a' },
  avatarIn: { flex: 1, borderRadius: 24, backgroundColor: '#3a5a8a', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#d9a441' },
  levelBox: { marginLeft: 4, backgroundColor: 'rgba(28,10,12,0.85)', borderRadius: 6, borderWidth: 1.5, borderColor: '#6a4a2a', paddingHorizontal: 8, paddingVertical: 3 },
  levelText: { fontFamily: F.uiBold, color: C.ink, fontSize: 14 },
  xp: { height: 5, width: 40, borderRadius: 3, backgroundColor: '#3a2a20', marginTop: 2 },
  xpFill: { height: 5, borderRadius: 3, backgroundColor: C.gold },
  side: { position: 'absolute', left: 10, top: 140, gap: 12, zIndex: 2 },
  medalGlyph: { fontFamily: F.title, fontSize: 24, color: '#fff1d8', ...textShadow },
  hero: { position: 'absolute', left: '15%', right: '15%', top: 150 },
  heroGlow: { position: 'absolute', left: '10%', right: '10%', top: '5%', bottom: '25%', borderRadius: 999, backgroundColor: 'rgba(255,230,170,0.35)' },
  heroName: { position: 'absolute', bottom: 4, left: 0, right: 0, alignItems: 'center' },
  heroNameText: { fontFamily: F.title, fontSize: 22, color: C.ink, ...textShadow },
  heroEp: { fontFamily: F.ui, fontSize: 14, color: '#f5e6c8', ...textShadow },
  bubble: { position: 'absolute', right: 14, maxWidth: 170, backgroundColor: '#f2ece0', borderRadius: 8, borderWidth: 2, borderColor: '#bfb3a0', padding: 10 },
  bubbleText: { fontFamily: F.ui, fontSize: 16, color: '#3a2a1a', textAlign: 'center' },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 12, gap: 12 },
  cards: { flexDirection: 'row', gap: 10, paddingHorizontal: 18, alignItems: 'stretch' },
  event: { flex: 1, borderRadius: 6, borderWidth: 2, borderColor: '#8a7a6a', overflow: 'hidden' },
  eventIn: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 6 },
  eventArt: { width: 46, height: 58, borderRadius: 4, overflow: 'hidden' },
  eventTag: { fontFamily: F.uiBold, fontSize: 10, color: '#fff', backgroundColor: '#c33a2a', alignSelf: 'flex-start', paddingHorizontal: 4, borderRadius: 2 },
  eventText: { fontFamily: F.uiBold, fontSize: 14, color: C.ink, ...textShadow },
  daily: { flex: 1, minHeight: 70 },
  dailyRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dailyTitle: { fontFamily: F.uiBold, fontSize: 16, color: '#fff3e0', ...textShadow },
  dailySub: { fontFamily: F.ui, fontSize: 13, color: '#ffe8c8' },
});
