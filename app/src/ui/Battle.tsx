// Moteur de combat partagé par l'accueil (vagues sans fin, butin d'attente) et l'histoire
// (vagues puis fin, ou boss). Les héros ont des PV et une jauge d'ultime : en auto ils
// lancent l'ultime dès que la jauge est pleine ; en manuel, le joueur touche leur carte.
// Rôles : Attaquant (traits), Fléau (feu sur tous), Gardien (boucliers), Soigneur (soins),
// Oracle (foudre). Le rapport de puissance équipe / niveau règle dégâts donnés et reçus.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, ImageSourcePropType, StyleSheet, View } from 'react-native';

import { Hero } from '../game/data';
import { fmt } from '../game/logic';
import { ND } from './anim';
import { SKILL } from './assets';
import { Fx, FxView, HERO_H, HERO_W, Pt, ROLE_COLOR, ROLE_KEY, ULTI_NAME } from './battleFx';
import { HeroArt } from './HeroArt';
import { buzz, play } from './sound';

export type HeroGauge = { hp: number; max: number; energy: number; dead: boolean };
export type BattleControl = { ulti: (i: number) => void };

const HERO_MAX = 1000;
const MOB_S = 96;
const BOSS_S = 180;
const TIME_LIMIT = 90; // secondes de jeu en histoire

type Mob = { hp: number; max: number; alive: boolean };
type Unit = { hp: number; energy: number; shield: number; dead: boolean };

