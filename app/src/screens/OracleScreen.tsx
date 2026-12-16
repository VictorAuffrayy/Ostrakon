// Bannière d'invocation limitée : Zeus, ses trois ★4 à taux augmenté et la Faveur des dieux (pitié).
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import { Image, Pressable, ScrollView, ScrollViewInstance, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { BANNER_DAYS_LEFT, FEATURED_4, HERO_BY_ID, PACK_BONUS, PACKS, PITY_HARD, PITY_SOFT, PULL_COST } from '../game/data';
import { useGame } from '../game/GameProvider';
import { eur, fmt, gemsToEur, packFor, summon } from '../game/logic';
import { FadeIn, Float, Glow, Pulse } from '../ui/anim';
import { ZEUS_BANNER } from '../ui/heroImages';
import { ConfirmDialog, ConfirmSpec } from '../ui/Confirm';
import { HeroCard } from '../ui/HeroCard';
import { AmbrosiaIcon, Laurel } from '../ui/icons';
import { GoldPlate, Meander, ResourceBar, Shard, Stars, tap } from '../ui/kit';
import { C, F, textShadow } from '../ui/theme';
import { ScreenProps } from './nav';
import { Coach, useCoachTarget } from '../ui/Coach';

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

// Hauteur de l'illustration de bannière et rapport largeur/hauteur de l'image.
const BANNER_H = 420;
const BANNER_RATIO = 1400 / 788;

export function OracleScreen({ go, open, topInset }: ScreenProps) {
  const { state, setState, showToast } = useGame();
  const { width } = useWindowDimensions();
  const zeus = HERO_BY_ID.zeus;
  const cardW = Math.min(110, (width - 64) / 3);

  const [ask, setAsk] = useState<ConfirmSpec | null>(null);
  // Tutoriel : on fait défiler jusqu'aux boutons d'invocation.
  const coach = useCoachTarget();
  const scroll = useRef<ScrollViewInstance>(null);
  const pull = (n: number) => {
    const r = summon(state, n);
    if (!r) {
      const missing = PULL_COST * n - state.gems;
      const k = packFor(state, missing);
      const [price, g] = PACKS[k];
      const got = g + (state.bought[k] ? PACK_BONUS[k] : g);
      setAsk({
        title: 'Ambroisie insuffisante',
        lines: [
          `Il manque ${fmt(missing)} ambroisie (≈ ${eur(gemsToEur(missing))}).`,
          `Le plus petit pack qui suffit : ${fmt(got)} ambroisie pour ${eur(price)}.`,
          'Vous pouvez aussi en gagner en jouant : histoire, quêtes, offrande du jour.',
        ],
        ok: "Voir l'Agora",
        onOk: () => go('agora'),
      });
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
      <ScrollView ref={scroll} contentContainerStyle={{ paddingBottom: 24 }} onContentSizeChange={() => { if (coach === 'oracle-10') scroll.current?.scrollToEnd({ animated: true }); }}>
        <View style={styles.tagWrap}>
          <Shard title={`Bannière limitée · encore ${BANNER_DAYS_LEFT} jours`} textStyle={{ fontSize: 15 }} />
        </View>
        <View style={styles.titleRow}>
          <Laurel size={34} />
          <Text style={styles.title}>{zeus.name.toUpperCase()}</Text>
          <Laurel size={34} flip />
        </View>
        <View style={{ alignItems: 'center', marginTop: -4 }}><Stars n={5} size={24} /></View>
        <Text style={styles.ep}>{zeus.epithet}</Text>

        <View style={styles.art}>
          <Meander height={12} color="#c0663a" bg="#3a1018" />
          <View style={{ height: BANNER_H }}>
            <Image source={ZEUS_BANNER} resizeMode="stretch" style={{ position: 'absolute', top: 0, height: BANNER_H, width: BANNER_H * BANNER_RATIO, left: (width - BANNER_H * BANNER_RATIO) / 2 }} />
            {/* Éclair qui pulse au-dessus de Zeus. */}
            <Glow style={styles.flash} min={0} max={0.28} duration={2600} />
            <LinearGradient colors={['transparent', 'rgba(26,6,9,0.75)']} style={styles.bannerFade} />
            <View style={styles.featRow}>
              {FEATURED_4.map((id, i) => (
                <FadeIn key={id} delay={150 + i * 120}>
                  <Float amp={4} duration={3000} delay={i * 400}>
                    <HeroCard
                      hero={HERO_BY_ID[id]}
                      width={cardW}
                      showRole={false}
                      onPress={() => (state.owned[id] ? open({ kind: 'hero', id }) : showToast(`${HERO_BY_ID[id].name} : ★4 à taux augmenté.`))}
                    />
                  </Float>
                </FadeIn>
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
            <Text style={styles.nextLabel}>Prochain ★5</Text>
            <Text style={styles.nextText} numberOfLines={1}>{state.guaranteed ? 'Zeus garanti' : '50 % Zeus'}</Text>
          </LinearGradient>
        </View>
        <Text style={styles.hint}>
          {state.pity5 >= PITY_SOFT
            ? 'Faveur ardente : la chance de ★5 augmente à chaque tirage.'
            : `Encore ${PITY_SOFT - state.pity5} tirages avant que la faveur s'embrase.`}
        </Text>

        <Text style={styles.invokeLabel}>Invoquer</Text>
        <View style={styles.buttons}>
          <View style={{ flex: 1 }}>
          <Shard onPress={() => pull(1)} style={styles.pull}>
            <View style={styles.pullRow}>
              <AmbrosiaIcon size={22} />
              <Text style={styles.pullText}>×1 · {PULL_COST}</Text>
            </View>
          </Shard>
          <Text style={styles.euro}>≈ {eur(gemsToEur(PULL_COST))}</Text>
          </View>
          <View style={{ flex: 1.15 }}>
          <Coach id="oracle-10">
          <Pulse scale={1.03} duration={1800} active={state.gems >= PULL_COST * 10}>
            <GoldPlate
              title={`×10 · ${fmt(PULL_COST * 10)}`}
              icon={<AmbrosiaIcon size={22} />}
              size="m"
              onPress={() => pull(10)}
            />
          </Pulse>
          </Coach>
          <Text style={styles.euro}>≈ {eur(gemsToEur(PULL_COST * 10))}</Text>
          </View>
        </View>
        <Text style={styles.random}>Tirage aléatoire · équivalent indicatif au pack de {eur(PACKS[2][0])}</Text>
        <View style={styles.links}>
          <Pressable onPress={() => { tap(); open({ kind: 'rates' }); }} hitSlop={8}><Text style={styles.link}>Taux et détails</Text></Pressable>
          <Text style={styles.linkSep}>·</Text>
          <Pressable onPress={() => { tap(); open({ kind: 'rates' }); }} hitSlop={8}><Text style={styles.link}>Historique</Text></Pressable>
        </View>
      </ScrollView>
      <ConfirmDialog spec={ask} onClose={() => setAsk(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  tagWrap: { alignItems: 'center', marginTop: 12 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 8 },
  title: { fontFamily: F.titleBlack, fontSize: 52, color: C.goldLight, letterSpacing: 3, ...textShadow },
  flash: { position: 'absolute', left: 0, right: 0, top: 0, height: 260, backgroundColor: '#fff6c8' },
  invokeLabel: { fontFamily: F.title, fontSize: 20, color: C.goldLight, textAlign: 'center', marginTop: 14, ...textShadow },
  ep: { fontFamily: F.ui, fontSize: 20, color: C.ink, textAlign: 'center', fontStyle: 'italic', marginTop: 2 },
  art: { marginTop: 10 },
  bannerFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 150 },
  featRow: { position: 'absolute', bottom: 8, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 10 },
  favor: { flexDirection: 'row', alignItems: 'center', marginTop: 14, paddingLeft: 16 },
  favorLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  favorTitle: { fontFamily: F.uiBold, fontSize: 19, color: C.goldLight },
  favorValue: { fontFamily: F.uiBold, fontSize: 24, color: C.ink },
  next: { flex: 1, paddingVertical: 8, paddingLeft: 20, paddingRight: 14, alignItems: 'flex-end' },
  nextLabel: { fontFamily: F.ui, fontSize: 13, color: '#ffe8c8' },
  nextText: { fontFamily: F.uiBold, fontSize: 18, color: '#fff3e0', ...textShadow },
  hint: { fontFamily: F.ui, fontSize: 14, color: C.inkDim, paddingHorizontal: 16, marginTop: 6 },
  buttons: { flexDirection: 'row', gap: 10, paddingHorizontal: 12, marginTop: 6, alignItems: 'center' },
  pull: { flex: 1, minHeight: 56 },
  pullRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pullText: { fontFamily: F.uiBold, fontSize: 18, color: '#fff3e0', ...textShadow },
  euro: { fontFamily: F.ui, fontSize: 13, color: C.inkDim, textAlign: 'center', marginTop: 4 },
  random: { fontFamily: F.ui, fontSize: 12, color: C.inkDim, textAlign: 'center', marginTop: 4, paddingHorizontal: 16 },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 14 },
  link: { fontFamily: F.ui, fontSize: 16, color: C.inkDim, textDecorationLine: 'underline' },
  linkSep: { color: C.inkDim },
});
