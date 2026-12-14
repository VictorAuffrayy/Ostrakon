// Bannière d'invocation limitée : Zeus, ses trois ★4 à taux augmenté et la Faveur des dieux (pitié).
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { BANNER_DAYS_LEFT, FEATURED_4, HERO_BY_ID, PITY_HARD, PITY_SOFT, PULL_COST } from '../game/data';
import { useGame } from '../game/GameProvider';
import { fmt, summon } from '../game/logic';
import { HeroArt } from '../ui/HeroArt';
import { HeroCard } from '../ui/HeroCard';
import { AmbrosiaIcon, Laurel } from '../ui/icons';
import { GoldPlate, Meander, ResourceBar, Shard, Stars, tap } from '../ui/kit';
import { C, F, textShadow } from '../ui/theme';
import { ScreenProps } from './nav';

function Lightning({ width, height }: { width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" style={StyleSheet.absoluteFill}>
      {Array.from({ length: 40 }, (_, i) => (
        <Circle key={i} cx={(i * 97) % 400} cy={(i * 53) % 200} r={i % 3 ? 1 : 1.8} fill="#fff" opacity={0.3 + (i % 4) / 6} />
      ))}
      <Path d="M0 300 Q100 230 200 255 T400 235 V300Z" fill="#2a3048" />
      <G fill="#e9e2d4" opacity="0.85">
        {[300, 330, 360, 390].map((x) => <Rect key={x} x={x} y="170" width="11" height="90" />)}
        <Path d="M292 170 350 140 408 170Z" />
        <Rect x="10" y="190" width="12" height="70" /><Rect x="34" y="205" width="12" height="55" />
      </G>
      <Path d="M70 0 45 70h18L48 130l40-70H70l18-60Z" fill="#fff2b0" opacity="0.85" />
      <Path d="M330 20 312 80h14l-10 50 30-60h-14l12-50Z" fill="#fff2b0" opacity="0.7" />
    </Svg>
  );
}

/** Anneau de la Faveur des dieux, avec le repère du 74e tirage. */
function FavorRing({ value }: { value: number }) {
  const r = 30;
  const len = 2 * Math.PI * r;
  const a = (PITY_SOFT / PITY_HARD) * 2 * Math.PI - Math.PI / 2;
  return (
    <Svg width={76} height={76} viewBox="0 0 76 76">
      <Circle cx="38" cy="38" r={r} stroke="#3a1a14" strokeWidth="8" fill="none" />
      <Circle
        cx="38" cy="38" r={r} stroke={C.gold} strokeWidth="8" fill="none"
        strokeDasharray={`${(value / PITY_HARD) * len} ${len}`} transform="rotate(-90 38 38)" strokeLinecap="round"
      />
      <Path d={`M${38 + Math.cos(a) * 24} ${38 + Math.sin(a) * 24}L${38 + Math.cos(a) * 36} ${38 + Math.sin(a) * 36}`} stroke="#fff" strokeWidth="2" />
    </Svg>
  );
}

