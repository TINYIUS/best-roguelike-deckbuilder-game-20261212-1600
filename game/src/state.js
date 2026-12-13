// One climb of the spire: the knight, the deck, the gold, the relics and the map,
// plus the small rules that change them between rooms. Combat lives in combat.js;
// this file is everything that persists from room to room.

import { CARD_LIBRARY, DRAFT_POOL, makeCard } from './cards.js';
import { generateMap } from './map.js';
import { makeRng, pick, randInt, roll, sample } from './rng.js';
import { unownedRelics } from './relics.js';

/** A fresh run from a seed: same seed, same spire, same offers. */
export function newRun(seed) {
  const rng = makeRng(seed);
  const deck = [];
  for (let i = 0; i < 4; i += 1) deck.push(makeCard('emberSlash'));
  for (let i = 0; i < 4; i += 1) deck.push(makeCard('ashenGuard'));
  deck.push(makeCard('kindle'));
  deck.push(makeCard('kindle'));
  return {
    seed, rng,
    hp: 76, maxHp: 76, gold: 75,
    deck, relics: [], featherUsed: false,
    flasks: ['emberTonic', 'bellowsFlask'],
    map: generateMap(rng),
    currentNodeId: null, floor: 0,
    screen: 'title', combat: null, reward: null, shop: null, event: null,
    stats: { kills: 0, cardsPlayed: 0, turns: 0, roomsCleared: 0 },
    over: null,
  };
}

/** Heal, never past max HP. Returns the amount actually healed. */
export function heal(run, amount) {
  const healed = Math.min(amount, run.maxHp - run.hp);
  run.hp += healed;
  return healed;
}

/**
 * Hurt the knight outside combat (events, traps). The Phoenix Feather catches the
 * first death. Returns true when the run ends.
 */
export function hurtOutsideCombat(run, amount) {
  run.hp -= amount;
  if (run.hp > 0) return false;
  if (run.relics.includes('phoenixFeather') && !run.featherUsed) {
    run.featherUsed = true;
    run.hp = Math.ceil(run.maxHp * 0.3);
    return false;
  }
  run.hp = 0;
  run.over = 'defeat';
  return true;
}

/** Take a relic, applying the ones that pay out on the spot. */
export function gainRelic(run, relicId) {
  if (run.relics.includes(relicId)) return;
  run.relics.push(relicId);
  if (relicId === 'gildedCoal') run.gold += 40;
  if (relicId === 'heartwoodEmber') {
    run.maxHp += 10;
    heal(run, 10);
  }
}

/** Flasks: one-shot bottles on the belt, drunk mid-combat for free (keys Q/W/R).
 *  Elites and treasure refill the belt, up to three. combat.js pours them. */
export const FLASK_LIBRARY = {
  emberTonic: { name: 'Ember Tonic', art: 'flask', short: 'Heal 12', text: 'Heal 12 HP.' },
  bellowsFlask: { name: 'Bellows Flask', art: 'bellows', short: 'Energy + Draw', text: 'Gain 1 Energy. Draw 2 cards.' },
  firebomb: { name: 'Firebomb', art: 'bomb', short: '12 to ALL', text: 'Deal 12 damage to ALL enemies. Apply 2 Smolder to ALL.' },
  ironDraught: { name: 'Iron Draught', art: 'ward', short: 'Block 14', text: 'Gain 14 Block.' },
};

/** Add a random flask if the belt has room. Returns its id, or null when full. */
export function gainFlask(run) {
  if (!run.flasks) run.flasks = [];
  if (run.flasks.length >= 3) return null;
  const id = pick(run.rng, Object.keys(FLASK_LIBRARY));
  run.flasks.push(id);
  return id;
}

/** Deck composition for the map/reward panels: how the build leans. */
export function deckComposition(run) {
  const counts = { attack: 0, skill: 0, power: 0 };
  for (const card of run.deck) {
    const type = CARD_LIBRARY[card.id]?.type;
    counts[type === 'attack' || type === 'power' ? type : 'skill'] += 1;
  }
  return counts;
}

/** A relic the knight does not own, or null when the shelf is empty. */
export function randomRelic(run) {
  const pool = unownedRelics(run);
  return pool.length === 0 ? null : pick(run.rng, pool);
}

function draftRarity(run, elite) {
  const rollValue = run.rng();
  if (rollValue < (elite ? 0.35 : 0.12)) return 'rare';
  if (rollValue < (elite ? 0.75 : 0.45)) return 'uncommon';
  return 'common';
}

