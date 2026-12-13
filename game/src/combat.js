// Combat rules for Emberfall, with no DOM in sight: state in, events out. render.js
// and fx.js turn the event list into motion; the Node tests drive whole fights
// through these same functions with a simple autopilot.
//
// The signature system is Kindling: every card you play stokes the fire, and the
// third card each turn is Kindled — attacks hit harder, Block runs deeper, heals
// mend more. Sequencing a cheap card first to Kindling-empower a finisher is the
// core combo decision of every turn.

import { cardDef, makeCard } from './cards.js';
import { ENEMY_LIBRARY, encounterFor, makeEnemy } from './enemies.js';
import { shuffled } from './rng.js';
import { FLASK_LIBRARY, heal, hurtOutsideCombat } from './state.js';

export const BASE_ENERGY = 3;
export const HAND_SIZE = 5;
export const MAX_HAND = 10;
/** Cards per Kindling cycle: the 3rd card each turn is empowered. */
export const KINDLING_CYCLE = 3;
/** Extra damage / Block / healing a Kindled card gains. */
export const KINDLING_BONUS = 4;

/** Open a fight in a room of the given kind ('battle' | 'elite' | 'boss'). */
export function startCombat(run, kind, row) {
  const combat = {
    kind, row,
    enemies: encounterFor(run.rng, row, kind).map((id) => makeEnemy(run.rng, id, row)),
    drawPile: shuffled(run.rng, run.deck.slice()),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 0, block: 0,
    statuses: { fury: 0, doused: 0, exposed: 0, smolder: 0 },
    powers: { obsidian: 0, titan: 0, kiln: 0, pyre: 0, crown: 0 },
    kindling: 0, cardsThisTurn: 0, kindledCount: 0,
    turn: 0, firstAttackDone: false, over: null, events: [],
  };
  run.combat = combat;
  if (run.relics.includes('ashwoodShield')) gainBlock(run, combat, 'player', 8);
  if (run.relics.includes('whetstone')) combat.statuses.fury += 1;
  if (run.relics.includes('smolderingEye')) {
    for (const enemy of combat.enemies) enemy.statuses.smolder += 2;
  }
  for (const enemy of combat.enemies) chooseIntent(run, combat, enemy);
  startPlayerTurn(run, combat);
  return combat;
}

function chooseIntent(run, combat, enemy) {
  enemy.intent = ENEMY_LIBRARY[enemy.id].chooseMove(run.rng, enemy);
}

/** What an intent will do: icon, full tooltip label, and a short readable tag. */
export function intentView(enemy) {
  const move = enemy.intent;
  if (!move) return { icon: 'question', label: '???', amount: '', short: '???', kind: 'unknown' };
  const fury = enemy.statuses.fury;
  switch (move.kind) {
    case 'attack': {
      const perHit = move.amount + fury;
      const times = move.times || 1;
      return {
        icon: 'sword', kind: 'attack',
        label: times > 1 ? `Attacks for ${perHit} × ${times}` : `Attacks for ${perHit}`,
        amount: times > 1 ? `${perHit}×${times}` : `${perHit}`,
        short: times > 1 ? `ATK ${perHit}×${times}` : `ATK ${perHit}`,
      };
    }
    case 'block': return { icon: 'shield', kind: 'block', label: `Gains ${move.amount} Block`, amount: `${move.amount}`, short: `BLOCK ${move.amount}` };
    case 'guard': return { icon: 'shield', kind: 'block', label: `Gains ${move.amount} Block`, amount: `${move.amount}`, short: `BLOCK ${move.amount}` };
    case 'buff': return { icon: 'fury', kind: 'buff', label: `Gains ${move.amount} Fury (attacks hit harder)`, amount: `+${move.amount}`, short: `FURY +${move.amount}` };
    case 'douse': return { icon: 'douse', kind: 'debuff', label: `Applies ${move.amount} Doused to you (your attacks weaken)`, amount: `${move.amount}`, short: `WEAKEN ${move.amount}` };
    case 'smolder': return { icon: 'flame', kind: 'debuff', label: `Applies ${move.amount} Smolder to you (burn each turn)`, amount: `${move.amount}`, short: `BURN ${move.amount}` };
    case 'soot': return { icon: 'soot', kind: 'debuff', label: 'Shuffles Soot into your discard', amount: `${move.amount}`, short: 'SOOT' };
    case 'summon': return { icon: 'summon', kind: 'buff', label: 'Summons an Ash Imp', amount: '', short: 'SUMMON' };
    default: return { icon: 'question', label: '???', amount: '', short: '???', kind: 'unknown' };
  }
}

