// Fiche d'un héros : illustration dans un cadre à méandres, stèle de marbre en dessous.
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { HERO_BY_ID, PANTHEONS, RARITY_COLOR, Role } from '../game/data';
import { useGame } from '../game/GameProvider';
import { awakening, fmt, heroPower } from '../game/logic';
import { SKILL } from '../ui/assets';
import { HeroArt } from '../ui/HeroArt';
import { PantheonMedal } from '../ui/icons';
import { GoldPlate, MarbleChip, Meander, Stars, tap } from '../ui/kit';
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
          <View style={styles.starsCap}><Stars n={hero.rarity} size={26} /></View>
          <Meander height={10} color="#bfb3a0" />
          <Text style={styles.name}>{hero.name}</Text>
          <Text style={styles.ep}>{hero.epithet}</Text>
          <View style={styles.chips}>
            <MarbleChip label={p.name} style={styles.chip} />
            <MarbleChip label={hero.role} style={styles.chip} />
            <MarbleChip label={`Éveil E${awakening(state, hero.id)}`} style={styles.chip} />
            <MarbleChip label={`Puissance ${fmt(heroPower(state, hero))}`} style={styles.chip} />
          </View>
          <View style={styles.quoteBox}><Text style={styles.quote}>« {hero.line} »</Text></View>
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
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { position: 'absolute', top: 30, left: 18, right: 18, bottom: 0, borderWidth: 3, borderColor: '#7a2a14', overflow: 'hidden' },
  frameTop: { position: 'absolute', top: 0, left: 0, right: 0 },
  stele: { backgroundColor: '#efe8da', marginHorizontal: 10, marginTop: -14, borderRadius: 4, borderWidth: 3, borderColor: '#bfa36a', paddingBottom: 18 },
  starsCap: { alignSelf: 'center', marginTop: -20, backgroundColor: '#efe8da', paddingHorizontal: 18, paddingVertical: 2, borderRadius: 6, borderWidth: 2, borderColor: '#bfb3a0' },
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