export function OracleScreen({ go, open, topInset }: ScreenProps) {
  const { state, setState, showToast } = useGame();
  const { width } = useWindowDimensions();
  const zeus = HERO_BY_ID.zeus;
  const cardW = Math.min(110, (width - 64) / 3);

  const pull = (n: number) => {
    const r = summon(state, n);
    if (!r) {
      showToast(`Il manque ${fmt(PULL_COST * n - state.gems)} ambroisie.`);
      go('agora');
      return;
    }
    setState(r.state);
    open({ kind: 'summon', results: r.results });
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.wine }}>
      <View style={{ paddingTop: topInset + 6, paddingHorizontal: 10, paddingBottom: 6 }}>
        <ResourceBar gems={state.gems} gold={state.gold} onShop={() => go('agora')} />
      </View>
      <Meander height={10} color="#8f4424" />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={styles.tagWrap}>
          <Shard title={`Bannière limitée · encore ${BANNER_DAYS_LEFT} jours`} textStyle={{ fontSize: 15 }} />
        </View>
        <View style={styles.titleRow}>
          <Text style={styles.bolt}>⚡</Text>
          <Laurel size={34} />
          <Text style={styles.title}>{zeus.name.toUpperCase()}</Text>
          <Laurel size={34} flip />
          <Text style={styles.bolt}>⚡</Text>
        </View>
        <View style={{ alignItems: 'center', marginTop: -4 }}><Stars n={5} size={24} /></View>
        <Text style={styles.ep}>{zeus.epithet}</Text>

        <View style={styles.art}>
          <Meander height={12} color="#c0663a" bg="#3a1018" />
          <View style={{ height: 300 }}>
            <LinearGradient colors={['#2a3a6a', '#6a7aa8', '#c9c0b0']} style={StyleSheet.absoluteFill} />
            <Lightning width={width} height={300} />
            <View style={styles.ring} />
            <View style={styles.zeus}><HeroArt hero={zeus} width="100%" height="100%" bare /></View>
            <View style={styles.featRow}>
              {FEATURED_4.map((id) => (
                <HeroCard
                  key={id}
                  hero={HERO_BY_ID[id]}
                  width={cardW}
                  showRole={false}
                  onPress={() => (state.owned[id] ? open({ kind: 'hero', id }) : showToast(`${HERO_BY_ID[id].name} : ★4 à taux augmenté.`))}
                />
              ))}
            </View>
          </View>
          <Meander height={12} color="#c0663a" bg="#3a1018" />
        </View>

        <View style={styles.favor}>
          <View style={styles.favorLeft}>
            <FavorRing value={state.pity5} />
            <View>
              <Text style={styles.favorTitle}>Faveur des dieux</Text>
              <Text style={styles.favorValue}>{state.pity5} / {PITY_HARD}</Text>
            </View>
          </View>
          <LinearGradient colors={['rgba(192,102,58,0)', '#c0663a']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.next}>
            <Text style={styles.nextText}>Prochain ★5 : {state.guaranteed ? 'Zeus garanti' : '50 % Zeus'}</Text>
          </LinearGradient>
        </View>
        <Text style={styles.hint}>
          {state.pity5 >= PITY_SOFT
            ? 'Faveur ardente : la chance de ★5 augmente à chaque tirage.'
            : `Encore ${PITY_SOFT - state.pity5} tirages avant que la faveur s'embrase.`}
        </Text>

        <View style={styles.buttons}>
          <Shard onPress={() => pull(1)} style={styles.pull} disabled={state.gems < PULL_COST}>
            <View style={styles.pullRow}>
              <Text style={styles.pullText}>Invoquer ×1 · {PULL_COST}</Text>
              <AmbrosiaIcon size={22} />
            </View>
          </Shard>
          <GoldPlate
            title={`Invoquer ×10 · ${fmt(PULL_COST * 10)}`}
            icon={undefined}
            size="m"
            onPress={() => pull(10)}
            disabled={state.gems < PULL_COST * 10}
            style={{ flex: 1.15 }}
          />
        </View>
        <View style={styles.links}>
          <Pressable onPress={() => { tap(); open({ kind: 'rates' }); }} hitSlop={8}><Text style={styles.link}>Taux et détails</Text></Pressable>
          <Text style={styles.linkSep}>·</Text>
          <Pressable onPress={() => { tap(); open({ kind: 'rates' }); }} hitSlop={8}><Text style={styles.link}>Historique</Text></Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  tagWrap: { alignItems: 'center', marginTop: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 8 },
  title: { fontFamily: F.titleBlack, fontSize: 52, color: C.goldLight, letterSpacing: 3, ...textShadow },
  bolt: { fontSize: 26, color: C.gold },
  ep: { fontFamily: F.ui, fontSize: 20, color: C.ink, textAlign: 'center', fontStyle: 'italic', marginTop: 2 },
  art: { marginTop: 10 },
  ring: { position: 'absolute', alignSelf: 'center', top: 16, width: 240, height: 240, borderRadius: 120, borderWidth: 6, borderColor: '#b8743a', opacity: 0.9 },
  zeus: { position: 'absolute', alignSelf: 'center', top: 0, width: 220, height: 300 },
  featRow: { position: 'absolute', bottom: 8, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 10 },
  favor: { flexDirection: 'row', alignItems: 'center', marginTop: 14, paddingLeft: 16 },
  favorLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  favorTitle: { fontFamily: F.uiBold, fontSize: 19, color: C.goldLight },
  favorValue: { fontFamily: F.uiBold, fontSize: 24, color: C.ink },
  next: { flex: 1.1, paddingVertical: 10, paddingLeft: 24, paddingRight: 12 },
  nextText: { fontFamily: F.uiBold, fontSize: 17, color: '#fff3e0', textAlign: 'right', ...textShadow },
  hint: { fontFamily: F.ui, fontSize: 14, color: C.inkDim, paddingHorizontal: 16, marginTop: 6 },
  buttons: { flexDirection: 'row', gap: 10, paddingHorizontal: 12, marginTop: 16, alignItems: 'center' },
  pull: { flex: 1, minHeight: 56 },
  pullRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pullText: { fontFamily: F.uiBold, fontSize: 18, color: '#fff3e0', ...textShadow },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 14 },
  link: { fontFamily: F.ui, fontSize: 16, color: C.inkDim, textDecorationLine: 'underline' },
  linkSep: { color: C.inkDim },
});