/** Total attack damage heading at the knight this turn, before Block. */
export function incomingDamage(combat) {
  let total = 0;
  for (const enemy of combat.enemies) {
    if (!enemy.alive || !enemy.intent || enemy.intent.kind !== 'attack') continue;
    total += attackDamage(enemy.intent.amount, enemy.statuses, combat.statuses) * (enemy.intent.times || 1);
  }
  return total;
}

/** True when the next card played will be Kindling-empowered. */
export function nextCardKindled(combat) {
  return combat.kindling >= KINDLING_CYCLE - 1;
}

/** Attack damage after Fury, Doused and Exposed have had their say. */
export function attackDamage(base, attacker, defender) {
  let amount = base + (attacker.fury || 0);
  if (attacker.doused > 0) amount = Math.floor(amount * 0.75);
  if (defender.exposed > 0) amount = Math.floor(amount * 1.5);
  return Math.max(0, amount);
}

function gainBlock(run, combat, who, amount) {
  if (who === 'player') combat.block += amount;
  else who.block += amount;
  combat.events.push({ type: 'block', who: who === 'player' ? 'player' : combat.enemies.indexOf(who), amount });
}

function damageEnemy(run, combat, enemy, rawAmount, isAttack) {
  if (!enemy.alive) return;
  const amount = isAttack ? attackDamage(rawAmount, combat.statuses, enemy.statuses) : rawAmount;
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  combat.events.push({ type: 'damage', who: combat.enemies.indexOf(enemy), amount: dealt, blocked, isAttack });
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    enemy.alive = false;
    run.stats.kills += 1;
    combat.events.push({ type: 'death', who: combat.enemies.indexOf(enemy) });
  }
  checkCombatEnd(run, combat);
}

function damagePlayer(run, combat, rawAmount, isAttack, attacker) {
  if (combat.over) return;
  const amount = isAttack ? attackDamage(rawAmount, attacker.statuses, combat.statuses) : rawAmount;
  const blocked = Math.min(combat.block, amount);
  combat.block -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  combat.events.push({ type: 'damage', who: 'player', amount: dealt, blocked, isAttack });
  if (run.hp <= 0) {
    run.hp = 1; // hurtOutsideCombat applies the feather / defeat from here
    if (hurtOutsideCombat(run, 1)) {
      combat.over = 'lost';
      combat.events.push({ type: 'defeat' });
    } else {
      combat.events.push({ type: 'revive', amount: run.hp });
    }
  }
}

function checkCombatEnd(run, combat) {
  if (combat.over) return;
  if (combat.enemies.every((enemy) => !enemy.alive)) {
    combat.over = 'won';
    combat.events.push({ type: 'victory' });
  }
}

/** Draw cards, reshuffling the discard pile when the draw pile runs dry. */
export function drawCards(run, combat, count) {
  let drawn = 0;
  while (drawn < count && combat.hand.length < MAX_HAND) {
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = shuffled(run.rng, combat.discardPile);
      combat.discardPile = [];
      combat.events.push({ type: 'shuffle' });
    }
    combat.hand.push(combat.drawPile.pop());
    drawn += 1;
  }
  if (drawn > 0) combat.events.push({ type: 'draw', amount: drawn });
  return drawn;
}

