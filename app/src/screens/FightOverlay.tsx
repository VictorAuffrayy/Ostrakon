// Combat résolu par la puissance (en attendant le vrai tour par tour) : dans l'arène
// du chapitre, la barre de vie de l'adversaire fond, puis victoire ou défaite.
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { CHAPTERS, LEVELS } from '../game/data';
import { useGame } from '../game/GameProvider';
import { FightResult, fmt, team } from '../game/logic';
import { ARENA, BOSS, ENEMY } from '../ui/assets';
import { HeroArt } from '../ui/HeroArt';
import { Backdrop, Meander, Stars } from '../ui/kit';
import { C, F, textShadow } from '../ui/theme';


export function FightOverlay({ result, onClose }: { result: FightResult; onClose: () => void }) {
  const { state } = useGame();
  const { width, height } = useWindowDimensions();
  const L = LEVELS[result.level];
  const chapter = CHAPTERS[L.chapter];
  const hp = useRef(new Animated.Value(1)).current;
  const hit = useRef(new Animated.Value(0)).current;
  const [done, setDone] = useState(false);
  const bossHp = L.need * (L.boss ? 12 : 6);
  // En cas de défaite, le boss garde une part de vie proportionnelle à l'écart de puissance.
  const endHp = result.win ? 0 : Math.min(0.9, Math.max(0.08, 1 - result.power / result.need + 0.1));

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(hit, { toValue: 1, duration: 260, useNativeDriver: true }),
        Animated.timing(hit, { toValue: 0, duration: 260, useNativeDriver: true }),
      ]),
      { iterations: 3 },
    ).start();
    Animated.timing(hp, { toValue: endHp, duration: 1600, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(() => setDone(true));
  }, []);

  const arena = chapter.pantheon === 'all' ? ARENA.void : ARENA[chapter.pantheon];
  // Le Néant n'a pas de sbire propre : ses niveaux mêlent les ennemis des six mondes.
  const foe = L.boss ? BOSS[L.chapter] : chapter.pantheon === 'all' ? Object.values(ENEMY)[result.level % 6] : ENEMY[chapter.pantheon];
  const crit = Math.round(result.power * 0.35);

  return (
    <Pressable style={StyleSheet.absoluteFill} onPress={() => done && onClose()}>
      <Backdrop source={arena} width={width} height={height} />
      <LinearGradient colors={['rgba(14,26,42,0.55)', 'transparent', 'rgba(14,10,8,0.6)']} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
      <View style={styles.top}>
        <View style={styles.bossBox}>
          <Meander height={8} color="#5a2a12" />
          <Text style={styles.bossName}>{L.boss ? L.name : `${chapter.label} · niveau ${L.name}`}</Text>
          <View style={styles.hpBar}>
            <Animated.View style={[styles.hpFill, { width: hp.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
            <Animated.Text style={styles.hpText}>{fmt(bossHp)} PV · puissance {fmt(result.need)}</Animated.Text>
          </View>
          <Meander height={8} color="#5a2a12" />
        </View>
      </View>

      <View style={styles.boss}>
        <Animated.View style={{ transform: [{ translateX: hit.interpolate({ inputRange: [0, 1], outputRange: [0, 8] }) }] }}>
          <Image source={foe} resizeMode="contain" style={L.boss ? styles.bossImg : styles.foeImg} />
        </Animated.View>
        {!done ? (
          <Animated.Text style={[styles.dmg, { opacity: hit }]}>CRITIQUE ! −{fmt(crit)}</Animated.Text>
        ) : null}
      </View>

      <View style={styles.team}>
        {team(state).map((h) => (
          <View key={h.id} style={styles.fighter}>
            <View style={{ width: 80, height: 120 }}><HeroArt hero={h} width="100%" height="100%" bare /></View>
            <Text style={styles.fighterName}>{h.name}</Text>
            <View style={styles.pv}><View style={[styles.pvFill, { width: result.win ? '80%' : '25%' }]} /></View>
          </View>
        ))}
      </View>

      {done ? (
        <View style={styles.result}>
          <Text style={[styles.resultTitle, { color: result.win ? C.gold : C.red }]}>{result.win ? 'Victoire' : 'Défaite'}</Text>
          {result.win ? (
            <>
              <Stars n={result.stars} dim={3 - result.stars} size={34} />
              <Text style={styles.resultText}>
                {result.reward ? `+${result.reward} ambroisie · ` : ''}+{fmt(result.gold)} or
                {L.boss && result.reward ? ' · chapitre terminé !' : ''}
              </Text>
            </>
          ) : (
            <Text style={styles.resultText}>
              Il vous manque environ {fmt(Math.max(0, result.need - result.power))} de puissance. Entraînez l'équipe, éveillez vos héros ou invoquez-en de nouveaux.
            </Text>
          )}
          <Text style={styles.hint}>Toucher pour continuer</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  top: { paddingTop: 60, paddingHorizontal: 18 },
  bossBox: { backgroundColor: '#a8582a', borderWidth: 2, borderColor: '#5a2a12', borderRadius: 4, paddingHorizontal: 8, paddingVertical: 4 },
  bossName: { fontFamily: F.uiBold, fontSize: 20, color: '#fff3e0', textAlign: 'center', ...textShadow },
  hpBar: { height: 24, backgroundColor: '#2a1008', borderRadius: 4, marginVertical: 4, overflow: 'hidden', justifyContent: 'center' },
  hpFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: C.hp },
  hpText: { fontFamily: F.uiBold, fontSize: 13, color: '#fff', textAlign: 'center', ...textShadow },
  boss: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bossImg: { width: 300, height: 300 },
  foeImg: { width: 220, height: 220 },
  dmg: { position: 'absolute', left: 30, top: 40, fontFamily: F.uiBold, fontSize: 32, color: '#ffb02a', ...textShadow, transform: [{ rotate: '-8deg' }] },
  team: { flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: 8, paddingBottom: 40 },
  fighter: { alignItems: 'center' },
  fighterName: { fontFamily: F.uiBold, fontSize: 14, color: '#fff3e0', ...textShadow },
  pv: { width: 70, height: 7, backgroundColor: '#3a2a20', borderRadius: 3, marginTop: 2 },
  pvFill: { height: 7, backgroundColor: C.hp, borderRadius: 3 },
  result: { position: 'absolute', left: 20, right: 20, top: '30%', backgroundColor: 'rgba(26,6,9,0.94)', borderRadius: 8, borderWidth: 2, borderColor: C.gold, padding: 20, alignItems: 'center', gap: 8 },
  resultTitle: { fontFamily: F.title, fontSize: 40, ...textShadow },
  resultText: { fontFamily: F.ui, fontSize: 17, color: C.ink, textAlign: 'center' },
  hint: { fontFamily: F.ui, fontSize: 15, color: C.inkDim, marginTop: 6 },
});
