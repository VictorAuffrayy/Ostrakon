// Écran d'accueil : le héros favori devant le temple, au crépuscule.
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { CHAPTERS, ENERGY_MAX, HERO_BY_ID, LEVELS } from '../game/data';
import { useGame } from '../game/GameProvider';
import { claimDaily, dailyGift, favoriteHero, today } from '../game/logic';
import { BRAND, DECOR } from '../ui/assets';
import { HeroArt } from '../ui/HeroArt';
import { AmbrosiaIcon, HelmetIcon } from '../ui/icons';
import { Backdrop, BronzeMedal, GoldPlate, Meander, ResourceBar, Shard, tap } from '../ui/kit';
import { C, F, textShadow } from '../ui/theme';
import { ScreenProps } from './nav';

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
      <Backdrop source={DECOR.temple} width={width} height={height} />

      <View style={[styles.top, { paddingTop: topInset + 6 }]}>
        <View style={styles.profile}>
          <LinearGradient colors={['#f0e8da', '#c9bfae']} style={styles.avatar}>
            <Image source={BRAND.avatar} style={{ width: 40, height: 40 }} />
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
