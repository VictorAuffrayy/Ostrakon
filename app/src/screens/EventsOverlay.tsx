// Événements : Panathénées (7 jours de connexion), Épreuves d'Héraclès (étapes d'histoire), Faveur de l'Oracle (invocations).
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { useGame } from '../game/GameProvider';
import { claimLogin, claimMilestone, daysLeft, FAVORS, LABORS, LOGIN_REWARDS, loginReady, Milestone } from '../game/social';
import { Glow, Pulse } from '../ui/anim';
import { Shard } from '../ui/kit';
import { Page, Panel } from '../ui/Page';
import { RewardIcon, rewardLabel } from '../ui/RewardIcon';
import { C, F } from '../ui/theme';
import { play } from '../ui/sound';

function Banner({ title, sub, colors, days }: { title: string; sub: string; colors: [string, string]; days: number }) {
  return (
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.banner}>
      <View style={{ flex: 1 }}>
        <Text style={styles.bannerTitle}>{title}</Text>
        <Text style={styles.bannerSub}>{sub}</Text>
      </View>
      <View style={styles.timer}><Text style={styles.timerText}>{days} j</Text></View>
    </LinearGradient>
  );
}

/** Liste de paliers : progression, récompense, bouton Récupérer. */
function Milestones({ list, have, unit, onClaim, claims }: {
  list: Milestone[]; have: number; unit: string; onClaim: (m: Milestone) => void; claims: Record<string, boolean>;
}) {
  return (
    <View style={{ gap: 6 }}>
      {list.map((m) => {
        const got = !!claims[m.id];
        const ready = !got && have >= m.need;
        return (
          <View key={m.id} style={[styles.ms, got && { opacity: 0.55 }]}>
            <RewardIcon r={m.reward} size={38} />
            <View style={{ flex: 1 }}>
              <Text style={styles.msTitle}>{m.need} {unit}</Text>
              <View style={styles.bar}><View style={[styles.barFill, { width: `${Math.min(1, have / m.need) * 100}%` }]} /></View>
              <Text style={styles.msReward}>{rewardLabel(m.reward)}</Text>
            </View>
            {got ? (
              <Text style={styles.done}>✓</Text>
            ) : (
              <Pulse active={ready} scale={1.06} duration={1200}>
                <Shard title={ready ? 'Récupérer' : `${Math.min(have, m.need)}/${m.need}`} disabled={!ready} onPress={() => onClaim(m)} style={{ width: 108 }} textStyle={{ fontSize: 14 }} />
              </Pulse>
            )}
          </View>
        );
      })}
    </View>
  );
}

export function EventsOverlay({ topInset, onClose }: { topInset: number; onClose: () => void }) {
  const { state, setState, showToast } = useGame();
  const apply = (r: { state: typeof state; message: string }) => { if (r.state !== state) play('pieces'); else play('refus'); setState(r.state); showToast(r.message); };
  const claims = state.eventClaims ?? {};
  const ready = loginReady(state);

  return (
    <Page title="ÉVÉNEMENTS" subtitle="Récompenses limitées" topInset={topInset} onClose={onClose}>
      {/* Panathénées : 7 jours de connexion */}
      <Panel accent="#c9962f">
        <Banner title="Les Panathénées" sub="Connectez-vous 7 jours : un cadeau par jour" colors={['#8a5a1a', '#3a1a10']} days={daysLeft(state)} />
        <View style={styles.days}>
          {LOGIN_REWARDS.map((r, i) => {
            const got = i < state.eventDays;
            const today = i === state.eventDays && ready;
            return (
              <View key={i} style={[styles.day, got && styles.dayGot, today && styles.dayToday, i === 6 && styles.dayBig]}>
                {today ? <Glow style={styles.dayGlow} min={0.1} max={0.45} duration={1300} /> : null}
                <Text style={styles.dayN}>Jour {i + 1}</Text>
                <RewardIcon r={r} size={i === 6 ? 44 : 32} />
                <Text style={styles.dayLabel} numberOfLines={1}>{rewardLabel(r)}</Text>
                {got ? <Text style={styles.dayCheck}>✓</Text> : null}
              </View>
            );
          })}
        </View>
        <Shard title={ready ? `Récupérer le jour ${state.eventDays + 1}` : state.eventDays >= 7 ? 'Événement terminé' : 'Revenez demain'} disabled={!ready} onPress={() => apply(claimLogin(state))} />
      </Panel>

      {/* Épreuves d'Héraclès : étapes d'histoire */}
      <Panel accent="#c0663a">
        <Banner title="Les Épreuves d'Héraclès" sub="Gagnez des étapes d'histoire : 12 paliers" colors={['#a8401a', '#3a1010']} days={daysLeft(state, 5)} />
        <Milestones list={LABORS} have={state.progress} unit="étapes gagnées" claims={claims} onClaim={(m) => apply(claimMilestone(state, m, state.progress))} />
      </Panel>

      {/* Faveur de l'Oracle : invocations */}
      <Panel accent="#b07aff">
        <Banner title="La Faveur de l'Oracle" sub="Invoquez des héros : 4 paliers" colors={['#5a2a8a', '#1a0a2a']} days={daysLeft(state, 9)} />
        <Milestones list={FAVORS} have={state.totalPulls} unit="invocations" claims={claims} onClaim={(m) => apply(claimMilestone(state, m, state.totalPulls))} />
      </Panel>
    </Page>
  );
}

const styles = StyleSheet.create({
  banner: { borderRadius: 8, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  bannerTitle: { fontFamily: F.title, fontSize: 20, color: C.ink },
  bannerSub: { fontFamily: F.ui, fontSize: 13, color: '#f0d8c0' },
  timer: { backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: C.gold },
  timerText: { fontFamily: F.uiBold, fontSize: 14, color: C.goldLight },
  days: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  day: { width: '22%', alignItems: 'center', paddingVertical: 6, borderRadius: 8, backgroundColor: 'rgba(0,0,0,0.3)', borderWidth: 1.5, borderColor: '#6a4a2a', overflow: 'hidden', gap: 2 },
  dayBig: { width: '46%', borderColor: C.gold },
  dayGot: { opacity: 0.5 },
  dayToday: { borderColor: '#fff6c0', borderWidth: 2.5 },
  dayGlow: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#fff2a0' },
  dayN: { fontFamily: F.uiBold, fontSize: 12, color: C.goldLight },
  dayLabel: { fontFamily: F.uiBold, fontSize: 12, color: C.ink, paddingHorizontal: 2 },
  dayCheck: { position: 'absolute', top: 2, right: 6, fontFamily: F.uiBold, fontSize: 16, color: '#9ae68a' },
  ms: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 8, padding: 6 },
  msTitle: { fontFamily: F.uiBold, fontSize: 14, color: C.ink },
  msReward: { fontFamily: F.ui, fontSize: 12, color: C.goldLight },
  bar: { height: 6, borderRadius: 3, backgroundColor: 'rgba(0,0,0,0.4)', overflow: 'hidden', marginVertical: 2 },
  barFill: { height: '100%', backgroundColor: C.gold },
  done: { width: 108, textAlign: 'center', fontFamily: F.uiBold, fontSize: 22, color: '#9ae68a' },
});