export function Battle({
  mode, team, foe, boss, waves = 2, ratio = 1, width, height, auto, speed = 1, control, onGauges, onWave, onEnd, onTime,
}: {
  mode: 'idle' | 'story';
  team: Hero[];
  /** Monstre unique, ou choisi selon la vague (1, 2…) et la place dans la vague. */
  foe: ImageSourcePropType | ((wave: number, slot: number) => ImageSourcePropType);
  boss?: ImageSourcePropType; // combat de boss : un seul adversaire géant
  waves?: number;
  ratio?: number; // puissance de l'équipe / puissance conseillée
  width: number;
  height: number;
  auto: boolean;
  speed?: 1 | 2;
  control?: { current: BattleControl | null };
  onGauges?: (g: HeroGauge[]) => void;
  onWave?: (wave: number, total: number) => void;
  onEnd?: (win: boolean, hpLeft: number, dead: number, seconds: number) => void;
  onTime?: (secondsLeft: number) => void;
}) {
  const story = mode === 'story';
  const isBoss = !!boss;
  const mobCount = isBoss ? 1 : 3;
  const mobSize = isBoss ? BOSS_S : MOB_S;
  const tick = (story ? 1050 : 1150) / speed;

  // Héros en bas sur une ligne en zigzag, adversaires en haut.
  const heroPos = useMemo<Pt[]>(() => team.map((_, i) => ({
    x: (width * (i + 0.5)) / Math.max(1, team.length),
    y: height - HERO_H / 2 - 18 - (i % 2 === 0 ? 0 : 24),
  })), [team.length, width, height]);
  const mobPos = useMemo<Pt[]>(() => (isBoss
    ? [{ x: width / 2, y: BOSS_S / 2 + 16 }]
    : Array.from({ length: 3 }, (_, i) => ({ x: (width * (i + 0.5)) / 3, y: MOB_S / 2 + 18 + (i === 1 ? 0 : 34) }))), [width, isBoss]);

  const mobHp = isBoss ? 5200 : story ? 650 : 900;
  // Dégâts : plus l'équipe dépasse la puissance conseillée, plus elle frappe fort et encaisse peu.
  const dealK = story ? Math.pow(ratio, 1.2) : 1;
  const takeK = story ? 1 / Math.pow(Math.max(0.3, ratio), 2) : 0.25;

  const mobs = useRef<Mob[]>(Array.from({ length: mobCount }, () => ({ hp: mobHp, max: mobHp, alive: true }))).current;
  const units = useRef<Unit[]>(team.map(() => ({ hp: HERO_MAX, energy: 0, shield: 0, dead: false }))).current;
  const [, setFrame] = useState(0);
  const redraw = () => setFrame((f) => f + 1);
  const [fxs, setFxs] = useState<Fx[]>([]);
  const nextId = useRef(1);
  const wave = useRef(1);
  // Vague dont on montre les monstres : change seulement à la réapparition, pas pendant la mort.
  const [shown, setShown] = useState(1);
  const turn = useRef(0);
  const ended = useRef(false);
  const elapsed = useRef(0);
  const bossTurn = useRef(0);
  const autoRef = useRef(auto);
  autoRef.current = auto;
  const queued = useRef<number[]>([]);

  const life = useRef(Array.from({ length: mobCount }, () => new Animated.Value(1))).current;
  const mobHit = useRef(Array.from({ length: mobCount }, () => new Animated.Value(0))).current;
  const heroHit = useRef(team.map(() => new Animated.Value(0))).current;
  const heroLunge = useRef(team.map(() => new Animated.Value(0))).current;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const later = (ms: number, f: () => void) => { timers.current.push(setTimeout(() => { if (!ended.current) f(); }, ms / speed)); };
  const add = (fx: Omit<Fx, 'id'>) => setFxs((l) => [...l.slice(-40), { ...fx, id: nextId.current++ }]);
  const remove = (id: number) => setFxs((l) => l.filter((f) => f.id !== id));
  const report = () => onGauges?.(units.map((u) => ({ hp: u.hp, max: HERO_MAX, energy: u.energy, dead: u.dead })));

  const flash = (v: Animated.Value) => Animated.sequence([
    Animated.timing(v, { toValue: 1, duration: 80, useNativeDriver: ND }),
    Animated.timing(v, { toValue: 0, duration: 280, useNativeDriver: ND }),
  ]).start();

  const aliveMobs = () => mobs.map((m, i) => (m.alive ? i : -1)).filter((i) => i >= 0);
  const aliveHeroes = () => units.map((u, i) => (u.dead ? -1 : i)).filter((i) => i >= 0);
  const pick = (l: number[]) => l[Math.floor(Math.random() * l.length)];

  const finish = (win: boolean) => {
    if (ended.current) return;
    ended.current = true;
    const left = units.reduce((s, u) => s + Math.max(0, u.hp), 0) / (HERO_MAX * Math.max(1, units.length));
    const dead = units.filter((u) => u.dead).length;
    const seconds = Math.round(elapsed.current);
    timers.current.push(setTimeout(() => onEnd?.(win, left, dead, seconds), 900));
  };

  const hitMob = (m: number, raw: number, crit: boolean) => {
    const mob = mobs[m];
    if (!mob || !mob.alive) return;
    const dmg = Math.max(1, Math.round(raw * dealK));
    mob.hp -= dmg;
    flash(mobHit[m]);
    add({ kind: 'dmg', at: mobPos[m], text: crit ? `${fmt(dmg)} !` : fmt(dmg), color: crit ? '#ffcf3a' : '#fff', big: crit });
    if (mob.hp <= 0) {
      mob.alive = false;
      if (story) play('coup');
      Animated.timing(life[m], { toValue: 0, duration: 520, easing: Easing.in(Easing.quad), useNativeDriver: ND }).start();
      if (!story) add({ kind: 'dmg', at: { x: mobPos[m].x, y: mobPos[m].y + 30 }, text: `+${8 + wave.current} or`, color: '#ffd76a' });
      if (mobs.every((x) => !x.alive)) {
        if (story && wave.current >= (isBoss ? 1 : waves)) {
          add({ kind: 'banner', at: { x: width / 2, y: height * 0.4 }, text: 'Victoire !' });
          finish(true);
        } else {
          wave.current++;
          onWave?.(wave.current, isBoss ? 1 : waves);
          later(800, () => add({ kind: 'banner', at: { x: width / 2, y: height * 0.4 }, text: story ? `Vague ${wave.current}/${waves}` : `Vague ${wave.current}` }));
          later(1500, respawn);
        }
      }
    }
    redraw();
  };

  const hurtHero = (h: number, raw: number) => {
    const u = units[h];
    if (!u || u.dead) return;
    let dmg = Math.round(raw * takeK);
    if (u.shield > 0) { dmg = Math.round(dmg * 0.4); u.shield--; }
    u.hp -= dmg;
    u.energy = Math.min(100, u.energy + 12);
    flash(heroHit[h]);
    add({ kind: 'dmg', at: { x: heroPos[h].x, y: heroPos[h].y - HERO_H / 2 }, text: `-${fmt(dmg)}`, color: '#ff6a5a' });
    if (u.hp <= 0) {
      if (story) { u.hp = 0; u.dead = true; } else u.hp = 1; // à l'accueil, personne ne tombe
    }
    if (story && units.every((x) => x.dead)) {
      add({ kind: 'banner', at: { x: width / 2, y: height * 0.4 }, text: 'Défaite…' });
      finish(false);
    }
    report();
    redraw();
  };

  const healHero = (h: number, amount: number) => {
    const u = units[h];
    if (!u || u.dead) return;
    const gain = Math.min(HERO_MAX - u.hp, Math.round(amount));
    u.hp += gain;
    add({ kind: 'heal', at: heroPos[h], color: ROLE_COLOR.Soigneur });
    if (gain > 0) add({ kind: 'dmg', at: { x: heroPos[h].x, y: heroPos[h].y - HERO_H / 2 }, text: `+${fmt(gain)}`, color: ROLE_COLOR.Soigneur });
  };

  const respawn = () => {
    setShown(wave.current);
    mobs.forEach((m, i) => {
      m.hp = m.max;
      m.alive = true;
      life[i].setValue(0);
      Animated.spring(life[i], { toValue: 1, delay: i * 160, friction: 6, tension: 60, useNativeDriver: ND }).start();
    });
    if (!story) units.forEach((u) => { u.hp = HERO_MAX; });
    report();
    redraw();
  };

  const lunge = (h: number) => Animated.sequence([
    Animated.timing(heroLunge[h], { toValue: 1, duration: 180 / speed, easing: Easing.out(Easing.quad), useNativeDriver: ND }),
    Animated.spring(heroLunge[h], { toValue: 0, friction: 5, useNativeDriver: ND }),
  ]).start();

  /** Action d'un héros : attaque normale, ou ultime (plus forte, avec son icône). */
  const act = (h: number, ulti: boolean) => {
    const hero = team[h];
    const u = units[h];
    if (!hero || !u || u.dead) return;
    const t = pick(aliveMobs());
    if (t === undefined) return;
    const color = ROLE_COLOR[hero.role];
    const from = { x: heroPos[h].x, y: heroPos[h].y - HERO_H * 0.3 };
    const base = 120 + Math.random() * 90;
    if (ulti) {
      u.energy = 0;
      if (story) { play('ultime'); buzz('heavy'); }
      add({ kind: 'skill', at: heroPos[h], icon: SKILL[ROLE_KEY[hero.role]][2], text: ULTI_NAME[hero.role], color });
    } else {
      u.energy = Math.min(100, u.energy + 34);
    }
    lunge(h);

    switch (hero.role) {
      case 'Attaquant': {
        const shots = ulti ? [0, 1, 2, 3] : [0];
        shots.forEach((k) => later(k * 150, () => {
          const tt = ulti ? pick(aliveMobs()) : t;
          if (tt === undefined) return;
          add({ kind: 'orb', at: from, to: mobPos[tt], color, big: ulti });
          later(440, () => { add({ kind: 'slash', at: mobPos[tt], color: '#fff6d0' }); hitMob(tt, base * (ulti ? 1.3 : 1.1), ulti); });
        }));
        break;
      }
      case 'Fléau': {
        aliveMobs().forEach((i, k) => later(260 + k * 110, () => {
          add({ kind: 'nova', at: mobPos[i], color, big: ulti });
          hitMob(i, base * (ulti ? 1.6 : 0.6), ulti);
        }));
        break;
      }
      case 'Gardien': {
        aliveHeroes().forEach((i, k) => later(k * 80, () => {
          add({ kind: 'shield', at: heroPos[i], color });
          units[i].shield = ulti ? 3 : 1;
        }));
        add({ kind: 'orb', at: from, to: mobPos[t], color });
        later(440, () => { add({ kind: 'nova', at: mobPos[t], color, big: ulti }); hitMob(t, base * (ulti ? 1.8 : 0.7), ulti); });
        break;
      }
      case 'Soigneur': {
        if (ulti) aliveHeroes().forEach((i, k) => later(k * 100, () => healHero(i, HERO_MAX * 0.35)));
        else {
          const low = aliveHeroes().sort((a, b) => units[a].hp - units[b].hp)[0];
          if (low !== undefined) later(200, () => healHero(low, HERO_MAX * 0.2));
        }
        add({ kind: 'orb', at: from, to: mobPos[t], color });
        later(440, () => hitMob(t, base * 0.5, false));
        later(500, report);
        break;
      }
      case 'Oracle': {
        const hits = ulti ? aliveMobs() : [t];
        hits.forEach((i, k) => later(k * 140, () => {
          add({ kind: 'lightning', at: mobPos[i], color, big: ulti });
          later(120, () => { add({ kind: 'nova', at: mobPos[i], color }); hitMob(i, base * (ulti ? 1.9 : 1.2), ulti); });
        }));
        break;
      }
    }
    report();
  };

  /** Tour des adversaires : un coup simple, et pour le boss une attaque de zone tous les 3 tours. */
  const enemyTurn = () => {
    const ms = aliveMobs();
    const hs = aliveHeroes();
    if (!ms.length || !hs.length) return;
    if (isBoss) {
      bossTurn.current++;
      flash(mobHit[0]);
      if (bossTurn.current % 3 === 0) {
        add({ kind: 'banner', at: { x: width / 2, y: height * 0.42 }, text: 'Attaque de zone !' });
        hs.forEach((h, k) => later(400 + k * 90, () => { add({ kind: 'nova', at: heroPos[h], color: '#ff3a2a', big: true }); hurtHero(h, 150); }));
        return;
      }
      const h = pick(hs);
      add({ kind: 'orb', at: mobPos[0], to: heroPos[h], color: '#ff4a3a', big: true });
      later(440, () => { add({ kind: 'nova', at: heroPos[h], color: '#ff4a3a' }); hurtHero(h, 260); });
      return;
    }
    // Chaque monstre vivant frappe (un peu décalé), sur une cible au hasard.
    ms.forEach((m, k) => later(k * 220, () => {
      const h = pick(aliveHeroes());
      if (h === undefined) return;
      add({ kind: 'orb', at: mobPos[m], to: heroPos[h], color: '#ff4a3a' });
      later(440, () => hurtHero(h, 110));
    }));
  };

  // Commande manuelle : l'ultime part au prochain instant (si la jauge est pleine).
  if (control) {
    control.current = {
      ulti: (i: number) => {
        const u = units[i];
        if (!u || u.dead || u.energy < 100 || ended.current) return;
        act(i, true);
      },
    };
  }

  useEffect(() => {
    report();
    if (story) later(300, () => add({ kind: 'banner', at: { x: width / 2, y: height * 0.4 }, text: isBoss ? 'Combat de boss !' : `Vague 1/${waves}` }));
    const id = setInterval(() => {
      if (ended.current) return;
      elapsed.current += tick / 1000 * speed;
      if (story) {
        const left = Math.max(0, Math.ceil(TIME_LIMIT - elapsed.current));
        onTime?.(left);
        if (left <= 0) { add({ kind: 'banner', at: { x: width / 2, y: height * 0.4 }, text: 'Temps écoulé' }); finish(false); return; }
      }
      if (!aliveMobs().length) return; // entre deux vagues
      const k = turn.current++;
      const enemyEvery = story ? 3 : 4;
      if (k % enemyEvery === enemyEvery - 1) { enemyTurn(); return; }
      const hs = aliveHeroes();
      if (!hs.length) return;
      const h = hs[k % hs.length];
      // En auto, un héros à jauge pleine lance son ultime ; en manuel il attend qu'on le touche.
      act(h, (autoRef.current || !story) && units[h].energy >= 100);
    }, tick);
    return () => { clearInterval(id); timers.current.forEach(clearTimeout); };
  }, [team.length, width, height, speed]);

  return (
    <View pointerEvents="none" style={{ width, height }}>
      {mobPos.map((p, i) => {
        const shake = mobHit[i].interpolate({ inputRange: [0, 1], outputRange: [0, isBoss ? 5 : 8] });
        const src = isBoss ? boss! : typeof foe === 'function' ? foe(shown, i) : foe;
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute', left: p.x - mobSize / 2, top: p.y - mobSize / 2, width: mobSize, alignItems: 'center',
              opacity: life[i],
              transform: [
                { translateX: shake },
                { translateY: life[i].interpolate({ inputRange: [0, 1], outputRange: [-30, 0] }) },
                { scale: life[i].interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
              ],
            }}
          >
            <Image source={src} resizeMode="contain" style={{ width: mobSize, height: mobSize }} />
            <Animated.Image source={src} resizeMode="contain" tintColor="#ff3a2a" style={[styles.overlay, { width: mobSize, height: mobSize, opacity: mobHit[i].interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] }) }]} />
            <View style={[styles.hpBar, { width: isBoss ? 160 : 64, height: isBoss ? 10 : 6 }]}>
              <View style={[styles.hpFill, { width: `${Math.max(0, mobs[i].hp / mobs[i].max) * 100}%` }]} />
            </View>
          </Animated.View>
        );
      })}

      {team.map((h, i) => {
        const p = heroPos[i];
        const u = units[i];
        return (
          <Animated.View
            key={h.id}
            style={{
              position: 'absolute', left: p.x - HERO_W / 2, top: p.y - HERO_H / 2, width: HERO_W, height: HERO_H + 12,
              opacity: u.dead ? 0.3 : 1,
              transform: [
                { translateX: heroHit[i].interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) },
                { translateY: heroLunge[i].interpolate({ inputRange: [0, 1], outputRange: [0, -28] }) },
                { scale: heroLunge[i].interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] }) },
              ],
            }}
          >
            <View style={styles.heroShadow} />
            <View style={{ width: HERO_W, height: HERO_H }}>
              <HeroArt hero={h} width="100%" height="100%" bare />
              <Animated.View style={[StyleSheet.absoluteFill, styles.heroHurt, { opacity: heroHit[i].interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] }) }]} />
            </View>
            {story ? (
              <View style={styles.heroBars}>
                <View style={styles.heroHp}><View style={[styles.heroHpFill, { width: `${(Math.max(0, u.hp) / HERO_MAX) * 100}%` }]} /></View>
                <View style={styles.heroEn}><View style={[styles.heroEnFill, { width: `${u.energy}%` }]} /></View>
              </View>
            ) : null}
          </Animated.View>
        );
      })}

      {fxs.map((fx) => <FxView key={fx.id} fx={fx} done={() => remove(fx.id)} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, left: 0 },
  hpBar: { borderRadius: 3, backgroundColor: 'rgba(20,8,6,0.8)', marginTop: 2, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(0,0,0,0.6)' },
  hpFill: { height: '100%', backgroundColor: '#d8402a' },
  heroShadow: { position: 'absolute', top: HERO_H - 14, left: 10, right: 10, height: 14, borderRadius: 10, backgroundColor: 'rgba(0,0,0,0.35)' },
  heroHurt: { backgroundColor: '#ff2a1a', borderRadius: 20 },
  heroBars: { alignSelf: 'center', width: 62, gap: 2, marginTop: 1 },
  heroHp: { height: 6, borderRadius: 3, backgroundColor: 'rgba(20,8,6,0.85)', overflow: 'hidden' },
  heroHpFill: { height: '100%', backgroundColor: '#5ac85a' },
  heroEn: { height: 4, borderRadius: 2, backgroundColor: 'rgba(20,8,6,0.85)', overflow: 'hidden' },
  heroEnFill: { height: '100%', backgroundColor: '#ffcf3a' },
});
