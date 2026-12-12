// The creatures of the Ashen Spire and what they intend to do. Each enemy definition
// carries its health range and a move brain: given the stream and its own memory, it
// names its next move, which combat.js shows as an intent and later carries out.
// Move kinds: attack, block, buff (gain Fury), guard (block + Fury), douse (weaken
// the knight), smolder (burn the knight), soot (clog the knight's discard), summon.

import { pick, randInt, roll } from './rng.js';

export const ENEMY_LIBRARY = {
  ashImp: {
    name: 'Ash Imp', art: 'imp', hp: [16, 20],
    chooseMove(rng, enemy) {
      if (enemy.turn === 0 || roll(rng, 0.7)) return { kind: 'attack', amount: randInt(rng, 5, 7) };
      return { kind: 'buff', amount: 2 };
    },
  },
  cinderHound: {
    name: 'Cinder Hound', art: 'hound', hp: [22, 26],
    chooseMove(rng, enemy) {
      if (enemy.turn % 3 === 2) return { kind: 'attack', amount: 4, times: 3 };
      return { kind: 'attack', amount: randInt(rng, 7, 9) };
    },
  },
  sootWraith: {
    name: 'Soot Wraith', art: 'wraith', hp: [20, 24],
    chooseMove(rng, enemy) {
      if (enemy.turn === 0) return { kind: 'soot', amount: 1 };
      if (roll(rng, 0.45)) return { kind: 'douse', amount: 1 };
      return { kind: 'attack', amount: randInt(rng, 6, 8) };
    },
  },
  sparkSlinger: {
    name: 'Spark Slinger', art: 'slinger', hp: [18, 22],
    chooseMove(rng, enemy) {
      if (enemy.turn % 3 === 0 && enemy.turn > 0) return { kind: 'buff', amount: 2 };
      return { kind: 'attack', amount: randInt(rng, 6, 8) };
    },
  },
  magmaSlug: {
    name: 'Magma Slug', art: 'slug', hp: [28, 34],
    chooseMove(rng, enemy) {
      if (enemy.turn % 2 === 0) return { kind: 'smolder', amount: 2 };
      return { kind: 'attack', amount: randInt(rng, 8, 10) };
    },
  },
  kilnGolem: {
    name: 'Kiln Golem', art: 'golem', hp: [38, 44],
    chooseMove(rng, enemy) {
      const phase = enemy.turn % 3;
      if (phase === 0) return { kind: 'guard', amount: 10 };
      if (phase === 1) return { kind: 'attack', amount: 11 };
      return { kind: 'attack', amount: 6, times: 2 };
    },
  },
  bellowsBrute: {
    name: 'Bellows Brute', art: 'brute', hp: [34, 40],
    chooseMove(rng, enemy) {
      if (enemy.hp < enemy.maxHp / 2 && !enemy.enraged) {
        enemy.enraged = true;
        return { kind: 'buff', amount: 3 };
      }
      if (roll(rng, 0.3)) return { kind: 'attack', amount: 5, times: 2 };
      return { kind: 'attack', amount: randInt(rng, 9, 12) };
    },
  },

  // --- elites ------------------------------------------------------------
  wardenOfCinders: {
    name: 'Warden of Cinders', art: 'warden', hp: [78, 86], elite: true,
    chooseMove(rng, enemy) {
      const phase = enemy.turn % 4;
      if (phase === 0) return { kind: 'guard', amount: 14 };
      if (phase === 2) return { kind: 'attack', amount: 7, times: 2 };
      if (phase === 3) return { kind: 'buff', amount: 2 };
      return { kind: 'attack', amount: 16 };
    },
  },
  furnaceTwins: {
    name: 'Furnace Twin', art: 'twin', hp: [44, 50], elite: true,
    chooseMove(rng, enemy) {
      if (enemy.turn % 3 === 2) return { kind: 'smolder', amount: 3 };
      if (roll(rng, 0.4)) return { kind: 'attack', amount: 5, times: 2 };
      return { kind: 'attack', amount: randInt(rng, 10, 13) };
    },
  },

  // --- the boss ----------------------------------------------------------
  kilnheart: {
    name: 'The Kilnheart', art: 'kilnheart', hp: [132, 132], boss: true,
    chooseMove(rng, enemy) {
      const wounded = enemy.hp < enemy.maxHp * 0.55;
      if (wounded && !enemy.summoned) {
        enemy.summoned = true;
        return { kind: 'summon', amount: 1 };
      }
      const phase = enemy.turn % 4;
      if (phase === 0) return { kind: 'attack', amount: wounded ? 18 : 15 };
      if (phase === 1) return { kind: 'attack', amount: 7, times: 3 };
      if (phase === 2) return { kind: 'guard', amount: 16 };
      return wounded ? { kind: 'buff', amount: 3 } : { kind: 'smolder', amount: 3 };
    },
  },
};

/** Enemy groups by how deep into the climb the room sits. */
const EARLY = [['ashImp', 'ashImp'], ['cinderHound'], ['ashImp', 'sparkSlinger'], ['sootWraith']];
const MIDDLE = [['cinderHound', 'ashImp'], ['magmaSlug'], ['sootWraith', 'sparkSlinger'], ['bellowsBrute'], ['kilnGolem']];
const LATE = [['kilnGolem', 'ashImp'], ['bellowsBrute', 'sootWraith'], ['magmaSlug', 'cinderHound'], ['kilnGolem', 'sparkSlinger'], ['bellowsBrute', 'cinderHound']];

/** The enemies waiting in a room: kind is 'battle', 'elite' or 'boss'. */
export function encounterFor(rng, row, kind) {
  if (kind === 'boss') return ['kilnheart'];
  if (kind === 'elite') return roll(rng, 0.5) ? ['wardenOfCinders'] : ['furnaceTwins', 'furnaceTwins'];
  if (row <= 1) return pick(rng, EARLY).slice();
  if (row <= 4) return pick(rng, MIDDLE).slice();
  return pick(rng, LATE).slice();
}

/** A fresh enemy instance with rolled health, scaled a little by depth. */
export function makeEnemy(rng, id, row) {
  const def = ENEMY_LIBRARY[id];
  const depthBonus = def.boss || def.elite ? 0 : Math.floor(row / 3) * 3;
  const hp = randInt(rng, def.hp[0], def.hp[1]) + depthBonus;
  return {
    id, name: def.name, art: def.art, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, turn: 0,
    statuses: { smolder: 0, exposed: 0, doused: 0, fury: 0 },
    intent: null, enraged: false, summoned: false, alive: true,
  };
}