/** Begin the knight's turn: burn, powers, energy, draw. */
export function startPlayerTurn(run, combat) {
  combat.turn += 1;
  run.stats.turns += 1;
  combat.block = 0;
  combat.cardsThisTurn = 0;
  combat.kindling = (run.relics.includes('bellowsHeart') || combat.powers.crown > 0) ? 1 : 0;
  if (combat.statuses.smolder > 0) {
    const burn = combat.statuses.smolder;
    combat.statuses.smolder -= 1;
    combat.events.push({ type: 'burn', who: 'player', amount: burn });
    damagePlayer(run, combat, burn, false, null);
    if (combat.over) return;
  }
  if (combat.powers.obsidian > 0) gainBlock(run, combat, 'player', combat.powers.obsidian);
  if (combat.powers.pyre > 0) combat.statuses.fury += combat.powers.pyre;
  if (combat.powers.titan > 0) {
    for (const enemy of combat.enemies) damageEnemy(run, combat, enemy, combat.powers.titan, false);
    if (combat.over) return;
  }
  combat.energy = BASE_ENERGY + combat.powers.kiln;
  if (combat.turn === 1 && run.relics.includes('emberCharm')) combat.energy += 1;
  let draw = HAND_SIZE + combat.powers.kiln;
  if (combat.turn === 1 && run.relics.includes('cinderBoots')) draw += 1;
  drawCards(run, combat, draw);
  combat.events.push({ type: 'turnStart', amount: combat.turn });
}

/** Can this hand card be played right now (ignoring target choice)? */
export function playable(combat, card) {
  const def = cardDef(card);
  return !combat.over && !def.unplayable && def.cost <= combat.energy;
}

/**
 * Forecast what a hand card would deal to one enemy if played right now: Kindling,
 * Glasswing growth, Fury, Doused, Exposed and the Glass Dagger all folded in, the
 * same arithmetic applyEffect will use. render.js paints it as a damage chip and a
 * ghost segment on the enemy health bar, with LETHAL when it ends the fight.
 */
export function previewCardDamage(run, combat, card, enemy) {
  const def = cardDef(card);
  const bonus = (nextCardKindled(combat)
    ? KINDLING_BONUS + (run.relics.includes('cinderCrown') ? 3 : 0) : 0) + (card.retainBonus || 0);
  const dagger = def.type === 'attack' && !combat.firstAttackDone && run.relics.includes('glassDagger') ? 6 : 0;
  let total = 0;
  for (const effect of def.effects) {
    if (effect.deal !== undefined) {
      const times = effect.times || 1;
      for (let hit = 0; hit < times; hit += 1) {
        total += attackDamage(effect.deal + (hit === 0 ? bonus + dagger : 0), combat.statuses, enemy.statuses);
      }
    }
    if (effect.dealAll !== undefined) {
      total += attackDamage(effect.dealAll + bonus + dagger, combat.statuses, enemy.statuses);
    }
    if (effect.dealPlusSmolder) {
      const [base, per] = effect.dealPlusSmolder;
      total += attackDamage(base + bonus + dagger + per * enemy.statuses.smolder, combat.statuses, enemy.statuses);
    }
  }
  const throughBlock = Math.max(0, total - enemy.block);
  return { damage: total, throughBlock, lethal: throughBlock >= enemy.hp && total > 0 };
}

/** Drink the flask at `index` on the belt: free, instant, gone. True when drunk. */
export function useFlask(run, combat, index) {
  const id = run.flasks?.[index];
  if (!id || !combat || combat.over || !FLASK_LIBRARY[id]) return false;
  run.flasks.splice(index, 1);
  combat.events.push({ type: 'flask', kind: id });
  if (id === 'emberTonic') {
    combat.events.push({ type: 'heal', who: 'player', amount: heal(run, 12) });
  } else if (id === 'bellowsFlask') {
    combat.energy += 1;
    drawCards(run, combat, 2);
  } else if (id === 'ironDraught') {
    gainBlock(run, combat, 'player', 14);
  } else if (id === 'firebomb') {
    for (const enemy of combat.enemies.filter((e) => e.alive)) {
      damageEnemy(run, combat, enemy, 12, false);
      if (enemy.alive) addStatus(combat, enemy, 'smolder', 2);
    }
  }
  checkCombatEnd(run, combat);
  return true;
}

