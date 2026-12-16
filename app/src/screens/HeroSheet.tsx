// Fiche d'un héros, mise en scène : le héros en pied sur l'arène de son panthéon, ses compétences
// en médaillons de part et d'autre, flèches pour passer au héros voisin, puis la stèle de progression
// (niveau en direct ; ascension et histoire dans des panneaux qui s'ouvrent par-dessus).
import { LinearGradient } from 'expo-linear-gradient';
import { isValidElement, ReactNode, useState } from 'react';
import { Image, ImageSourcePropType, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { BASE_RANK, CONCORD_UNLOCK, HERO_BY_ID, LEVEL_CAP, MAX_RANK, PANTHEONS, RANKS, ROSTER, Role, SOURCES } from '../game/data';
import { useGame } from '../game/GameProvider';
import {
  ascend, ascendCheck, concordOpen, fmt, heroPower, heroRank, isSynced, levelCheck, levelUp, rankUnlocked, spareCopies, unlockLabel,
} from '../game/logic';
import { FadeIn, Float, Glow, PopIn, Pulse, Spin } from '../ui/anim';
import { ARENA, ICON, SKILL, SUMMON } from '../ui/assets';
import { ConfirmDialog, ConfirmSpec } from '../ui/Confirm';
import { HeroArt } from '../ui/HeroArt';
import { RankStars, rankFrame } from '../ui/HeroCard';
import { IchorIcon, Laurel, PantheonMedal } from '../ui/icons';
import { GoldPlate, Meander, Shard, tap } from '../ui/kit';
import { C, F, FILL, textShadow } from '../ui/theme';
import { buzz, play } from '../ui/sound';
import { Coach } from '../ui/Coach';

const SKILLS: Record<Role, [string, string][]> = {
  Attaquant: [['Frappe', 'Gros dégâts sur une cible.'], ['Assaut', 'Frappe deux fois la même cible.'], ['Ultime', 'Coup décisif, plus fort sur une cible affaiblie.']],
  Fléau: [['Frappe', 'Dégâts sur une cible.'], ['Onde', 'Touche tous les ennemis.'], ['Ultime', 'Dégâts de zone et effet dans la durée.']],
  Gardien: [['Frappe', 'Dégâts légers et provocation.'], ['Rempart', "Protège l'allié le plus faible."], ['Ultime', "Bouclier sur toute l'équipe."]],
  Soigneur: [['Frappe', 'Dégâts légers.'], ['Soin', "Rend des PV à l'allié le plus blessé."], ['Ultime', "Soigne toute l'équipe et retire les malus."]],
  Oracle: [['Frappe', 'Dégâts légers.'], ['Présage', "Renforce l'attaque d'un allié."], ['Ultime', "Donne un tour d'avance à l'équipe."]],
};
const ROLE_KEY: Record<Role, string> = { Attaquant: 'att', 'Fléau': 'fle', Gardien: 'gar', Soigneur: 'soi', Oracle: 'ora' };

type Panel = 'ascension' | 'histoire' | null;

export function HeroSheet({ id, onClose, onPlace }: { id: string; onClose: () => void; onPlace: () => void }) {
  const { state, setState, showToast } = useGame();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [curId, setCurId] = useState(id);
  const [skill, setSkill] = useState<number | null>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const [burst, setBurst] = useState<number | null>(null);

  const hero = HERO_BY_ID[curId];
  const owned = !!state.owned[hero.id];
  // Les flèches parcourent les héros possédés (ou tout le roster pour un héros pas encore invoqué).
  const list = (state.owned[id] ? ROSTER.filter((h) => state.owned[h.id]) : ROSTER).map((h) => h.id);
  const at = Math.max(0, list.indexOf(curId));
  const step = (d: number) => { tap(); setSkill(null); setCurId(list[(at + d + list.length) % list.length]); };

  const rank = heroRank(state, hero.id);
  const R = RANKS[rank];
  const frame = rankFrame(rank);
  const pc = PANTHEONS[hero.pantheon].color;
  const skills = SKILLS[hero.role];
  const lv = levelCheck(state, hero.id);
  const check = ascendCheck(state, hero.id);

  const [info, setInfo] = useState<ConfirmSpec | null>(null);
  const where: OnWhere = (name, from) => setInfo({ title: name, lines: ['Où en trouver :', from], ok: 'Compris' });

  const doLevel = (n: number) => {
    const r = levelUp(state, hero.id, n);
    if (r.gained) { setState(r.state); play('niveau'); buzz('success'); } else play('refus');
    showToast(r.message);
  };
  const doAscend = () => {
    const r = ascend(state, hero.id);
    if (!r.ok) { play('refus'); return showToast(r.message); }
    setState(r.state);
    play('rare4');
    buzz('success');
    setPanel(null);
    setBurst(heroRank(r.state, hero.id));
    setTimeout(() => setBurst(null), 2200);
  };

  // Scène : tout ce qui reste entre l'en-tête et la stèle du bas.
  const headerH = insets.top + 86;
  const bottomH = owned ? 256 : 150;
  const stageH = Math.max(220, height - headerH - bottomH);
  const medal = Math.min(64, width * 0.16);
  // Illustrations de 900 px de haut, larges de 0,54 à 0,77 fois la hauteur : on cale la figurine par la hauteur.
  const artH = Math.min(stageH - 22, (width - medal * 2 - 30) / 0.66);
  const artW = artH * 0.66;
  const nameSize = Math.min(32, (width - 130) / (hero.name.length * 0.72));

  // Médaillons : Ultime en haut à gauche, les deux autres compétences en arc à droite et en bas à gauche.
  const slots: { i: number; left?: number; right?: number; top: number }[] = [
    { i: 2, left: 14, top: stageH * 0.1 },
    { i: 0, left: 26, top: stageH * 0.42 },
    { i: 1, right: 14, top: stageH * 0.1 },
  ];

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: C.wineDeep }]}>
      <Image source={ARENA[hero.pantheon]} resizeMode="cover" style={{ position: 'absolute', width, height }} />
      <LinearGradient
        colors={['rgba(20,8,10,0.92)', 'rgba(20,8,10,0.35)', 'rgba(20,8,10,0.25)', 'rgba(20,8,10,0.95)']}
        locations={[0, 0.22, 0.6, 0.8]}
        style={StyleSheet.absoluteFill}
      />

      {/* En-tête : rang, nom, épithète, étoiles */}
      <View style={[styles.header, { paddingTop: insets.top + 8, height: headerH }]}>
        <Text style={[styles.rankName, { color: R.color }]}>{owned ? R.name : 'Pas encore invoqué'}</Text>
        <Text style={[styles.name, { fontSize: nameSize }]} numberOfLines={1}>{hero.name}</Text>
        <Text style={styles.epithet} numberOfLines={1}>{hero.epithet}</Text>
      </View>

      {/* Scène */}
      <View style={{ height: stageH }}>
        {/* Halo doux aux couleurs du panthéon (dégradé radial : un disque plein paraît plat sur téléphone). */}
        <Glow style={[styles.halo, { width: artW * 1.5, height: artW * 1.5, left: (width - artW * 1.5) / 2, top: stageH - 22 - artH * 0.62 - artW * 0.75 }]} min={0.45} max={0.85} duration={3000}>
          <Svg width={artW * 1.5} height={artW * 1.5}>
            <Defs>
              <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor={pc} stopOpacity="0.75" />
                <Stop offset="0.55" stopColor={pc} stopOpacity="0.3" />
                <Stop offset="1" stopColor={pc} stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Circle cx={artW * 0.75} cy={artW * 0.75} r={artW * 0.75} fill="url(#halo)" />
          </Svg>
        </Glow>
        <Spin style={[styles.rays, { width: artW * 1.5, height: artW * 1.5, left: (width - artW * 1.5) / 2, top: stageH - 22 - artH * 0.62 - artW * 0.75 }]} duration={40000}>
          <Image source={SUMMON.constellation} resizeMode="contain" style={{ width: '100%', height: '100%', opacity: 0.25 }} />
        </Spin>
        <Image source={ICON.socle} resizeMode="contain" style={[styles.pedestal, { width: artW * 1.05, height: artW * 0.57, left: (width - artW * 1.05) / 2, top: stageH - 22 - artW * 0.36 }]} />
        <FadeIn key={hero.id} from={8} duration={300} style={{ position: 'absolute', left: 0, right: 0, top: stageH - 22 - artH, height: artH }}>
          <Float amp={3} duration={3600}>
            <View style={{ width, height: artH, opacity: owned ? 1 : 0.55 }}>
              <HeroArt hero={hero} width="100%" height="100%" bare />
            </View>
          </Float>
        </FadeIn>

        {slots.map(({ i, left, right, top }) => (
          <Pressable
            key={i}
            onPress={() => { tap(); setSkill(skill === i ? null : i); }}
            style={[styles.skill, { left, right, top, width: medal, height: medal, borderRadius: medal / 2 }, skill === i && { borderColor: C.goldLight }]}
          >
            <Image source={SKILL[ROLE_KEY[hero.role]][i]} resizeMode="contain" style={{ width: medal * 0.86, height: medal * 0.86 }} />
            <Text style={styles.skillName} numberOfLines={1}>{skills[i][0]}</Text>
          </Pressable>
        ))}

        <Pressable onPress={() => { tap(); setSkill(null); setPanel('histoire'); }} style={[styles.quote, { right: 14, top: stageH * 0.42 }]}>
          <Image source={ICON.sceau} resizeMode="contain" style={{ width: 50, height: 50 }} />
          <Text style={styles.quoteLabel}>Histoire</Text>
        </Pressable>

        {list.length > 1 ? (
          <>
            <Pressable onPress={() => step(-1)} style={[styles.arrow, { left: 6, top: stageH * 0.68 }]} accessibilityLabel="Héros précédent">
              <Image source={ICON.fleche} resizeMode="contain" style={[styles.arrowImg, { transform: [{ scaleX: -1 }] }]} />
            </Pressable>
            <Pressable onPress={() => step(1)} style={[styles.arrow, { right: 6, top: stageH * 0.68 }]} accessibilityLabel="Héros suivant">
              <Image source={ICON.fleche} resizeMode="contain" style={styles.arrowImg} />
            </Pressable>
          </>
        ) : null}

        {skill != null ? (
          <PopIn from={0.85} style={styles.bubble}>
            <Text style={styles.bubbleName}>{skills[skill][0]}</Text>
            <Text style={styles.bubbleDesc}>{skills[skill][1]}</Text>
          </PopIn>
        ) : null}
      </View>

      {/* Puissance entre lauriers, entourée du panthéon et du rôle */}
      <View style={styles.powerRow}>
        <View style={styles.tagCol}>
          <PantheonMedal id={hero.pantheon} size={30} />
          <Text style={styles.tagText}>{PANTHEONS[hero.pantheon].name}</Text>
        </View>
        <View style={styles.powerPlate}>
          <Laurel size={22} />
          <Text style={styles.power}>⚔ {fmt(heroPower(state, hero))}</Text>
          <Laurel size={22} flip />
        </View>
        <View style={styles.tagCol}>
          <View style={[styles.roleGem, { borderColor: frame.border }]}><RankStars rank={rank} size={11} /></View>
          <Text style={styles.tagText}>{hero.role}</Text>
        </View>
      </View>

      {/* Stèle : niveau et actions */}
      <View style={[styles.stele, { paddingBottom: insets.bottom + 10 }]}>
        <Meander height={8} color="#bfb3a0" />
        {owned ? (
          <>
            <View style={styles.lvRow}>
              <Text style={styles.lvText}>Niv. {lv.lvl}<Text style={styles.lvCap}> / {lv.cap}</Text></Text>
              <View style={styles.lvBar}><View style={[styles.lvFill, { width: `${(lv.lvl / lv.cap) * 100}%` }]} /></View>
            </View>
            {isSynced(state, hero.id) ? <Text style={styles.synced}>Aligné sur le Cercle de Concorde</Text> : null}
            {lv.capped ? (
              <Text style={styles.missing}>
                Plafond du rang {R.name}.{check.next != null ? ` Ascension au rang ${RANKS[check.next].name} : niveau max ${LEVEL_CAP[check.next]}.` : ''}
              </Text>
            ) : (
              <View style={styles.costs}>
                <Cost icon={ICON.or} have={state.gold} need={lv.gold} onMissing={() => where('Or', SOURCES.gold)} />
                <Cost icon={<IchorIcon size={22} />} have={state.ichor} need={lv.ichor} onMissing={() => where('Ichor', SOURCES.ichor)} />
                {lv.shards ? <Cost icon={ICON.eclats} have={state.shards} need={lv.shards} onMissing={() => where("Éclats d'étoile", SOURCES.shards)} /> : null}
              </View>
            )}
            <View style={styles.btnRow}>
              <Coach id="hero-level" style={{ flex: 1 }}><Shard title="Niveau +1" onPress={() => doLevel(1)} disabled={!lv.ok} /></Coach>
              <Shard title="Max" color="#a8301a" onPress={() => doLevel(lv.cap - lv.lvl)} disabled={!lv.ok} style={{ flex: 0.6 }} />
              <Pulse active={check.ok} scale={1.05} duration={1200} style={{ flex: 1 }}>
                <Shard title="Ascension" color={check.ok ? '#3a8a3a' : C.blue} onPress={() => setPanel('ascension')} textStyle={{ marginLeft: 12 }} />
                <Image source={ICON.cristal} resizeMode="contain" pointerEvents="none" style={styles.crystal} />
                {check.ok ? <View style={styles.dot} /> : null}
              </Pulse>
            </View>
            <View style={styles.btnRow}>
              <GoldPlate
                title={state.favorite === hero.id ? 'Au Temple ✓' : 'Placer au Temple'}
                size="s"
                style={{ flex: 1 }}
                onPress={() => { setState({ ...state, favorite: hero.id }); showToast(`${hero.name} vous attend au Temple.`); onPlace(); }}
              />
            </View>
          </>
        ) : (
          <>
            <Text style={styles.locked}>{"Invoquez ce héros à l'Oracle pour le faire combattre."}</Text>
            <Text style={styles.quoteLine}>« {hero.line} »</Text>
          </>
        )}
      </View>

      <ConfirmDialog spec={info} onClose={() => setInfo(null)} />
      <Pressable onPress={() => { tap(); onClose(); }} style={[styles.back, { top: insets.top + 10 }]} accessibilityLabel="Fermer">
        <Text style={styles.backText}>‹</Text>
      </Pressable>

      {panel ? (
        <View style={StyleSheet.absoluteFill}>
          <Pressable style={[FILL, { backgroundColor: 'rgba(10,4,6,0.7)' }]} onPress={() => setPanel(null)} />
          <PopIn from={0.9} style={[styles.sheet, { marginTop: insets.top + 60, maxHeight: height - insets.top - 120 }]}>
            <View style={styles.sheetHead}>
              <Text style={styles.sheetTitle}>{panel === 'ascension' ? 'Ascension' : `Histoire · ${hero.name}`}</Text>
              <Pressable onPress={() => setPanel(null)} style={styles.sheetClose} accessibilityLabel="Fermer"><Text style={styles.sheetCloseText}>✕</Text></Pressable>
            </View>
            <Meander height={8} color="#bfb3a0" />
            <ScrollView contentContainerStyle={{ padding: 12, gap: 10 }}>
              {panel === 'ascension' ? <AscensionBody heroId={hero.id} onAscend={doAscend} onWhere={where} /> : (
                <>
                  <Text style={styles.storyQuote}>« {hero.line} »</Text>
                  <Text style={styles.storyText}>
                    Trois courtes scènes tirées du mythe de {hero.name}, débloquées en jouant avec ce héros. À écrire.
                  </Text>
                </>
              )}
            </ScrollView>
          </PopIn>
        </View>
      ) : null}

      {burst != null ? (
        <View pointerEvents="none" style={styles.burstWrap}>
          <Spin style={styles.burstRays} duration={5000}>
            <Image source={SUMMON.eclat} resizeMode="contain" style={{ width: '100%', height: '100%', tintColor: RANKS[burst].color }} />
          </Spin>
          <PopIn from={0.3}>
            <FadeIn>
              <Text style={[styles.burstText, { color: RANKS[burst].color }]}>{RANKS[burst].name}</Text>
              <Text style={styles.burstSub}>{hero.name} gagne en puissance !</Text>
            </FadeIn>
          </PopIn>
        </View>
      ) : null}
    </View>
  );
}

