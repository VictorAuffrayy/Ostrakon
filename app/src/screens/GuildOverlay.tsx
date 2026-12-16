// Phratrie (guilde) : rejoindre une phratrie, dons quotidiens, boss de phratrie (Typhon déchaîné), boutique en jetons.
// Simulation locale : les autres membres et leurs dégâts sont fictifs.
import { Image, StyleSheet, Text, View } from 'react-native';

import { useGame } from '../game/GameProvider';
import { fmt, teamPower, today } from '../game/logic';
import {
  buyGuildItem, DONATIONS, donate, GUILD_LEVEL_XP, GUILD_MATES, GUILD_SHOP, guildLevel, guildOf, GUILDS, HYDRA_HP, hydraHit, joinGuild, leaveGuild,
} from '../game/social';
import { Pulse } from '../ui/anim';
import { BOSS, ICON } from '../ui/assets';
import { compact, GoldPlate, Shard } from '../ui/kit';
import { Page, Panel } from '../ui/Page';
import { RewardIcon, rewardLabel } from '../ui/RewardIcon';
import { C, F, textShadow } from '../ui/theme';
import { play } from '../ui/sound';

function Coins({ n }: { n: number }) {
  return (
    <View style={styles.coins}>
      <Text style={styles.coinGlyph}>Φ</Text>
      <Text style={styles.coinText}>{fmt(n)}</Text>
    </View>
  );
}

export function GuildOverlay({ topInset, onClose }: { topInset: number; onClose: () => void }) {
  const { state, setState, showToast } = useGame();
  const apply = (r: { state: typeof state; message: string }) => { if (r.state !== state) play('pieces'); else play('refus'); setState(r.state); showToast(r.message); };
  const g = guildOf(state);

  if (!g) {
    return (
      <Page title="PHRATRIE" subtitle="Rejoignez une confrérie" topInset={topInset} onClose={onClose}>
        <Text style={styles.intro}>
          Une phratrie, c'est une confrérie de joueurs : dons quotidiens, boss commun à abattre et boutique de jetons.
        </Text>
        {GUILDS.map((x) => (
          <Panel key={x.id} accent={x.color}>
            <View style={styles.row}>
              <View style={[styles.emblem, { backgroundColor: x.color }]}><Text style={styles.emblemText}>{x.name.split(' ').pop()![0]}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.gName}>{x.name}</Text>
                <Text style={styles.motto}>« {x.motto} »</Text>
                <Text style={styles.meta}>{x.members}/30 membres · ⚔ {compact(x.power)}</Text>
              </View>
            </View>
            <Shard title="Rejoindre" onPress={() => apply(joinGuild(state, x.id))} />
          </Panel>
        ))}
      </Page>
    );
  }

  const lvl = guildLevel(state);
  const xpIn = state.guildXp % GUILD_LEVEL_XP;
  const donated = state.guildDonated === today(state);
  const hit = state.guildBossDay === today(state);
  const hydraLeft = Math.max(0, HYDRA_HP - state.guildBossDamage);

  return (
    <Page title="PHRATRIE" subtitle={g.name} topInset={topInset} onClose={onClose} right={<Coins n={state.guildCoins} />}>
      {/* Identité et niveau */}
      <Panel accent={g.color}>
        <View style={styles.row}>
          <View style={[styles.emblem, { backgroundColor: g.color, width: 60, height: 60, borderRadius: 30 }]}>
            <Text style={[styles.emblemText, { fontSize: 28 }]}>{g.name.split(' ').pop()![0]}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.gName}>{g.name} · niveau {lvl}</Text>
            <Text style={styles.motto}>« {g.motto} »</Text>
            <View style={styles.bar}><View style={[styles.barFill, { width: `${(lvl >= 10 ? 1 : xpIn / GUILD_LEVEL_XP) * 100}%` }]} /></View>
            <Text style={styles.meta}>{lvl >= 10 ? 'Niveau maximal' : `${xpIn}/${GUILD_LEVEL_XP} prestige`} · {g.members + 1}/30 membres</Text>
          </View>
        </View>
      </Panel>

      {/* Dons quotidiens */}
      <Panel title="Autel de la phratrie">
        <Text style={styles.meta}>{donated ? 'Don déjà fait aujourd’hui. Merci !' : 'Un don par jour : prestige pour la phratrie, jetons pour vous.'}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {DONATIONS.map((d, i) => (
            <View key={d.id} style={styles.donation}>
              <Image source={d.cost.gold ? ICON.or : ICON.ambroisie} style={{ width: 36, height: 36 }} />
              <Text style={styles.donLabel}>{d.label}</Text>
              <Text style={styles.donCost}>{d.cost.gold ? `${fmt(d.cost.gold)} or` : `${d.cost.gems} ambroisie`}</Text>
              <Text style={styles.donGain}>+{d.xp} prestige · +{d.coins} Φ</Text>
              <Shard title="Donner" onPress={() => apply(donate(state, i))} disabled={donated} style={{ alignSelf: 'stretch' }} />
            </View>
          ))}
        </View>
      </Panel>

      {/* Boss de phratrie */}
      <Panel title="Boss de phratrie : Typhon déchaîné" accent="#5e7a4e">
        <View style={styles.row}>
          <Image source={BOSS[1]} resizeMode="contain" style={{ width: 90, height: 90 }} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.meta}>PV restants {fmt(hydraLeft)} / {fmt(HYDRA_HP)}</Text>
            <View style={[styles.bar, { height: 10 }]}><View style={[styles.barFill, { backgroundColor: '#c0402a', width: `${(hydraLeft / HYDRA_HP) * 100}%` }]} /></View>
            <Text style={styles.meta}>Un assaut par jour avec votre équipe (⚔ {fmt(teamPower(state))}). Toute la phratrie frappe aussi.</Text>
          </View>
        </View>
        <Pulse active={!hit} scale={1.03} duration={1300}>
          <GoldPlate title={hit ? 'Assaut fait aujourd’hui' : 'Attaquer Typhon'} size="m" disabled={hit} onPress={() => apply(hydraHit(state))} />
        </Pulse>
      </Panel>

      {/* Boutique */}
      <Panel title="Boutique de la phratrie">
        <View style={styles.shop}>
          {GUILD_SHOP.map((it, i) => (
            <View key={i} style={styles.item}>
              <RewardIcon r={it.reward} size={44} />
              <Text style={styles.itemLabel} numberOfLines={1}>{rewardLabel(it.reward)}</Text>
              <Shard title={`${it.price} Φ`} onPress={() => apply(buyGuildItem(state, i))} disabled={state.guildCoins < it.price} style={{ alignSelf: 'stretch' }} textStyle={{ fontSize: 14 }} />
            </View>
          ))}
        </View>
      </Panel>

      {/* Membres */}
      <Panel title="Membres">
        {[['Vous', 'Membre'] as const, ...GUILD_MATES].map(([name, role], i) => (
          <View key={i} style={styles.member}>
            <Text style={[styles.memberName, i === 0 && { color: C.gold }]}>{name}</Text>
            <Text style={styles.memberRole}>{role}</Text>
            <Text style={styles.memberPower}>⚔ {fmt(i === 0 ? teamPower(state) : Math.round(g.power / g.members) * (1.4 - i * 0.07))}</Text>
          </View>
        ))}
        <Shard title="Quitter la phratrie" color="#6a2a1a" onPress={() => apply(leaveGuild(state))} />
      </Panel>
    </Page>
  );
}