/**
 * Play the hand card at `handIndex` at the enemy at `targetIndex` (for cards that
 * need one). Returns true when the card was played.
 */
export function playCard(run, combat, handIndex, targetIndex = -1) {
  const card = combat.hand[handIndex];
  if (!card || !playable(combat, card)) return false;
  const def = cardDef(card);
  const target = def.target === 'enemy' ? combat.enemies[targetIndex] : null;
  if (def.target === 'enemy' && (!target || !target.alive)) return false;

  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  run.stats.cardsPlayed += 1;
  combat.cardsThisTurn += 1;
  const kindled = nextCardKindled(combat);
  const bonus = kindled ? KINDLING_BONUS + (run.relics.includes('cinderCrown') ? 3 : 0) : 0;
  if (kindled) {
    combat.kindledCount += 1;
    combat.kindling = 0;
    combat.events.push({ type: 'kindled', who: 'player', amount: bonus });
  } else {
    combat.kindling += 1;
  }
  combat.events.push({ type: 'play', cardId: card.id, kindled });

  const grown = card.retainBonus || 0;
  card.retainBonus = 0;
  for (const effect of def.effects) applyEffect(run, combat, def, effect, target, bonus, grown);

  if (def.type === 'power' || def.exhaust) combat.exhaustPile.push(card);
  else combat.discardPile.push(card);
  checkCombatEnd(run, combat);
  return true;
}

function applyEffect(run, combat, def, effect, target, bonus = 0, grown = 0) {
  const living = () => combat.enemies.filter((enemy) => enemy.alive);
  if (effect.deal !== undefined) {
    const times = effect.times || 1;
    for (let hit = 0; hit < times && target.alive; hit += 1) {
      let amount = effect.deal + (hit === 0 ? bonus + grown : 0);
      if (def.type === 'attack' && !combat.firstAttackDone && run.relics.includes('glassDagger')) amount += 6;
      damageEnemy(run, combat, target, amount, true);
    }
    if (def.type === 'attack') combat.firstAttackDone = true;
  }
  if (effect.dealAll !== undefined) {
    let amount = effect.dealAll + bonus;
    if (!combat.firstAttackDone && run.relics.includes('glassDagger')) amount += 6;
    for (const enemy of living()) damageEnemy(run, combat, enemy, amount, true);
    combat.firstAttackDone = true;
  }
  if (effect.dealPlusSmolder) {
    const [base, per] = effect.dealPlusSmolder;
    let amount = base + bonus + grown + per * target.statuses.smolder;
    if (!combat.firstAttackDone && run.relics.includes('glassDagger')) amount += 6;
    damageEnemy(run, combat, target, amount, true);
    combat.firstAttackDone = true;
  }
  if (effect.block) gainBlock(run, combat, 'player', effect.block + bonus);
  if (effect.draw) drawCards(run, combat, effect.draw + (bonus > 0 && !effect.deal && !effect.block ? 1 : 0));
  if (effect.energy) combat.energy += effect.energy;
  if (effect.kindling) {
    combat.kindling = Math.min(KINDLING_CYCLE - 1, combat.kindling + effect.kindling);
    combat.events.push({ type: 'status', who: 'player', kind: 'kindling', amount: effect.kindling });
  }
  if (effect.heal) {
    const healed = heal(run, effect.heal + bonus);
    combat.events.push({ type: 'heal', who: 'player', amount: healed });
  }
  if (effect.smolder && target) addStatus(combat, target, 'smolder', effect.smolder);
  if (effect.smolderAll) for (const enemy of living()) addStatus(combat, enemy, 'smolder', effect.smolderAll);
  if (effect.exposed && target) addStatus(combat, target, 'exposed', effect.exposed);
  if (effect.exposedAll) for (const enemy of living()) addStatus(combat, enemy, 'exposed', effect.exposedAll);
  if (effect.dousedAll) for (const enemy of living()) addStatus(combat, enemy, 'doused', effect.dousedAll);
  if (effect.fury) {
    combat.statuses.fury += effect.fury;
    combat.events.push({ type: 'status', who: 'player', kind: 'fury', amount: effect.fury });
  }
  if (effect.power) {
    combat.powers[effect.power] += effect.amount;
    combat.events.push({ type: 'power', kind: effect.power, amount: effect.amount });
  }
}

