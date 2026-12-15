// Gabarit des pages secondaires (Phratrie, Événements, Inventaire) : en-tête, frise, contenu défilant.
import { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { Meander, ScreenTitle, StoneSquare } from './kit';
import { C, F } from './theme';

export function Page({ title, subtitle, topInset, onClose, right, children, bottomPad = 40 }: {
  title: string; subtitle?: string; topInset: number; onClose: () => void; right?: ReactNode; children: ReactNode; bottomPad?: number;
}) {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: C.wine }]}>
      <View style={{ paddingTop: topInset + 4 }}>
        <Meander height={12} color="#c0663a" />
        <View style={styles.header}>
          <StoneSquare onPress={onClose} />
          <View style={{ flex: 1 }}><ScreenTitle title={title} subtitle={subtitle} size={24} /></View>
          <View style={{ minWidth: 46, alignItems: 'flex-end' }}>{right}</View>
        </View>
        <Meander height={12} color="#c0663a" />
      </View>
      <ScrollView contentContainerStyle={{ padding: 12, paddingBottom: bottomPad, gap: 12 }}>{children}</ScrollView>
    </View>
  );
}

/** Panneau de pierre sombre avec un titre. */
export function Panel({ title, children, style, accent = '#8f4424' }: { title?: string; children: ReactNode; style?: ViewStyle; accent?: string }) {
  return (
    <View style={[styles.panel, { borderColor: accent }, style]}>
      {title ? <Text style={styles.panelTitle}>{title}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6 },
  panel: { backgroundColor: 'rgba(58,16,24,0.92)', borderRadius: 10, borderWidth: 2, padding: 10, gap: 8 },
  panelTitle: { fontFamily: F.title, fontSize: 19, color: C.goldLight },
});