/** `count` distinct cards offered after a fight or in a shop. */
export function draftChoices(run, count, elite = false) {
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard < 60) {
    guard += 1;
    const id = pick(run.rng, DRAFT_POOL[draftRarity(run, elite)]);
    if (!chosen.includes(id)) chosen.push(id);
  }
  return chosen.map((id) => makeCard(id));
}

/** Gold a won room pays out. */
export function goldReward(run, kind) {
  if (kind === 'elite') return randInt(run.rng, 34, 46);
  if (kind === 'boss') return 0;
  return randInt(run.rng, 16, 30);
}

/** Shop prices, softened by the Gilded Coal. */
export function shopPrice(run, base) {
  return run.relics.includes('gildedCoal') ? Math.round(base * 0.8) : base;
}

/** Stock a shop: four cards, a relic if any remain, and the card-removal service. */
export function stockShop(run) {
  const cards = draftChoices(run, 4).map((card) => ({
    card,
    price: shopPrice(run, cardPrice(card)),
    sold: false,
  }));
  const relicId = randomRelic(run);
  return {
    cards,
    relic: relicId ? { id: relicId, price: shopPrice(run, 130), sold: false } : null,
    removalPrice: shopPrice(run, 60),
    removalUsed: false,
  };
}

function cardPrice(card) {
  const rarity = card.id && DRAFT_POOL.rare.includes(card.id) ? 'rare'
    : DRAFT_POOL.uncommon.includes(card.id) ? 'uncommon' : 'common';
  return rarity === 'rare' ? 125 : rarity === 'uncommon' ? 75 : 45;
}

/** Mystery-room encounters: a story, two doors, and what each door does. */
export const EVENTS = [
  {
    id: 'ashenShrine', title: 'The Ashen Shrine',
    text: 'A shrine of fused coins glows in the stairwell. An inscription reads: "Leave blood, take fire."',
    choices: [
      { label: 'Offer blood: lose 7 HP, gain a relic', apply(run) { const died = hurtOutsideCombat(run, 7); const relic = randomRelic(run); if (relic) gainRelic(run, relic); return { died, message: relic ? 'The shrine exhales. A relic settles into your pack.' : 'The shrine exhales, but its shelf is bare.' }; } },
      { label: 'Walk away', apply() { return { died: false, message: 'You climb on, unburned.' }; } },
    ],
  },
  {
    id: 'coalsmith', title: 'The Coalsmith',
    text: 'A smith with ember eyes tends a portable forge. "One card, reforged. Or sell me your luck for coin."',
    choices: [
      { label: 'Reforge: upgrade a random card', apply(run) { const plain = run.deck.filter((card) => !card.upgraded); if (plain.length > 0) pick(run.rng, plain).upgraded = true; return { died: false, message: 'Sparks fly. A card comes back sharper.' }; } },
      { label: 'Sell luck: gain 45 gold', apply(run) { run.gold += 45; return { died: false, message: 'The smith grins and counts out warm coins.' }; } },
    ],
  },
  {
    id: 'emberPool', title: 'The Ember Pool',
    text: 'A pool of slow lava laps at a stone basin. Bathing in it is said to knit wounds — or cook the careless.',
    choices: [
      { label: 'Bathe: heal 18 HP', apply(run) { heal(run, 18); return { died: false, message: 'Warmth seeps into your bones. You feel mended.' }; } },
      { label: 'Drink deep: +6 max HP, lose 6 HP', apply(run) { run.maxHp += 6; const died = hurtOutsideCombat(run, 6); return { died, message: 'It burns going down. Something in you hardens.' }; } },
    ],
  },
  {
    id: 'forgottenPack', title: 'The Forgotten Pack',
    text: 'A climber\'s pack hangs from a nail, its owner long ash. Inside: coin, and something wrapped in oilcloth.',
    choices: [
      { label: 'Take the coin: gain 55 gold', apply(run) { run.gold += 55; return { died: false, message: 'You pocket the coins and say a quiet thanks.' }; } },
      { label: 'Unwrap the oilcloth: gain a card', apply(run) { const card = draftChoices(run, 1, true)[0]; run.deck.push(card); return { died: false, message: 'A card, still warm. It joins your deck.' }; } },
    ],
  },
];

/** Pick this run's next mystery. */
export function randomEvent(run) {
  return pick(run.rng, EVENTS);
}

/** Cards in the deck that can still be upgraded. */
export function upgradeableCards(run) {
  return run.deck.filter((card) => !card.upgraded && card.id !== 'soot');
}

/** A sample of the deck for display, sorted by name. */
export function deckSummary(run) {
  return run.deck.slice().sort((a, b) => a.id.localeCompare(b.id));
}

export { sample };
