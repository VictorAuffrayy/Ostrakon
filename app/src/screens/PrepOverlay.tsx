// Préparation d'un combat d'histoire, mise en scène sur l'arène du chapitre :
// les monstres en haut, l'équipe en bas sur ses socles, les deux puissances face à face.
// Le banc en bas liste les héros possédés : toucher pour placer ou retirer (4 au plus).
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image, LayoutChangeEvent, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { CHAPTERS, HERO_BY_ID, levelAt, MODES, ROSTER } from '../game/data';
import { useGame } from '../game/GameProvider';
import { combos, fmt, heroLevel, heroPower, heroRank, setSquad, squadPower, starMaskOf, team } from '../game/logic';
import { Float, Pulse, PopIn } from '../ui/anim';
import { arenaOf, foeOf, ICON } from '../ui/assets';
import { HeroArt } from '../ui/HeroArt';
import { HeroTile } from '../ui/HeroTile';
import { SwordsIcon } from '../ui/icons';
import { Backdrop, GoldPlate, StoneSquare, tap } from '../ui/kit';
import { ObjectiveList } from '../ui/ObjectiveList';
import { C, F, textShadow } from '../ui/theme';
import { Coach } from '../ui/Coach';

export function PrepOverlay({ level, topInset, onClose, onStart }: {
  level: number; topInset: number; onClose: () => void; onStart: () => void;
}) {
  const { state, setState, showToast } = useGame();
  const { width, height } = useWindowDimensions();
  const mode = state.mode ?? 0;
  const L = levelAt(mode, level);
  const chapter = CHAPTERS[L.chapter];
  const [picked, setPicked] = useState<string[]>(() => team(state).map((h) => h.id));
  const [auto, setAuto] = useState(state.autoFight ?? true);
  const [stageH, setStageH] = useState(0);

  const heroes = picked.map((id) => HERO_BY_ID[id]);
  const active = combos(heroes);
  const power = squadPower(state, heroes);
  const ratio = power / L.need;
  const verdict = ratio >= 1.25 ? ['Facile', '#6ad86a'] : ratio >= 1 ? ['Équilibré', C.goldLight] : ratio >= 0.85 ? ['Risqué', '#ffa040'] : ['Très difficile', '#ff5a4a'];
  const owned = ROSTER.filter((h) => state.owned[h.id]).sort((a, b) => heroPower(state, b) - heroPower(state, a));

  const big = L.boss || L.elite;
  const waves = 2 + Math.floor(L.index / 20);
  const stepName = `${L.elite ? 'Gardien' : 'Étape'} ${L.name}`;

  // Tailles des figurines d'après la place disponible sur la scène.
  // Bloc des héros : figurine + plaque (30) + décalage en zigzag ; bloc des monstres : décalage + étiquette (34).
  const heroW = Math.min(96, (width - 24) / 4 - 6);
  const heroH = Math.max(40, Math.min(heroW * 1.45, ((stageH - 64) * 0.55) / 1.16));
  const mobS = Math.max(40, Math.min(big ? 190 : 104, (stageH - heroH * 1.16 - 30 - 40) / (big ? 1 : 1.3)));
  const tile = Math.min(66, (width - 24 - 4 * 8) / 5);

  const toggle = (id: string) => {
    tap();
    setPicked((p) => {
      if (p.includes(id)) return p.filter((x) => x !== id);
      if (p.length >= 4) { showToast('Équipe complète : touchez un héros sur la scène pour le retirer.'); return p; }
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
      <Backdrop source={arenaOf(L.chapter)} width={width} height={height} />
      <LinearGradient
        colors={['rgba(20,8,10,0.85)', 'rgba(20,8,10,0.15)', 'rgba(20,8,10,0.1)', 'rgba(20,8,10,0.75)']}
        locations={[0, 0.25, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />

      {/* En-tête : retour et nom de l'étape */}
      <View style={[styles.header, { paddingTop: topInset + 6 }]}>
        <StoneSquare onPress={onClose} />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>{L.boss ? L.name : stepName}</Text>
          <Text style={styles.sub} numberOfLines={1}>
            {mode ? <Text style={{ color: MODES[mode].color, fontFamily: F.uiBold }}>{`${MODES[mode].name} · `}</Text> : null}
            {L.boss ? 'Boss · ' : ''}{chapter.label} · {chapter.title}
          </Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      {/* Les deux puissances face à face */}
      <View style={styles.versus}>
        <View style={[styles.side, { alignItems: 'flex-end' }]}>
          <Text style={styles.sideLabel}>Votre équipe</Text>
          <Text style={styles.sidePower}>⚔ {fmt(power)}</Text>
        </View>
        <View style={styles.vsMedal}>
          <Image source={ICON.vs} resizeMode="contain" style={styles.vsImg} />
          <Text style={styles.vsText}>VS</Text>
        </View>
        <View style={styles.side}>
          <Text style={styles.sideLabel}>Conseillée</Text>
          <Text style={[styles.sidePower, { color: '#ffb0a0' }]}>⚔ {fmt(L.need)}</Text>
        </View>
      </View>
      <View style={{ alignItems: 'center', marginTop: 4 }}>
        <View style={[styles.verdict, { borderColor: verdict[1] }]}>
          <Text style={[styles.verdictText, { color: verdict[1] }]}>{verdict[0]}</Text>
        </View>
      </View>

      {/* Scène : adversaires en haut, équipe en bas */}
      <View style={{ flex: 1 }} onLayout={(e: LayoutChangeEvent) => setStageH(e.nativeEvent.layout.height)}>
        {stageH > 0 ? (
          <>
            <View style={styles.foes}>
              {(big ? [0] : [0, 1, 2]).map((i) => (
                <Float key={i} amp={4} duration={2600 + i * 300} delay={i * 200} style={{ marginTop: !big && i !== 1 ? mobS * 0.3 : 0 }}>
                  <View style={styles.foeShadow} />
                  <Image source={foeOf(L, 0, i)} resizeMode="contain" style={{ width: mobS, height: mobS }} />
                </Float>
              ))}
            </View>
            <View style={styles.waveTag}>
              <Text style={styles.waveText}>
                {L.boss ? 'Boss · attaque de zone tous les 3 tours' : L.elite ? 'Gardien d\'étape · un seul adversaire' : `${waves} vagues de 3 monstres`}
              </Text>
            </View>

            <View style={styles.squad}>
              {[0, 1, 2, 3].map((i) => {
                const id = picked[i];
                const lift = i % 2 === 1 ? heroH * 0.16 : 0;
                return (
                  <View key={id ?? `empty-${i}`} style={{ width: heroW, alignItems: 'center', marginBottom: lift }}>
                    {id ? (
                      <PopIn from={0.7}>
                        <Pressable onPress={() => toggle(id)} style={{ alignItems: 'center' }}>
                          <Image source={ICON.socle} resizeMode="contain" style={[styles.pedestal, { width: heroW * 1.05, height: heroW * 0.57, top: heroH - heroW * 0.36 }]} />
                          <View style={{ width: heroW, height: heroH }}>
                            <HeroArt hero={HERO_BY_ID[id]} width="100%" height="100%" bare />
                          </View>
                          <View style={styles.plate}>
                            <Text style={styles.plateName} numberOfLines={1}>{HERO_BY_ID[id].name}</Text>
                            <Text style={styles.plateLevel}>Nv {heroLevel(state, id)}</Text>
                          </View>
                        </Pressable>
                      </PopIn>
                    ) : (
                      <Pulse scale={1.06} duration={1800}>
                        <View style={{ width: heroW, height: heroH, justifyContent: 'flex-end', alignItems: 'center' }}>
                          <View style={[styles.emptySlot, { width: heroW * 0.9, height: heroW * 0.38 }]}>
                            <Text style={styles.emptyPlus}>+</Text>
                          </View>
                        </View>
                        <View style={[styles.plate, { opacity: 0 }]}><Text style={styles.plateName}> </Text><Text style={styles.plateLevel}> </Text></View>
                      </Pulse>
                    )}
                  </View>
                );
              })}
            </View>
          </>
        ) : null}
      </View>

      {/* Objectifs et combos */}
      <View style={styles.info}>
        <ObjectiveList level={level} mask={starMaskOf(state, level)} heroes={heroes} compact />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.combos}>
          {active.length ? active.map((c) => (
            <View key={c.id} style={[styles.combo, { borderColor: c.color }]}>
              <Text style={[styles.comboText, { color: c.color }]} numberOfLines={1}>{c.name} · +{Math.round(c.bonus * 100)} %</Text>
            </View>
          )) : (
            <Text style={styles.hint} numberOfLines={1}>Aucun combo : un panthéon, Gardien + Soigneur, Attaquant + Fléau…</Text>
          )}
        </ScrollView>
      </View>

      {/* Banc des héros, mode des ultimes et lancement */}
      <View style={styles.bench}>
        <Text style={styles.benchLabel}>Vos héros ({picked.length}/4) · touchez pour placer ou retirer</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 12, paddingTop: 6, paddingBottom: 2 }}>
          {owned.map((h) => (
            <HeroTile
              key={h.id}
              hero={h}
              size={tile}
              rank={heroRank(state, h.id)}
              level={heroLevel(state, h.id)}
              picked={picked.includes(h.id)}
              onPress={() => toggle(h.id)}
            />
          ))}
        </ScrollView>
        <View style={styles.actions}>
          <View style={styles.modeBox}>
            <Text style={styles.modeLabel}>Ultimes</Text>
            <View style={styles.segment}>
              {([['Auto', true], ['Manuel', false]] as const).map(([t, v]) => (
                <Pressable key={t} onPress={() => { tap(); setAuto(v); }} style={[styles.segBtn, auto === v && styles.segOn]}>
                  <Text style={[styles.segText, auto === v && { color: '#3b2410' }]}>{t}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          <Coach id="prep-start" style={{ flex: 1 }}>
            <GoldPlate
              title={L.boss ? 'Affronter' : 'Combattre'}
              icon={<SwordsIcon size={22} color="#3b2410" />}
              onPress={start}
              disabled={!picked.length}
              size="m"
            />
          </Coach>
        </View>
      </View>
    </View>
  );
}

const panel = { backgroundColor: 'rgba(26,6,9,0.82)', borderColor: '#8f4424' };

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 4 },
  title: { fontFamily: F.title, fontSize: 22, color: C.goldLight, ...textShadow },
  sub: { fontFamily: F.ui, fontSize: 13, color: C.inkDim, ...textShadow },
  versus: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 4, paddingHorizontal: 12 },
  side: { flex: 1, paddingHorizontal: 10, paddingVertical: 4, ...panel, borderWidth: 1.5, borderRadius: 6 },
  sideLabel: { fontFamily: F.ui, fontSize: 12, color: C.inkDim },
  sidePower: { fontFamily: F.uiBold, fontSize: 22, color: C.ink, ...textShadow },
  vsMedal: {
    width: 58, height: 58, marginHorizontal: -8, zIndex: 1, alignItems: 'center', justifyContent: 'center',
  },
  vsImg: { position: 'absolute', left: 0, top: 0, width: 58, height: 58 },
  vsText: { fontFamily: F.titleBlack, fontSize: 19, color: '#fff6d0', ...textShadow, textShadowRadius: 4 },
  verdict: { borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 1, backgroundColor: 'rgba(26,6,9,0.85)' },
  verdictText: { fontFamily: F.uiBold, fontSize: 13 },
  foes: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-start', gap: 4, marginTop: 6 },
  foeShadow: { position: 'absolute', bottom: 4, left: '20%', right: '20%', height: 12, borderRadius: 8, backgroundColor: 'rgba(0,0,0,0.35)' },
  waveTag: { alignSelf: 'center', marginTop: 2, paddingHorizontal: 10, paddingVertical: 2, borderRadius: 10, backgroundColor: 'rgba(60,14,14,0.85)', borderWidth: 1, borderColor: '#8a2a1a' },
  waveText: { fontFamily: F.uiBold, fontSize: 12, color: '#ffc8b8' },
  squad: { position: 'absolute', left: 12, right: 12, bottom: 4, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  pedestal: { position: 'absolute' },
  plate: { marginTop: 2, alignItems: 'center', paddingHorizontal: 6, borderRadius: 4, backgroundColor: 'rgba(26,6,9,0.8)' },
  plateName: { fontFamily: F.uiBold, fontSize: 12, color: C.ink, lineHeight: 14 },
  plateLevel: { fontFamily: F.ui, fontSize: 12, color: C.goldLight, lineHeight: 13 },
  emptySlot: {
    borderRadius: 60, borderWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(246,217,138,0.8)', backgroundColor: 'rgba(26,6,9,0.45)',
    alignItems: 'center', justifyContent: 'center',
  },
  emptyPlus: { fontFamily: F.uiBold, fontSize: 24, color: C.goldLight, lineHeight: 26 },
  info: { marginHorizontal: 12, marginBottom: 8, padding: 8, gap: 6, borderRadius: 8, borderWidth: 1.5, ...panel },
  combos: { flexDirection: 'row', gap: 5 },
  combo: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
  comboText: { fontFamily: F.uiBold, fontSize: 12 },
  hint: { fontFamily: F.ui, fontSize: 12, color: C.inkDim },
  bench: { paddingBottom: 12, backgroundColor: 'rgba(42,12,21,0.96)', borderTopWidth: 2, borderTopColor: C.terracottaDark },
  benchLabel: { fontFamily: F.uiBold, fontSize: 13, color: C.goldLight, paddingHorizontal: 12, paddingTop: 8 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingTop: 8 },
  modeBox: { alignItems: 'center', gap: 2 },
  modeLabel: { fontFamily: F.ui, fontSize: 12, color: C.inkDim },
  segment: { flexDirection: 'row', borderRadius: 6, borderWidth: 1.5, borderColor: C.terracottaDark, overflow: 'hidden' },
  segBtn: { paddingHorizontal: 10, paddingVertical: 6, backgroundColor: 'rgba(0,0,0,0.25)' },
  segOn: { backgroundColor: C.gold },
  segText: { fontFamily: F.uiBold, fontSize: 14, color: C.ink },
});

