// Fiche d'un héros : illustration dans un cadre à méandres, stèle de marbre en dessous.
import { LinearGradient } from 'expo-linear-gradient';
import { isValidElement, useState } from 'react';
import { Image, ImageSourcePropType, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { BASE_RANK, HERO_BY_ID, CONCORD_UNLOCK, LEVEL_CAP, MAX_RANK, PANTHEONS, RANKS, Role } from '../game/data';
import { useGame } from '../game/GameProvider';
import { ascend, ascendCheck, concordOpen, fmt, heroLevel, heroPower, heroRank, isSynced, levelCheck, levelUp, rankUnlocked, spareCopies, unlockLabel } from '../game/logic';
import { FadeIn, PopIn, Pulse, Spin } from '../ui/anim';
import { ICON, SKILL, SUMMON } from '../ui/assets';
import { RankStars, rankFrame } from '../ui/HeroCard';
import { HeroArt } from '../ui/HeroArt';
import { IchorIcon, PantheonMedal } from '../ui/icons';
import { GoldPlate, MarbleChip, Meander, Shard, tap } from '../ui/kit';
import { C, F } from '../ui/theme';

const TABS = ['Compétences', 'Reliques', 'Histoire'] as const;

const SKILLS: Record<string, [string, string][]> = {
  Attaquant: [['Frappe', 'Gros dégâts sur une cible.'], ['Assaut', 'Frappe deux fois la même cible.'], ['Ultime', 'Coup décisif, plus fort sur une cible affaiblie.']],
  Fléau: [['Frappe', 'Dégâts sur une cible.'], ['Onde', 'Touche tous les ennemis.'], ['Ultime', 'Dégâts de zone et effet dans la durée.']],
  Gardien: [['Frappe', 'Dégâts légers et provocation.'], ['Rempart', "Protège l'allié le plus faible."], ['Ultime', "Bouclier sur toute l'équipe."]],
  Soigneur: [['Frappe', 'Dégâts légers.'], ['Soin', "Rend des PV à l'allié le plus blessé."], ['Ultime', "Soigne toute l'équipe et retire les malus."]],
  Oracle: [['Frappe', 'Dégâts légers.'], ['Présage', "Renforce l'attaque d'un allié."], ['Ultime', "Donne un tour d'avance à l'équipe."]],
};

const ROLE_KEY: Record<Role, string> = { Attaquant: 'att', 'Fléau': 'fle', Gardien: 'gar', Soigneur: 'soi', Oracle: 'ora' };

/** Icône de la i-ème compétence du rôle (illustrations générées, 3 par rôle). */
function SkillIcon({ role, i }: { role: Role; i: number }) {
  return <Image source={SKILL[ROLE_KEY[role]][i]} resizeMode="contain" style={{ width: 64, height: 64 }} />;
}

export function HeroSheet({ id, onClose, onPlace }: { id: string; onClose: () => void; onPlace: () => void }) {
  const { state, setState, showToast } = useGame();
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Compétences');
  const hero = HERO_BY_ID[id];
  const p = PANTHEONS[hero.pantheon];
  const skills = SKILLS[hero.role];
  const rank = heroRank(state, hero.id);
  const R = RANKS[rank];
  const check = ascendCheck(state, hero.id);
  const next = check.next != null ? RANKS[check.next] : null;
  const owned = !!state.owned[hero.id];
  const lv = levelCheck(state, hero.id);
  const synced = isSynced(state, hero.id);
  const doLevel = (n: number) => {
    const r = levelUp(state, hero.id, n);
    if (r.gained) setState(r.state);
    showToast(r.message);
  };
  // Animation d'ascension : affichée quelques instants après un passage de rang.
  const [burst, setBurst] = useState<number | null>(null);

  const doAscend = () => {
    const r = ascend(state, hero.id);
    if (!r.ok) return showToast(r.message);
    setState(r.state);
    setBurst(heroRank(r.state, hero.id));
    setTimeout(() => setBurst(null), 2200);
  };

  // Échelle complète, identique pour tous ; les rangs sous le point de départ natif sont déjà acquis.
  const ladder = Array.from({ length: MAX_RANK[hero.rarity] + 1 }, (_, k) => k);
  const base = BASE_RANK[hero.rarity];

  return (
    <View style={StyleSheet.absoluteFill}>
      <ScrollView style={{ flex: 1, backgroundColor: '#3a1018' }} contentContainerStyle={{ paddingBottom: 30 }}>
        <View style={{ height: width * 0.95 }}>
          <LinearGradient colors={['#8a2a1a', '#c0663a', '#6a1a10']} style={StyleSheet.absoluteFill} />
          <View style={styles.frame}>
            <HeroArt hero={hero} width="100%" height="100%" fit="full" />
          </View>
          <Meander height={14} color="#c0663a" bg="#3a1018" style={styles.frameTop} />
        </View>
        <View style={styles.stele}>
          <View style={[styles.starsCap, { borderColor: rankFrame(rank).border }]}>
            <RankStars rank={rank} size={30} />
          </View>
          <Meander height={10} color="#bfb3a0" />
          <Text style={styles.name}>{hero.name}</Text>
          <Text style={styles.ep}>{hero.epithet}</Text>
          <View style={styles.chips}>
            <MarbleChip label={p.name} style={styles.chip} />
            <MarbleChip label={hero.role} style={styles.chip} />
            <MarbleChip label={R.name} style={styles.chip} />
            {owned ? <MarbleChip label={`Niveau ${heroLevel(state, hero.id)}`} style={styles.chip} /> : null}
            <MarbleChip label={`Puissance ${fmt(heroPower(state, hero))}`} style={styles.chip} />
          </View>
          <View style={styles.quoteBox}><Text style={styles.quote}>« {hero.line} »</Text></View>

          {/* Niveau : plafonné par le rang ; percée (éclats) tous les 10 niveaux. */}
          {owned ? (
            <View style={styles.asc}>
              <Text style={styles.ascTitle}>Niveau {lv.lvl} <Text style={styles.capText}>/ {lv.cap}</Text></Text>
              <View style={styles.lvBar}><View style={[styles.lvFill, { width: `${(lv.lvl / lv.cap) * 100}%` }]} /></View>
              {synced ? <Text style={styles.synced}>Aligné sur le Cercle de Concorde (vos 5 meilleurs héros)</Text> : null}
              {lv.capped ? (
                <Text style={styles.missing}>
                  Plafond du rang {R.name}.{check.next != null ? ` Au rang ${RANKS[check.next].name}, le plafond passe à ${LEVEL_CAP[check.next]}.` : ''}
                </Text>
              ) : (
                <>
                  <View style={styles.costs}>
                    <Cost icon={ICON.or} label="Or" have={state.gold} need={lv.gold} />
                    <Cost icon={<IchorIcon size={34} />} label="Ichor" have={state.ichor} need={lv.ichor} />
                    {lv.shards ? <Cost icon={ICON.eclats} label="Percée" have={state.shards} need={lv.shards} /> : null}
                  </View>
                  <View style={styles.lvButtons}>
                    <Shard title="Niveau +1" onPress={() => doLevel(1)} disabled={!lv.ok} style={{ flex: 1 }} />
                    <Shard title="+10" color="#a8301a" onPress={() => doLevel(10)} disabled={!lv.ok} style={{ flex: 0.6 }} />
                  </View>
                  {!lv.ok ? <Text style={styles.missing}>{lv.missing} L'ichor vient du butin, des combats et de l'entraînement.</Text> : null}
                </>
              )}
              {!concordOpen(state) ? <Text style={styles.hint}>Cercle de Concorde (partage de niveau) : {unlockLabel(CONCORD_UNLOCK)}.</Text> : null}
            </View>
          ) : null}

          {/* Ascension : échelle des rangs, coût du suivant, bouton. */}
          {owned ? (
            <View style={styles.asc}>
              <Text style={styles.ascTitle}>Ascension</Text>
              <View style={styles.ladder}>
                {ladder.map((k) => {
                  const fr = rankFrame(k);
                  const done = k <= rank;
                  const native = k < base;
                  return (
                    <View key={k} style={styles.step}>
                      <LinearGradient
                        colors={fr.outer as unknown as [string, string]}
                        style={[styles.stepGem, { borderColor: fr.border, opacity: native ? 0.55 : done ? 1 : 0.35 }, k === rank && styles.stepOn]}
                      >
                        {RANKS[k].plus ? <Text style={styles.stepPlus}>+</Text> : null}
                      </LinearGradient>
                      {!rankUnlocked(state, k) && k > rank ? <Text style={styles.stepLock}>🔒</Text> : null}
                    </View>
                  );
                })}
              </View>
              <Text style={styles.hint}>Départ d'un héros ★{hero.rarity} : {RANKS[base].name} · rang max pour tous : {RANKS[MAX_RANK[hero.rarity]].name}</Text>
              {next ? (
                <>
                  <View style={styles.ascRow}>
                    <View style={[styles.rankTag, { backgroundColor: rankFrame(rank).plate, borderColor: rankFrame(rank).border }]}>
                      <Text style={[styles.rankTagText, { color: rankFrame(rank).name }]}>{R.name}</Text>
                    </View>
                    <Text style={styles.arrow}>➜</Text>
                    <View style={[styles.rankTag, { backgroundColor: rankFrame(check.next!).plate, borderColor: rankFrame(check.next!).border }]}>
                      <Text style={[styles.rankTagText, { color: rankFrame(check.next!).name }]}>{next.name}</Text>
                    </View>
                  </View>
                  <Text style={styles.ascPower}>
                    Puissance de base {fmt(R.power)} ➜ <Text style={{ color: '#2a7a2a' }}>{fmt(next.power)}</Text>
                  </Text>
                  <Text style={[styles.ascPower, { marginTop: -6 }]}>
                    Niveau max {LEVEL_CAP[rank]} ➜ <Text style={{ color: '#2a7a2a' }}>{LEVEL_CAP[check.next!]}</Text>
                  </Text>
                  <View style={styles.costs}>
                    <Cost icon={ICON.eveil} label="Exemplaires" have={spareCopies(state, hero.id)} need={check.copies} />
                    <Cost icon={ICON.or} label="Or" have={state.gold} need={check.gold} />
                    <Cost icon={ICON.eclats} label="Éclats" have={state.shards} need={check.shards} />
                  </View>
                  {check.locked ? (
                    <View style={styles.lockBox}>
                      <Text style={styles.lockTitle}>🔒 Rang {next.name} verrouillé</Text>
                      <Text style={styles.lockText}>Débloqué en avançant dans l'histoire : {check.locked}.</Text>
                    </View>
                  ) : (
                    <Pulse active={check.ok} scale={1.04} duration={1200}>
                      <GoldPlate title={`Élever au rang ${next.name}`} onPress={doAscend} disabled={!check.ok} size="m" style={{ marginHorizontal: 16 }} />
                    </Pulse>
                  )}
                  {!check.ok && check.missing ? <Text style={styles.missing}>{check.missing} Les exemplaires viennent des invocations en double ; chaque rang en demande un de plus.</Text> : null}
                </>
              ) : (
                <Text style={styles.maxed}>Rang Divin atteint : le sommet pour tous les héros.</Text>
              )}
            </View>
          ) : null}
          <View style={styles.tabs}>
            {TABS.map((t) => (
              <Pressable key={t} onPress={() => { tap(); setTab(t); }} style={[styles.tab, tab === t && styles.tabOn]}>
                <Text style={[styles.tabText, tab === t && { color: '#3a2410' }]}>{t}</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.tabBody}>
            {tab === 'Compétences' ? (
              <View style={styles.skills}>
                {skills.map(([name, desc], i) => (
                  <View key={name} style={styles.skill}>
                    <SkillIcon role={hero.role} i={i} />
                    <Text style={styles.skillName}>{name}</Text>
                    <Text style={styles.skillDesc}>{desc}</Text>
                  </View>
                ))}
              </View>
            ) : tab === 'Reliques' ? (
              <Text style={styles.body}>Deux emplacements de reliques (armes et talismans mythiques). Elles se gagnent en jouant, jamais contre de l'argent réel.</Text>
            ) : (
              <Text style={styles.body}>Trois courtes scènes tirées du mythe de {hero.name}, débloquées en jouant avec ce héros. À écrire.</Text>
            )}
          </View>
          <GoldPlate
            title={state.favorite === hero.id ? 'Au Temple' : 'Placer au Temple'}
            onPress={() => { setState({ ...state, favorite: hero.id }); showToast(`${hero.name} vous attend au Temple.`); onPlace(); }}
            style={{ marginHorizontal: 30, marginTop: 8 }}
          />
        </View>
      </ScrollView>
      <Pressable onPress={() => { tap(); onClose(); }} style={styles.close} accessibilityLabel="Fermer">
        <Text style={styles.closeText}>✕</Text>
      </Pressable>
      <View style={styles.medal}><PantheonMedal id={hero.pantheon} size={44} /></View>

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

/** Une ligne de coût : icône, possédé / requis (en rouge s'il en manque). */
function Cost({ icon, label, have, need }: { icon: ImageSourcePropType | React.ReactElement; label: string; have: number; need: number }) {
  const ok = have >= need;
  return (
    <View style={styles.cost}>
      {isValidElement(icon) ? icon : <Image source={icon as ImageSourcePropType} resizeMode="contain" style={{ width: 34, height: 34 }} />}
      <Text style={styles.costLabel}>{label}</Text>
      <Text style={[styles.costValue, { color: ok ? '#2a6a2a' : '#b02a1a' }]}>{fmt(have)} / {fmt(need)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { position: 'absolute', top: 30, left: 18, right: 18, bottom: 0, borderWidth: 3, borderColor: '#7a2a14', overflow: 'hidden' },
  frameTop: { position: 'absolute', top: 0, left: 0, right: 0 },
  stele: { backgroundColor: '#efe8da', marginHorizontal: 10, marginTop: -14, borderRadius: 4, borderWidth: 3, borderColor: '#bfa36a', paddingBottom: 18 },
  starsCap: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', marginTop: -22, backgroundColor: '#3a1018', paddingHorizontal: 16, paddingVertical: 4, borderRadius: 6, borderWidth: 2, borderColor: '#bfb3a0' },
  asc: { marginHorizontal: 12, marginTop: 12, padding: 10, borderRadius: 8, backgroundColor: '#f6f1e6', borderWidth: 1.5, borderColor: '#bfa36a', gap: 8 },
  ascTitle: { fontFamily: F.title, fontSize: 20, color: '#9a2a1a', textAlign: 'center' },
  ladder: { flexDirection: 'row', justifyContent: 'center', gap: 5 },
  step: { alignItems: 'center' },
  stepGem: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, transform: [{ rotate: '45deg' }], alignItems: 'center', justifyContent: 'center' },
  stepOn: { borderColor: '#3a2410', borderWidth: 3 },
  stepPlus: { fontFamily: F.uiBold, fontSize: 13, color: '#fff', transform: [{ rotate: '-45deg' }], textShadowColor: '#000', textShadowRadius: 3 },
  ascRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  rankTag: { borderWidth: 2, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 3 },
  rankTagText: { fontFamily: F.title, fontSize: 15 },
  arrow: { fontSize: 18, color: '#5a4a3a' },
  ascPower: { fontFamily: F.uiBold, fontSize: 15, color: '#3a2a1a', textAlign: 'center' },
  costs: { flexDirection: 'row', justifyContent: 'space-around' },
  cost: { alignItems: 'center', width: 96 },
  costLabel: { fontFamily: F.ui, fontSize: 12, color: '#5a4a3a' },
  costValue: { fontFamily: F.uiBold, fontSize: 14 },
  missing: { fontFamily: F.ui, fontSize: 12, color: '#8a3a2a', textAlign: 'center' },
  capText: { fontFamily: F.ui, fontSize: 16, color: '#7a6a5a' },
  lvBar: { height: 8, borderRadius: 4, backgroundColor: '#d8ccb4', overflow: 'hidden', marginHorizontal: 10 },
  lvFill: { height: '100%', backgroundColor: C.gold },
  lvButtons: { flexDirection: 'row', gap: 8, marginHorizontal: 8 },
  synced: { fontFamily: F.uiBold, fontSize: 12, color: '#2a6a8a', textAlign: 'center' },
  hint: { fontFamily: F.ui, fontSize: 12, color: '#7a6a5a', textAlign: 'center' },
  stepLock: { position: 'absolute', top: -6, right: -8, fontSize: 11 },
  lockBox: { backgroundColor: '#e8dcc6', borderRadius: 6, borderWidth: 1.5, borderColor: '#a8925e', padding: 8, marginHorizontal: 8 },
  lockTitle: { fontFamily: F.uiBold, fontSize: 15, color: '#6a3a1a', textAlign: 'center' },
  lockText: { fontFamily: F.ui, fontSize: 13, color: '#5a4a3a', textAlign: 'center' },
  maxed: { fontFamily: F.uiBold, fontSize: 15, color: '#2a6a2a', textAlign: 'center' },
  burstWrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(10,4,6,0.6)' },
  burstRays: { position: 'absolute', width: 520, height: 520 },
  burstText: { fontFamily: F.titleBlack, fontSize: 44, textAlign: 'center', textShadowColor: '#000', textShadowRadius: 10, textShadowOffset: { width: 0, height: 2 } },
  burstSub: { fontFamily: F.uiBold, fontSize: 18, color: '#fff3e0', textAlign: 'center', textShadowColor: '#000', textShadowRadius: 6 },
  name: { fontFamily: F.title, fontSize: 40, color: '#9a2a1a', textAlign: 'center', marginTop: 8 },
  ep: { fontFamily: F.ui, fontSize: 20, color: '#3a2a1a', textAlign: 'center', fontStyle: 'italic', marginTop: -4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginTop: 12, paddingHorizontal: 8 },
  chip: { minWidth: 76 },
  quoteBox: { marginHorizontal: 18, marginTop: 12, borderWidth: 1.5, borderColor: '#bfb3a0', borderRadius: 6, padding: 8, backgroundColor: '#f6f1e6' },
  quote: { fontFamily: F.ui, fontSize: 17, color: '#3a2a1a', textAlign: 'center', fontStyle: 'italic' },
  tabs: { flexDirection: 'row', gap: 4, marginTop: 14, paddingHorizontal: 12 },
  tab: { flex: 1, backgroundColor: '#a8402a', paddingVertical: 8, borderTopLeftRadius: 6, borderTopRightRadius: 6, alignItems: 'center' },
  tabOn: { backgroundColor: C.gold },
  tabText: { fontFamily: F.uiBold, fontSize: 16, color: '#f6e0d0' },
  tabBody: { marginHorizontal: 12, borderTopWidth: 2, borderTopColor: '#bfa36a', paddingVertical: 14, minHeight: 130 },
  skills: { flexDirection: 'row', justifyContent: 'space-around' },
  skill: { alignItems: 'center', width: 100 },
  skillName: { fontFamily: F.uiBold, fontSize: 15, color: '#3a2a1a', marginTop: 4 },
  skillDesc: { fontFamily: F.uiRegular, fontSize: 13, color: '#5a4a3a', textAlign: 'center' },
  body: { fontFamily: F.uiRegular, fontSize: 16, color: '#3a2a1a', paddingHorizontal: 6 },
  close: { position: 'absolute', top: 54, right: 14, width: 46, height: 46, borderRadius: 23, backgroundColor: '#e9e2d4', borderWidth: 2, borderColor: '#8a7a6a', alignItems: 'center', justifyContent: 'center' },
  closeText: { fontSize: 22, color: '#5a4a3a', fontWeight: '700' },
  medal: { position: 'absolute', top: 54, left: 14 },
});