/** Contenu du panneau d'ascension : échelle des rangs, rang suivant, coûts, bouton. */
function AscensionBody({ heroId, onAscend, onWhere }: { heroId: string; onAscend: () => void; onWhere: OnWhere }) {
  const { state } = useGame();
  const hero = HERO_BY_ID[heroId];
  const rank = heroRank(state, heroId);
  const R = RANKS[rank];
  const check = ascendCheck(state, heroId);
  const next = check.next != null ? RANKS[check.next] : null;
  const base = BASE_RANK[hero.rarity];
  const ladder = Array.from({ length: MAX_RANK[hero.rarity] + 1 }, (_, k) => k);
  return (
    <>
      <View style={styles.ladder}>
        {ladder.map((k) => {
          const fr = rankFrame(k);
          const done = k <= rank;
          return (
            <View key={k} style={{ alignItems: 'center' }}>
              <LinearGradient
                colors={fr.outer as unknown as [string, string]}
                style={[styles.stepGem, { borderColor: fr.border, opacity: k < base ? 0.55 : done ? 1 : 0.35 }, k === rank && styles.stepOn]}
              >
                {RANKS[k].plus ? <Text style={styles.stepPlus}>+</Text> : null}
              </LinearGradient>
              {!rankUnlocked(state, k) && k > rank ? <Text style={styles.stepLock}>🔒</Text> : null}
            </View>
          );
        })}
      </View>
      <Text style={styles.hint}>{"Départ d'un héros"} ★{hero.rarity} : {RANKS[base].name} · rang max : {RANKS[MAX_RANK[hero.rarity]].name}</Text>
      {next ? (
        <>
          <View style={styles.ascRow}>
            <RankTag rank={rank} />
            <Text style={styles.arrowSmall}>➜</Text>
            <RankTag rank={check.next!} />
          </View>
          <Text style={styles.ascLine}>Puissance de base {fmt(R.power)} ➜ <Text style={{ color: '#2a7a2a' }}>{fmt(next.power)}</Text></Text>
          <Text style={styles.ascLine}>Niveau max {LEVEL_CAP[rank]} ➜ <Text style={{ color: '#2a7a2a' }}>{LEVEL_CAP[check.next!]}</Text></Text>
          <View style={styles.costs}>
            <Cost icon={ICON.eveil} label="Exemplaires" have={spareCopies(state, heroId)} need={check.copies} onMissing={() => onWhere('Exemplaires', "Invocations à l'Oracle (chaque double compte), Pass Odyssée, événements.")} />
            <Cost icon={ICON.or} label="Or" have={state.gold} need={check.gold} onMissing={() => onWhere('Or', SOURCES.gold)} />
            <Cost icon={ICON.eclats} label="Éclats" have={state.shards} need={check.shards} onMissing={() => onWhere("Éclats d'étoile", SOURCES.shards)} />
          </View>
          {check.locked ? (
            <View style={styles.lockBox}>
              <Text style={styles.lockTitle}>🔒 Rang {next.name} verrouillé</Text>
              <Text style={styles.lockText}>{`Débloqué en avançant dans l'histoire : ${check.locked}.`}</Text>
            </View>
          ) : (
            <Pulse active={check.ok} scale={1.04} duration={1200}>
              <GoldPlate title={`Élever au rang ${next.name}`} onPress={onAscend} disabled={!check.ok} size="m" />
            </Pulse>
          )}
          {!check.ok && check.missing ? <Text style={styles.missing}>{check.missing} Les exemplaires viennent des invocations en double.</Text> : null}
        </>
      ) : (
        <Text style={styles.maxed}>Rang Divin atteint : le sommet pour tous les héros.</Text>
      )}
      {!concordOpen(state) ? <Text style={styles.hint}>Cercle de Concorde (partage de niveau) : {unlockLabel(CONCORD_UNLOCK)}.</Text> : null}
    </>
  );
}

