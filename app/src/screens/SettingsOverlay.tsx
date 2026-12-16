// Réglages : son, vibrations, animations, aide et nouvelle partie. Ouvert depuis l'avatar du Temple.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { resetState, useGame } from '../game/GameProvider';
import { eur, Settings } from '../game/logic';
import { ConfirmDialog, ConfirmSpec } from '../ui/Confirm';
import { tap } from '../ui/kit';
import { Page, Panel } from '../ui/Page';
import { C, F } from '../ui/theme';

/** Ligne avec interrupteur. */
function Toggle({ label, hint, value, onChange }: { label: string; hint?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable
      onPress={() => { onChange(!value); tap(); }}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      style={styles.row}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <View style={[styles.track, value && styles.trackOn]}>
        <View style={[styles.knob, value && styles.knobOn]} />
      </View>
    </Pressable>
  );
}

/** Ligne qui ouvre quelque chose. */
function Link({ label, hint, onPress, danger }: { label: string; hint?: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} accessibilityRole="button" style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.label, danger && { color: '#ff8a7a' }]}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

export function SettingsOverlay({ topInset, onClose, onRates }: { topInset: number; onClose: () => void; onRates: () => void }) {
  const { state, setState, showToast } = useGame();
  const [ask, setAsk] = useState<ConfirmSpec | null>(null);
  const set = (patch: Partial<Settings>) => setState({ ...state, settings: { ...state.settings, ...patch } });
  const st = state.settings;

  return (
    <Page title="RÉGLAGES" topInset={topInset} onClose={onClose}>
      <Panel title="Son">
        <Toggle label="Musique" value={st.music} onChange={(v) => set({ music: v })} />
        <Toggle label="Effets sonores" value={st.sfx} onChange={(v) => set({ sfx: v })} />
        <Text style={styles.note}>Sur iPhone, le bouton silencieux coupe aussi le son du jeu.</Text>
      </Panel>

      <Panel title="Confort">
        <Toggle label="Vibrations" value={st.haptics} onChange={(v) => set({ haptics: v })} />
        <Toggle
          label="Réduire les animations"
          hint="Arrête les pulsations, flottements et lueurs permanents."
          value={st.reduceMotion}
          onChange={(v) => set({ reduceMotion: v })}
        />
        <View style={styles.row}>
          <Text style={[styles.label, { flex: 1 }]}>Langue</Text>
          <Text style={styles.value}>Français</Text>
        </View>
      </Panel>

      <Panel title="Aide">
        <Link
          label="Revoir le tutoriel"
          hint="Les conseils d'Athéna reprennent depuis le début."
          onPress={() => { setState({ ...state, tutorialIntro: false, tutorialDone: false }); onClose(); }}
        />
        <Link label="Taux d'invocation et historique" onPress={onRates} />
      </Panel>

      <Panel title="Partie">
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Sauvegarde</Text>
            <Text style={styles.hint}>Sur cet appareil uniquement. Désinstaller le jeu efface la partie.</Text>
          </View>
        </View>
        <View style={styles.row}>
          <Text style={[styles.label, { flex: 1 }]}>Dépensé (simulé)</Text>
          <Text style={styles.value}>{eur(state.spent)}</Text>
        </View>
        <Link
          label="Nouvelle partie"
          hint="Efface toute la progression. Les réglages sont gardés."
          danger
          onPress={() => setAsk({
            title: 'Nouvelle partie ?',
            lines: ['Héros, progression, ressources et achats simulés seront effacés.', 'Cette action est définitive.'],
            ok: 'Tout effacer',
            onOk: () => { setState(resetState(state)); showToast('Nouvelle partie commencée.'); onClose(); },
          })}
        />
      </Panel>

      <Panel title="À propos">
        <Text style={styles.about}>Ostrakon · version de développement</Text>
        <Text style={styles.about}>Achats simulés : aucun paiement réel n’est effectué.</Text>
        <Text style={styles.about}>Musique et effets sonores synthétisés pour le jeu.</Text>
      </Panel>
      <ConfirmDialog spec={ask} onClose={() => setAsk(null)} />
    </Page>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingVertical: 4, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(255,255,255,0.12)' },
  label: { fontFamily: F.uiBold, fontSize: 17, color: C.ink },
  hint: { fontFamily: F.ui, fontSize: 13, color: C.inkDim },
  value: { fontFamily: F.ui, fontSize: 16, color: C.inkDim },
  note: { fontFamily: F.ui, fontSize: 13, color: C.inkDim },
  chevron: { fontFamily: F.uiBold, fontSize: 26, color: C.goldLight },
  track: { width: 52, height: 30, borderRadius: 15, backgroundColor: '#4a2a2a', borderWidth: 2, borderColor: '#6a4a3a', justifyContent: 'center', padding: 2 },
  trackOn: { backgroundColor: C.gold, borderColor: '#8a5a1a' },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#e9e2d4' },
  knobOn: { alignSelf: 'flex-end', backgroundColor: '#fff8e8' },
  about: { fontFamily: F.ui, fontSize: 14, color: C.inkDim },
});
