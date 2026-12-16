// Tutoriel : Athéna guide les premiers pas. Une bulle de conseil, et un anneau doré
// autour du bouton à toucher. Rien n'est bloqué : le joueur peut toujours faire autre chose.
import { createContext, ReactNode, useContext } from 'react';
import { Image, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { Float, PopIn, Pulse } from './anim';
import { HERO_IMAGES } from './heroImages';
import { GoldPlate, Meander, tap } from './kit';
import { C, F } from './theme';

/** Identifiant du bouton que le tutoriel met en avant (null : aucun). */
export const CoachTarget = createContext<string | null>(null);
export const useCoachTarget = () => useContext(CoachTarget);

/** Enveloppe un bouton : anneau doré et flèche quand le tutoriel le désigne. */
export function Coach({ id, children, style, arrow = 'above' }: {
  id: string; children: ReactNode; style?: StyleProp<ViewStyle>; arrow?: 'above' | 'below';
}) {
  const on = useContext(CoachTarget) === id;
  return (
    <View style={style}>
      {children}
      {on ? (
        <>
          <Pulse pointerEvents="none" style={styles.ring} scale={1.06} duration={1100} />
          <Float pointerEvents="none" amp={6} duration={900} style={[styles.arrow, arrow === 'above' ? { top: -30 } : { bottom: -30, transform: [{ rotate: '180deg' }] }]}>
            <Text style={styles.arrowText}>▼</Text>
          </Float>
        </>
      ) : null}
    </View>
  );
}

const Athena = ({ size }: { size: number }) => (
  <View style={[styles.face, { width: size, height: size, borderRadius: size / 2 }]}>
    {/* Cadré sur le visage (vers 42 % de la largeur et 17 % de la hauteur de l'illustration). */}
    <Image source={HERO_IMAGES.athena} resizeMode="stretch" style={{ position: 'absolute', width: size * 2.2, height: size * 2.2 * (900 / 637), left: -size * 0.42, top: -size * 0.03 }} />
  </View>
);

/** Bulle de conseil d'Athéna, en haut ou en bas de l'écran. */
export function CoachBubble({ text, place, inset, action, onSkip }: {
  text: string; place: 'top' | 'bottom'; inset: number;
  action?: { label: string; onPress: () => void }; onSkip: () => void;
}) {
  return (
    <View pointerEvents="box-none" style={[styles.bubbleWrap, place === 'top' ? { top: inset } : { bottom: inset }]}>
      <PopIn key={text} from={0.9} style={styles.bubble}>
        <Athena size={52} />
        <View style={{ flex: 1, gap: 6 }}>
          <Text style={styles.who}>Athéna</Text>
          <Text style={styles.text}>{text}</Text>
          <View style={styles.bubbleRow}>
            <Pressable onPress={() => { tap(); onSkip(); }} hitSlop={10} accessibilityRole="button">
              <Text style={styles.skip}>Passer le tutoriel</Text>
            </Pressable>
            {action ? <GoldPlate size="s" title={action.label} onPress={action.onPress} style={{ minWidth: 120 }} /> : null}
          </View>
        </View>
      </PopIn>
    </View>
  );
}

/** Accueil du tout premier lancement. */
export function CoachIntro({ onStart, onSkip }: { onStart: () => void; onSkip: () => void }) {
  return (
    <View style={styles.introBack}>
      <PopIn style={styles.intro}>
        <Athena size={110} />
        <Text style={styles.introTitle}>Bienvenue, Oracle</Text>
        <Meander height={8} color="#c0663a" />
        <Text style={styles.introText}>
          Le Voile entre les mondes se déchire et les monstres de tous les mythes s’y engouffrent.
          Les dieux vous confient leurs héros : menez-les au combat, invoquez-en d’autres et rendez-les plus forts.
        </Text>
        <Text style={styles.introText}>Je vous guide pour les premiers pas.</Text>
        <GoldPlate title="En avant !" onPress={onStart} style={{ alignSelf: 'stretch' }} />
        <Pressable onPress={() => { tap(); onSkip(); }} hitSlop={10} accessibilityRole="button">
          <Text style={styles.skip}>Je connais déjà : passer le tutoriel</Text>
        </Pressable>
      </PopIn>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { position: 'absolute', left: -6, right: -6, top: -6, bottom: -6, borderRadius: 12, borderWidth: 3, borderColor: '#ffe08a', shadowColor: '#ffd040', shadowOpacity: 0.9, shadowRadius: 10 },
  arrow: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  arrowText: { fontSize: 26, color: '#ffe08a', textShadowColor: '#000', textShadowRadius: 4, textShadowOffset: { width: 0, height: 1 } },
  face: { overflow: 'hidden', borderWidth: 2, borderColor: C.gold, backgroundColor: '#3a2a4a' },
  bubbleWrap: { position: 'absolute', left: 10, right: 10 },
  bubble: { flexDirection: 'row', gap: 10, backgroundColor: 'rgba(30,10,16,0.96)', borderWidth: 2, borderColor: C.gold, borderRadius: 10, padding: 10 },
  who: { fontFamily: F.title, fontSize: 16, color: C.goldLight },
  text: { fontFamily: F.ui, fontSize: 16, color: C.ink },
  bubbleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  skip: { fontFamily: F.ui, fontSize: 14, color: C.inkDim, textDecorationLine: 'underline', textAlign: 'center' },
  introBack: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(10,2,4,0.8)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  intro: { width: '100%', maxWidth: 380, alignItems: 'center', gap: 12, backgroundColor: '#2a0c10', borderWidth: 2, borderColor: C.gold, borderRadius: 10, padding: 20 },
  introTitle: { fontFamily: F.title, fontSize: 28, color: C.goldLight, textAlign: 'center' },
  introText: { fontFamily: F.ui, fontSize: 16, color: C.ink, textAlign: 'center' },
});