function RankTag({ rank }: { rank: number }) {
  const f = rankFrame(rank);
  return (
    <View style={[styles.rankTag, { backgroundColor: f.plate, borderColor: f.border }]}>
      <Text style={[styles.rankTagText, { color: f.name }]}>{RANKS[rank].name}</Text>
    </View>
  );
}

/** Coût : icône, possédé / requis (en rouge s'il en manque). */
type OnWhere = (name: string, from: string) => void;

/** Coût : en rouge s'il manque, et alors un appui dit où trouver la ressource. */
function Cost({ icon, label, have, need, onMissing }: {
  icon: ImageSourcePropType | ReactNode; label?: string; have: number; need: number; onMissing?: () => void;
}) {
  const ok = have >= need;
  return (
    <Pressable
      disabled={ok || !onMissing}
      onPress={() => { tap(); onMissing?.(); }}
      hitSlop={8}
      accessibilityLabel={ok ? undefined : 'Où en trouver'}
      style={styles.cost}
    >
      {isValidElement(icon) ? icon : <Image source={icon as ImageSourcePropType} resizeMode="contain" style={{ width: label ? 34 : 22, height: label ? 34 : 22 }} />}
      {label ? <Text style={styles.costLabel}>{label}</Text> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
        <Text style={[styles.costValue, { color: ok ? '#2a6a2a' : '#b02a1a' }]}>{fmt(have)} / {fmt(need)}</Text>
        {!ok && onMissing ? <Text style={styles.costHelp}>?</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
    costHelp: { fontFamily: F.uiBold, fontSize: 12, color: '#fff', backgroundColor: '#b02a1a', width: 16, height: 16, borderRadius: 8, textAlign: 'center', lineHeight: 16, overflow: 'hidden' },
  header: { alignItems: 'center', paddingHorizontal: 60 },
  rankName: { fontFamily: F.uiBold, fontSize: 15, letterSpacing: 1, ...textShadow },
  name: { fontFamily: F.titleBlack, fontSize: 32, color: C.goldLight, ...textShadow, textShadowRadius: 6 },
  epithet: { fontFamily: F.ui, fontSize: 15, color: C.ink, fontStyle: 'italic', marginTop: -2, ...textShadow },
  halo: { position: 'absolute' },
  rays: { position: 'absolute' },
  pedestal: { position: 'absolute' },
  crystal: { position: 'absolute', left: 2, top: -10, width: 26, height: 38 },
  skill: {
    position: 'absolute', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(42,12,21,0.9)',
    borderWidth: 3, borderColor: C.gold, shadowColor: '#000', shadowOpacity: 0.6, shadowRadius: 6, elevation: 6,
  },
  skillName: {
    position: 'absolute', bottom: -16, fontFamily: F.uiBold, fontSize: 12, color: C.ink, backgroundColor: 'rgba(26,6,9,0.85)',
    paddingHorizontal: 5, borderRadius: 4, overflow: 'hidden',
  },
  quote: { position: 'absolute', width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  quoteLabel: { position: 'absolute', bottom: -16, fontFamily: F.uiBold, fontSize: 12, color: C.ink, backgroundColor: 'rgba(26,6,9,0.85)', paddingHorizontal: 5, borderRadius: 4, overflow: 'hidden' },
  arrow: { position: 'absolute', width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  arrowImg: { width: 42, height: 36 },
  bubble: {
    position: 'absolute', left: 50, right: 50, bottom: 60, padding: 10, borderRadius: 8, backgroundColor: 'rgba(239,232,218,0.97)',
    borderWidth: 2, borderColor: C.terracotta,
  },
  bubbleName: { fontFamily: F.title, fontSize: 17, color: '#9a2a1a', textAlign: 'center' },
  bubbleDesc: { fontFamily: F.ui, fontSize: 14, color: '#3a2a1a', textAlign: 'center' },
  powerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 12, marginBottom: 6 },
  tagCol: { alignItems: 'center', width: 70 },
  tagText: { fontFamily: F.uiBold, fontSize: 12, color: C.inkDim, ...textShadow },
  powerPlate: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8,
    backgroundColor: 'rgba(42,12,21,0.92)', borderWidth: 2, borderColor: C.gold,
  },
  power: { fontFamily: F.uiBold, fontSize: 24, color: C.goldLight, ...textShadow },
  roleGem: { height: 30, justifyContent: 'center', paddingHorizontal: 4, borderRadius: 6, borderWidth: 1.5, backgroundColor: 'rgba(26,6,9,0.85)' },
  stele: { backgroundColor: '#efe8da', borderTopWidth: 3, borderTopColor: '#bfa36a', gap: 6 },
  lvRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, marginTop: 4 },
  lvText: { fontFamily: F.title, fontSize: 20, color: '#9a2a1a' },
  lvCap: { fontFamily: F.ui, fontSize: 15, color: '#7a6a5a' },
  lvBar: { flex: 1, height: 9, borderRadius: 5, backgroundColor: '#d8ccb4', overflow: 'hidden' },
  lvFill: { height: '100%', backgroundColor: C.gold },
  synced: { fontFamily: F.uiBold, fontSize: 12, color: '#2a6a8a', textAlign: 'center' },
  costs: { flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: 8 },
  cost: { alignItems: 'center', minWidth: 80, flexDirection: 'column' },
  costLabel: { fontFamily: F.ui, fontSize: 12, color: '#5a4a3a' },
  costValue: { fontFamily: F.uiBold, fontSize: 13 },
  btnRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 12 },
  dot: { position: 'absolute', top: -4, right: -2, width: 14, height: 14, borderRadius: 7, backgroundColor: '#e02a20', borderWidth: 2, borderColor: '#fff' },
  missing: { fontFamily: F.ui, fontSize: 12, color: '#8a3a2a', textAlign: 'center', paddingHorizontal: 10 },
  locked: { fontFamily: F.uiBold, fontSize: 15, color: '#6a3a1a', textAlign: 'center', marginTop: 10, paddingHorizontal: 16 },
  quoteLine: { fontFamily: F.ui, fontSize: 15, color: '#3a2a1a', textAlign: 'center', fontStyle: 'italic', paddingHorizontal: 16 },
  back: {
    position: 'absolute', left: 12, width: 44, height: 44, borderRadius: 6, backgroundColor: '#e9e2d4', borderWidth: 2, borderColor: '#8a7a6a',
    alignItems: 'center', justifyContent: 'center',
  },
  backText: { fontFamily: F.uiBold, fontSize: 32, color: '#5a4a3a', lineHeight: 34, marginTop: -4 },
  sheet: { marginHorizontal: 12, backgroundColor: '#efe8da', borderRadius: 6, borderWidth: 3, borderColor: '#bfa36a', overflow: 'hidden' },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 44 },
  sheetTitle: { fontFamily: F.title, fontSize: 22, color: '#9a2a1a', textAlign: 'center' },
  sheetClose: { position: 'absolute', right: 8, width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: '#e0d6c4' },
  sheetCloseText: { fontSize: 16, color: '#5a4a3a', fontWeight: '700' },
  storyQuote: { fontFamily: F.ui, fontSize: 18, color: '#3a2a1a', textAlign: 'center', fontStyle: 'italic' },
  storyText: { fontFamily: F.uiRegular, fontSize: 15, color: '#3a2a1a' },
  ladder: { flexDirection: 'row', justifyContent: 'center', gap: 5, marginTop: 4 },
  stepGem: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, transform: [{ rotate: '45deg' }], alignItems: 'center', justifyContent: 'center' },
  stepOn: { borderColor: '#3a2410', borderWidth: 3 },
  stepPlus: { fontFamily: F.uiBold, fontSize: 13, color: '#fff', transform: [{ rotate: '-45deg' }], textShadowColor: '#000', textShadowRadius: 3 },
  stepLock: { position: 'absolute', top: -6, right: -8, fontSize: 12 },
  hint: { fontFamily: F.ui, fontSize: 12, color: '#7a6a5a', textAlign: 'center' },
  ascRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  rankTag: { borderWidth: 2, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 3 },
  rankTagText: { fontFamily: F.title, fontSize: 15 },
  arrowSmall: { fontSize: 18, color: '#5a4a3a' },
  ascLine: { fontFamily: F.uiBold, fontSize: 15, color: '#3a2a1a', textAlign: 'center' },
  lockBox: { backgroundColor: '#e8dcc6', borderRadius: 6, borderWidth: 1.5, borderColor: '#a8925e', padding: 8 },
  lockTitle: { fontFamily: F.uiBold, fontSize: 15, color: '#6a3a1a', textAlign: 'center' },
  lockText: { fontFamily: F.ui, fontSize: 13, color: '#5a4a3a', textAlign: 'center' },
  maxed: { fontFamily: F.uiBold, fontSize: 15, color: '#2a6a2a', textAlign: 'center' },
  burstWrap: { ...FILL, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(10,4,6,0.6)' },
  burstRays: { position: 'absolute', width: 520, height: 520 },
  burstText: { fontFamily: F.titleBlack, fontSize: 44, textAlign: 'center', textShadowColor: '#000', textShadowRadius: 10, textShadowOffset: { width: 0, height: 2 } },
  burstSub: { fontFamily: F.uiBold, fontSize: 18, color: '#fff3e0', textAlign: 'center', textShadowColor: '#000', textShadowRadius: 6 },
});
