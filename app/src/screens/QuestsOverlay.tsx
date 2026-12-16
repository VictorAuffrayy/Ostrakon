// Quêtes : onglets Jour / Hebdo / Histoire en bas. Chaque quête : barre de progression, récompense, Récupérer ou Aller.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGame } from '../game/GameProvider';
import { chestReady, claimChest, claimQuest, DAILY, DAILY_CHEST, Quest, questClaimed, questReady, questsOf, questsReady, QuestTab } from '../game/quests';
import { Glow, Pulse } from '../ui/anim';
import { Shard, tap } from '../ui/kit';
import { Page } from '../ui/Page';
import { RewardIcon, rewardLabel } from '../ui/RewardIcon';
import { C, F, textShadow } from '../ui/theme';
import { Tab } from '../ui/TabBar';
import { Overlay } from './nav';
import { play } from '../ui/sound';

const TABS: [QuestTab, string][] = [['jour', 'Jour'], ['hebdo', 'Hebdo'], ['histoire', 'Histoire']];

export function QuestsOverlay({ topInset, onClose, go, open }: {
  topInset: number; onClose: () => void; go: (t: Tab) => void; open: (o: Overlay) => void;
}) {
  const insets = useSafeAreaInsets();
  const { state, setState, showToast } = useGame();
  const [tab, setTab] = useState<QuestTab>('jour');
  const apply = (r: { state: typeof state; message: string }) => { if (r.state !== state) play('pieces'); else play('refus'); setState(r.state); showToast(r.message); };

  // Prêtes d'abord, puis en cours, puis récupérées.
  const order = (q: Quest) => (questReady(state, tab, q) ? 0 : questClaimed(state, tab, q.id) ? 2 : 1);
  const list = [...questsOf(tab)].sort((a, b) => order(a) - order(b));
  const visible = tab === 'histoire' ? list.filter((q) => !questClaimed(state, tab, q.id)).slice(0, 8) : list;
  const dailyDone = DAILY.filter((q) => questClaimed(state, 'jour', q.id)).length;

  return (
    <View style={StyleSheet.absoluteFill}>
      <Page title="QUÊTES" subtitle={tab === 'jour' ? 'Remises à zéro chaque jour' : tab === 'hebdo' ? 'Remises à zéro chaque lundi' : 'À faire une seule fois'} topInset={topInset} onClose={onClose} bottomPad={90 + insets.bottom}>
        {tab === 'jour' ? (
          <View style={styles.chest}>
            {chestReady(state) ? <Glow style={styles.chestGlow} min={0.1} max={0.4} duration={1200} /> : null}
            <RewardIcon r={DAILY_CHEST} size={46} />
            <View style={{ flex: 1 }}>
              <Text style={styles.qTitle}>Coffre du jour</Text>
              <View style={styles.bar}><View style={[styles.barFill, { width: `${(dailyDone / DAILY.length) * 100}%` }]} /></View>
              <Text style={styles.qSub}>{dailyDone}/{DAILY.length} quêtes récupérées · +{DAILY_CHEST.kind === "gems" ? DAILY_CHEST.amount : 0} ambroisie</Text>
            </View>
            {questClaimed(state, 'jour', 'chest') ? <Text style={styles.done}>✓</Text> : (
              <Pulse active={chestReady(state)} scale={1.06} duration={1100}>
                <Shard title="Ouvrir" disabled={!chestReady(state)} onPress={() => apply(claimChest(state))} style={{ width: 96 }} textStyle={{ fontSize: 15 }} />
              </Pulse>
            )}
          </View>
        ) : null}

        {visible.map((q) => {
          const have = Math.min(q.have(state), q.need);
          const ready = questReady(state, tab, q);
          const got = questClaimed(state, tab, q.id);
          return (
            <View key={q.id} style={[styles.card, got && { opacity: 0.5 }]}>
              <Text style={styles.qTitle}>{q.label}</Text>
              <View style={styles.row}>
                <View style={styles.reward}>
                  <RewardIcon r={q.reward} size={40} />
                  <Text style={styles.rewardN}>{rewardLabel(q.reward)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={[styles.bar, { height: 14 }]}>
                    <View style={[styles.barFill, ready && { backgroundColor: '#6fd0c0' }, { width: `${(have / q.need) * 100}%` }]} />
                    <Text style={styles.barText}>{ready || got ? 'Terminée' : `${have}/${q.need}`}</Text>
                  </View>
                </View>
                {got ? <Text style={styles.done}>✓</Text> : ready ? (
                  <Pulse active scale={1.06} duration={1100}>
                    <Shard title="Récupérer" color="#2f8f80" onPress={() => apply(claimQuest(state, tab, q))} style={{ width: 106 }} textStyle={{ fontSize: 14 }} />
                  </Pulse>
                ) : q.go ? (
                  <Shard title="Aller" onPress={() => { onClose(); const g = q.go!; if ('tab' in g) go(g.tab); else open(g.overlay); }} style={{ width: 106 }} textStyle={{ fontSize: 15 }} />
                ) : null}
              </View>
            </View>
          );
        })}
        {tab === 'histoire' && !visible.length ? <Text style={styles.qSub}>Toutes les quêtes d'histoire sont faites !</Text> : null}
      </Page>

      {/* Onglets en bas, à portée de pouce. */}
      <View style={[styles.tabs, { paddingBottom: Math.max(14, insets.bottom + 6) }]}>
        {TABS.map(([t, label]) => {
          const n = questsReady(state, t);
          return (
            <Pressable key={t} onPress={() => { tap(); setTab(t); }} style={[styles.tab, tab === t && styles.tabOn]}>
              <Text style={[styles.tabText, tab === t && { color: '#3a2410' }]}>{label}</Text>
              {n ? <View style={styles.dot}><Text style={styles.dotText}>{n}</Text></View> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chest: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(90,40,20,0.95)', borderRadius: 10, borderWidth: 2, borderColor: C.gold, padding: 10, overflow: 'hidden' },
  chestGlow: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#fff2a0' },
  card: { backgroundColor: 'rgba(58,16,24,0.92)', borderRadius: 10, borderWidth: 1.5, borderColor: '#8f4424', padding: 10, gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  reward: { width: 54, height: 54, borderRadius: 8, backgroundColor: 'rgba(0,0,0,0.35)', borderWidth: 1.5, borderColor: '#6a4a2a', alignItems: 'center', justifyContent: 'center' },
  rewardN: { position: 'absolute', bottom: 0, right: 3, fontFamily: F.uiBold, fontSize: 12, color: '#fff', ...textShadow },
  qTitle: { fontFamily: F.uiBold, fontSize: 15, color: C.ink },
  qSub: { fontFamily: F.ui, fontSize: 12, color: C.inkDim, textAlign: 'center' },
  bar: { height: 7, borderRadius: 7, backgroundColor: 'rgba(0,0,0,0.45)', overflow: 'hidden', justifyContent: 'center', marginVertical: 3 },
  barFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: C.gold },
  barText: { textAlign: 'center', fontFamily: F.uiBold, fontSize: 12, color: '#fff', ...textShadow },
  done: { width: 106, textAlign: 'center', fontFamily: F.uiBold, fontSize: 24, color: '#9ae68a' },
  tabs: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', gap: 6, padding: 8, paddingBottom: 14, backgroundColor: '#2a0c15', borderTopWidth: 2, borderTopColor: '#8f4424' },
  tab: { flex: 1, backgroundColor: '#a8402a', paddingVertical: 10, minHeight: 44, justifyContent: 'center', borderRadius: 6, alignItems: 'center' },
  tabOn: { backgroundColor: C.gold },
  tabText: { fontFamily: F.uiBold, fontSize: 16, color: '#f6e0d0' },
  dot: { position: 'absolute', top: -6, right: -4, minWidth: 20, height: 20, borderRadius: 10, backgroundColor: '#e02a20', borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  dotText: { fontFamily: F.uiBold, fontSize: 12, color: '#fff' },
});
