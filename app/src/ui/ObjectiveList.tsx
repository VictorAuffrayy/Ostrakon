// Liste des 3 objectifs d'étoiles d'un niveau. Étoile dorée : déjà obtenue.
// Avec `heroes`, les objectifs d'équipe se vérifient en direct (✓ vert / ✗ rouge).
import { StyleSheet, Text, View } from 'react-native';

import { Hero } from '../game/data';
import { objectivesOf } from '../game/objectives';
import { C, F } from './theme';

export function ObjectiveList({ level, mask, heroes, compact }: { level: number; mask: number; heroes?: Hero[]; compact?: boolean }) {
  return (
    <View style={{ gap: compact ? 2 : 4 }}>
      {objectivesOf(level).map((o, i) => {
        const got = !!(mask & (1 << i));
        const live = heroes && o.kind === 'team' ? o.check(heroes) : null;
        return (
          <View key={i} style={styles.row}>
            <Text style={[styles.star, { color: got ? C.gold : 'rgba(255,255,255,0.35)' }]}>{got ? '★' : '☆'}</Text>
            <Text style={[styles.label, compact && { fontSize: 13 }, got && { color: C.goldLight }]} numberOfLines={1}>{o.label}</Text>
            {live != null ? (
              <Text style={[styles.live, { color: live ? '#8ad87a' : '#ff8a6a' }]}>{live ? '✓' : '✗'}</Text>
            ) : o.kind === 'fight' && heroes ? (
              <Text style={styles.hint}>en combat</Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  star: { fontSize: 16, width: 16, textAlign: 'center' },
  label: { flex: 1, fontFamily: F.uiBold, fontSize: 14, color: C.ink },
  live: { fontFamily: F.uiBold, fontSize: 16 },
  hint: { fontFamily: F.ui, fontSize: 11, color: '#c9b8a8' },
});
