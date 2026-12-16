// Fenêtre de confirmation (achats, ambroisie manquante). Rien ne se paie sans un second appui.
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { GoldPlate, Meander, Shard } from './kit';
import { C, F } from './theme';

export type ConfirmSpec = {
  title: string;
  lines: string[];
  ok: string;
  /** Sans action : simple information, un seul bouton. */
  onOk?: () => void;
  cancel?: string;
};

export function ConfirmDialog({ spec, onClose }: { spec: ConfirmSpec | null; onClose: () => void }) {
  return (
    <Modal transparent visible={!!spec} animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.back} onPress={onClose} accessibilityLabel="Annuler">
        {spec ? (
          <Pressable style={styles.card} onPress={() => {}}>
            <Text style={styles.title}>{spec.title}</Text>
            <Meander height={8} color="#c0663a" />
            {spec.lines.map((l, i) => <Text key={i} style={styles.line}>{l}</Text>)}
            <View style={styles.buttons}>
              {spec.onOk ? <Shard title={spec.cancel ?? 'Annuler'} color="#6a5a4a" onPress={onClose} style={styles.btn} /> : null}
              <GoldPlate title={spec.ok} size="m" onPress={() => { onClose(); spec.onOk?.(); }} style={styles.btn} />
            </View>
          </Pressable>
        ) : null}
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  back: { flex: 1, backgroundColor: 'rgba(10,2,4,0.72)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 380, backgroundColor: '#2a0c10', borderRadius: 8, borderWidth: 2, borderColor: C.gold, padding: 16, gap: 8 },
  title: { fontFamily: F.title, fontSize: 24, color: C.goldLight, textAlign: 'center' },
  line: { fontFamily: F.ui, fontSize: 16, color: C.ink, textAlign: 'center' },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 8, alignItems: 'center' },
  btn: { flex: 1, minHeight: 48 },
});