function addStatus(combat, enemy, kind, amount) {
  enemy.statuses[kind] += amount;
  combat.events.push({ type: 'status', who: combat.enemies.indexOf(enemy), kind, amount });
}

/** End the knight's turn; the enemies burn, act on their intents, and re-intend. */
export function endTurn(run, combat) {
  if (combat.over) return;
  const retained = [];
  for (const card of combat.hand) {
    const def = cardDef(card);
    if (def.ethereal) combat.exhaustPile.push(card);
    else if (def.retain) {
      if (def.grows) card.retainBonus = (card.retainBonus || 0) + def.grows;
      retained.push(card);
    } else combat.discardPile.push(card);
  }
  combat.hand = retained;
  if (combat.statuses.exposed > 0) combat.statuses.exposed -= 1;
  if (combat.statuses.doused > 0) combat.statuses.doused -= 1;
  combat.events.push({ type: 'turnEnd' });

  const acting = combat.enemies.filter((enemy) => enemy.alive);
  for (const enemy of acting) {
    if (combat.over) return;
    if (!enemy.alive) continue;
    enemy.block = 0;
    if (enemy.statuses.smolder > 0) {
      const burn = enemy.statuses.smolder;
      enemy.statuses.smolder -= 1;
      combat.events.push({ type: 'burn', who: combat.enemies.indexOf(enemy), amount: burn });
      damageEnemy(run, combat, enemy, burn, false);
      if (!enemy.alive || combat.over) continue;
    }
    executeIntent(run, combat, enemy);
    enemy.turn += 1;
    if (enemy.statuses.exposed > 0) enemy.statuses.exposed -= 1;
    if (enemy.statuses.doused > 0) enemy.statuses.doused -= 1;
    if (enemy.alive) chooseIntent(run, combat, enemy);
  }
  if (!combat.over) startPlayerTurn(run, combat);
}

function executeIntent(run, combat, enemy) {
  const move = enemy.intent;
  if (!move) return;
  combat.events.push({ type: 'enemyAct', who: combat.enemies.indexOf(enemy), kind: move.kind });
  switch (move.kind) {
    case 'attack': {
      const times = move.times || 1;
      for (let hit = 0; hit < times && !combat.over; hit += 1) {
        damagePlayer(run, combat, move.amount, true, enemy);
      }
      break;
    }
    case 'block':
    case 'guard':
      gainBlock(run, combat, enemy, move.amount);
      break;
    case 'buff':
      enemy.statuses.fury += move.amount;
      combat.events.push({ type: 'status', who: combat.enemies.indexOf(enemy), kind: 'fury', amount: move.amount });
      break;
    case 'douse':
      combat.statuses.doused += move.amount;
      combat.events.push({ type: 'status', who: 'player', kind: 'doused', amount: move.amount });
      break;
    case 'smolder':
      combat.statuses.smolder += move.amount;
      combat.events.push({ type: 'status', who: 'player', kind: 'smolder', amount: move.amount });
      break;
    case 'soot':
      for (let i = 0; i < move.amount; i += 1) combat.discardPile.push(makeCard('soot'));
      combat.events.push({ type: 'soot', amount: move.amount });
      break;
    case 'summon': {
      if (combat.enemies.filter((e) => e.alive).length < 3) {
        const imp = makeEnemy(run.rng, 'ashImp', combat.row);
        chooseIntent(run, combat, imp);
        combat.enemies.push(imp);
        combat.events.push({ type: 'summon', who: combat.enemies.length - 1 });
      } else {
        enemy.statuses.fury += 2;
      }
      break;
    }
    default:
      break;
  }
}

/** Drain the events since the last call, for sound and floating numbers. */
export function takeEvents(combat) {
  const events = combat.events;
  combat.events = [];
  return events;
}