const styles = StyleSheet.create({
  intro: { fontFamily: F.ui, fontSize: 15, color: C.inkDim, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  emblem: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.gold },
  emblemText: { fontFamily: F.titleBlack, fontSize: 22, color: '#fff', ...textShadow },
  gName: { fontFamily: F.title, fontSize: 18, color: C.ink },
  motto: { fontFamily: F.ui, fontSize: 13, color: C.inkDim, fontStyle: 'italic' },
  meta: { fontFamily: F.ui, fontSize: 13, color: C.inkDim },
  bar: { height: 7, borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.4)', overflow: 'hidden', marginVertical: 3 },
  barFill: { height: '100%', backgroundColor: C.gold },
  donation: { flex: 1, alignItems: 'center', gap: 2, backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 8, padding: 8 },
  donLabel: { fontFamily: F.uiBold, fontSize: 14, color: C.ink, textAlign: 'center' },
  donCost: { fontFamily: F.ui, fontSize: 13, color: C.goldLight },
  donGain: { fontFamily: F.ui, fontSize: 12, color: '#9ae68a', marginBottom: 4 },
  shop: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  item: { width: '31%', alignItems: 'center', gap: 4, backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 8, padding: 6 },
  itemLabel: { fontFamily: F.uiBold, fontSize: 13, color: C.ink },
  member: { flexDirection: 'row', alignItems: 'center', paddingVertical: 3, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  memberName: { flex: 1, fontFamily: F.uiBold, fontSize: 15, color: C.ink },
  memberRole: { width: 70, fontFamily: F.ui, fontSize: 13, color: C.inkDim },
  memberPower: { width: 90, textAlign: 'right', fontFamily: F.uiBold, fontSize: 14, color: C.goldLight },
  coins: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(28,10,12,0.85)', borderRadius: 7, borderWidth: 1.5, borderColor: '#6a4a2a', paddingHorizontal: 6, height: 30 },
  coinGlyph: { fontFamily: F.titleBlack, fontSize: 16, color: C.gold },
  coinText: { fontFamily: F.uiBold, fontSize: 13, color: C.ink },
});
