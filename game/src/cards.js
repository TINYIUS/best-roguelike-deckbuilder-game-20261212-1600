// The card library of Emberfall: every card the Cinder Knight can draft, as data.
// combat.js interprets the effect lists; render.js draws the frames. A card in a deck
// is an instance { uid, id, upgraded } pointing at one of these definitions.
//
// Effect words combat.js understands:
//   deal / dealAll      attack damage (times: hits), scaled by Fury, Doused, Exposed
//   dealPlusSmolder     [base, per] damage that grows with the target's Smolder
//   block               block for the knight
//   draw / energy / heal
//   smolder / smolderAll, exposed, doused / dousedAll   status stacks
//   fury                permanent +damage on attacks this combat
//   power               a lasting power: 'obsidian' | 'titan' | 'kiln'
//   kindling            stoke the Kindling meter toward an empowered next card
//
// Kindling (combat.js): the 3rd card each turn is empowered (+4 damage/Block/heal,
// or +1 draw on a pure draw card), so cheap setup cards are combo pieces.
// Retain cards stay in hand at end of turn instead of discarding: hold a big Block
// for the turn an intent turns ugly, or let Glasswing grow while it waits.

export const CARD_LIBRARY = {
  // --- the starting deck -------------------------------------------------
  emberSlash: {
    name: 'Ember Slash', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', art: 'slash',
    text: 'Deal 6 damage.', effects: [{ deal: 6 }],
    upgradedText: 'Deal 9 damage.', upgradedEffects: [{ deal: 9 }],
  },
  ashenGuard: {
    name: 'Ashen Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self', art: 'shield',
    text: 'Gain 5 Block.', effects: [{ block: 5 }],
    upgradedText: 'Gain 8 Block.', upgradedEffects: [{ block: 8 }],
  },
  kindle: {
    name: 'Kindle', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', art: 'kindle',
    text: 'Deal 4 damage. Apply 2 Smolder.', effects: [{ deal: 4 }, { smolder: 2 }],
    upgradedText: 'Deal 6 damage. Apply 3 Smolder.', upgradedEffects: [{ deal: 6 }, { smolder: 3 }],
  },

  // --- common ------------------------------------------------------------
  flareLash: {
    name: 'Flare Lash', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'lash',
    text: 'Deal 8 damage.', effects: [{ deal: 8 }],
    upgradedText: 'Deal 11 damage.', upgradedEffects: [{ deal: 11 }],
  },
  twinFangs: {
    name: 'Twin Fangs', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'fangs',
    text: 'Deal 4 damage twice.', effects: [{ deal: 4, times: 2 }],
    upgradedText: 'Deal 5 damage twice.', upgradedEffects: [{ deal: 5, times: 2 }],
  },
  smokeVeil: {
    name: 'Smoke Veil', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'smoke',
    text: 'Gain 7 Block.', effects: [{ block: 7 }],
    upgradedText: 'Gain 10 Block.', upgradedEffects: [{ block: 10 }],
  },
  cinderStep: {
    name: 'Cinder Step', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'step',
    text: 'Gain 4 Block. Draw 1 card.', effects: [{ block: 4 }, { draw: 1 }],
    upgradedText: 'Gain 6 Block. Draw 1 card.', upgradedEffects: [{ block: 6 }, { draw: 1 }],
  },
  sparkVolley: {
    name: 'Spark Volley', cost: 2, type: 'attack', rarity: 'common', target: 'all', art: 'volley',
    text: 'Deal 6 damage to ALL enemies.', effects: [{ dealAll: 6 }],
    upgradedText: 'Deal 9 damage to ALL enemies.', upgradedEffects: [{ dealAll: 9 }],
  },
  bellowsBreath: {
    name: 'Bellows Breath', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'bellows',
    text: 'Draw 2 cards.', effects: [{ draw: 2 }],
    upgradedText: 'Draw 3 cards.', upgradedEffects: [{ draw: 3 }],
  },
  charcoalFeast: {
    name: 'Charcoal Feast', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'feast', exhaust: true,
    text: 'Heal 5 HP. Exhaust.', effects: [{ heal: 5 }],
    upgradedText: 'Heal 8 HP. Exhaust.', upgradedEffects: [{ heal: 8 }],
  },
  scorchedEarth: {
    name: 'Scorched Earth', cost: 2, type: 'skill', rarity: 'common', target: 'all', art: 'scorch',
    text: 'Apply 3 Smolder to ALL enemies.', effects: [{ smolderAll: 3 }],
    upgradedText: 'Apply 4 Smolder to ALL enemies.', upgradedEffects: [{ smolderAll: 4 }],
  },
  emberWard: {
    name: 'Ember Ward', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'ward',
    text: 'Gain 6 Block. Apply 1 Exposed to ALL enemies.', effects: [{ block: 6 }, { exposedAll: 1 }],
    upgradedText: 'Gain 8 Block. Apply 1 Exposed to ALL enemies.', upgradedEffects: [{ block: 8 }, { exposedAll: 1 }],
  },
  lastLantern: {
    name: 'Last Lantern', cost: 0, type: 'skill', rarity: 'common', target: 'self', art: 'lantern', exhaust: true,
    text: 'Draw 2 cards. Exhaust.', effects: [{ draw: 2 }],
    upgradedText: 'Draw 3 cards. Exhaust.', upgradedEffects: [{ draw: 3 }],
  },
  cinderChain: {
    name: 'Cinder Chain', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'lash',
    text: 'Deal 5 damage. Draw 1 card.', effects: [{ deal: 5 }, { draw: 1 }],
    upgradedText: 'Deal 7 damage. Draw 1 card.', upgradedEffects: [{ deal: 7 }, { draw: 1 }],
  },
  emberDance: {
    name: 'Ember Dance', cost: 0, type: 'skill', rarity: 'common', target: 'self', art: 'wind',
    text: 'Gain 3 Block. Stoke Kindling.', effects: [{ block: 3 }, { kindling: 1 }],
    upgradedText: 'Gain 5 Block. Stoke Kindling.', upgradedEffects: [{ block: 5 }, { kindling: 1 }],
  },
  ashenMemory: {
    name: 'Ashen Memory', cost: 0, type: 'skill', rarity: 'common', target: 'self', art: 'smoke', retain: true,
    text: 'Retain. Draw 1 card. Stoke Kindling.', effects: [{ draw: 1 }, { kindling: 1 }],
    upgradedText: 'Retain. Draw 2 cards. Stoke Kindling.', upgradedEffects: [{ draw: 2 }, { kindling: 1 }],
  },

  // --- uncommon ----------------------------------------------------------
  wildfire: {
    name: 'Wildfire', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'wildfire',
    text: 'Deal 10 damage, +3 for each Smolder on the target.', effects: [{ dealPlusSmolder: [10, 3] }],
    upgradedText: 'Deal 13 damage, +4 for each Smolder on the target.', upgradedEffects: [{ dealPlusSmolder: [13, 4] }],
  },
  moltenRiposte: {
    name: 'Molten Riposte', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self', art: 'riposte',
    text: 'Gain 12 Block and 1 Fury.', effects: [{ block: 12 }, { fury: 1 }],
    upgradedText: 'Gain 15 Block and 1 Fury.', upgradedEffects: [{ block: 15 }, { fury: 1 }],
  },
  heatMirage: {
    name: 'Heat Mirage', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all', art: 'mirage',
    text: 'Apply 2 Doused to ALL enemies.', effects: [{ dousedAll: 2 }],
    upgradedText: 'Apply 3 Doused to ALL enemies.', upgradedEffects: [{ dousedAll: 3 }],
  },
  forgeBlessing: {
    name: 'Forge Blessing', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', art: 'forge',
    text: 'Gain 2 Fury.', effects: [{ fury: 2 }],
    upgradedText: 'Gain 3 Fury.', upgradedEffects: [{ fury: 3 }],
  },
  obsidianSkin: {
    name: 'Obsidian Skin', cost: 2, type: 'power', rarity: 'uncommon', target: 'self', art: 'obsidian',
    text: 'Power: at the start of your turn, gain 4 Block.', effects: [{ power: 'obsidian', amount: 4 }],
    upgradedText: 'Power: at the start of your turn, gain 6 Block.', upgradedEffects: [{ power: 'obsidian', amount: 6 }],
  },
  pyreHeart: {
    name: 'Pyre Heart', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', art: 'pyre',
    text: 'Power: gain 2 Fury now, and 1 Fury at the start of each turn.', effects: [{ fury: 2 }, { power: 'pyre', amount: 1 }],
    upgradedText: 'Power: gain 3 Fury now, and 1 Fury at the start of each turn.', upgradedEffects: [{ fury: 3 }, { power: 'pyre', amount: 1 }],
  },
  cinderNova: {
    name: 'Cinder Nova', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', art: 'nova',
    text: 'Deal 8 damage and apply 2 Smolder to ALL enemies.', effects: [{ dealAll: 8 }, { smolderAll: 2 }],
    upgradedText: 'Deal 11 damage and apply 3 Smolder to ALL enemies.', upgradedEffects: [{ dealAll: 11 }, { smolderAll: 3 }],
  },
  secondWind: {
    name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', art: 'wind',
    text: 'Gain 1 Energy. Draw 1 card.', effects: [{ energy: 1 }, { draw: 1 }],
    upgradedCost: 0,
    upgradedText: 'Gain 1 Energy. Draw 1 card.', upgradedEffects: [{ energy: 1 }, { draw: 1 }],
  },
  kindledSurge: {
    name: 'Kindled Surge', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', art: 'nova', exhaust: true,
    text: 'Draw 1 card. Stoke Kindling twice. Exhaust.', effects: [{ draw: 1 }, { kindling: 2 }],
    upgradedText: 'Draw 2 cards. Stoke Kindling twice. Exhaust.', upgradedEffects: [{ draw: 2 }, { kindling: 2 }],
  },
  chainPyre: {
    name: 'Chain Pyre', cost: 1, type: 'attack', rarity: 'uncommon', target: 'all', art: 'wildfire',
    text: 'Deal 5 damage to ALL enemies. Apply 1 Smolder to ALL.', effects: [{ dealAll: 5 }, { smolderAll: 1 }],
    upgradedText: 'Deal 7 damage to ALL enemies. Apply 2 Smolder to ALL.', upgradedEffects: [{ dealAll: 7 }, { smolderAll: 2 }],
  },
  glasswing: {
    name: 'Glasswing', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'feather', retain: true, grows: 3,
    text: 'Retain: +3 damage each turn held. Deal 7 damage.', effects: [{ deal: 7 }],
    upgradedText: 'Retain: +4 damage each turn held. Deal 9 damage.', upgradedEffects: [{ deal: 9 }], upgradedGrows: 4,
  },
  emberVault: {
    name: 'Ember Vault', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self', art: 'ward', retain: true,
    text: 'Retain. Gain 14 Block.', effects: [{ block: 14 }],
    upgradedText: 'Retain. Gain 18 Block.', upgradedEffects: [{ block: 18 }],
  },

  // --- rare --------------------------------------------------------------
  phoenixDive: {
    name: 'Phoenix Dive', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy', art: 'phoenix',
    text: 'Deal 24 damage. Heal 6 HP.', effects: [{ deal: 24 }, { heal: 6 }],
    upgradedText: 'Deal 32 damage. Heal 8 HP.', upgradedEffects: [{ deal: 32 }, { heal: 8 }],
  },
  ashenTitan: {
    name: 'Ashen Titan', cost: 2, type: 'power', rarity: 'rare', target: 'self', art: 'titan',
    text: 'Power: at the start of your turn, deal 7 damage to ALL enemies.', effects: [{ power: 'titan', amount: 7 }],
    upgradedText: 'Power: at the start of your turn, deal 10 damage to ALL enemies.', upgradedEffects: [{ power: 'titan', amount: 10 }],
  },
  heartOfTheKiln: {
    name: 'Heart of the Kiln', cost: 2, type: 'power', rarity: 'rare', target: 'self', art: 'kilnheart',
    text: 'Power: gain 1 extra Energy and draw 1 extra card each turn.', effects: [{ power: 'kiln', amount: 1 }],
    upgradedCost: 1,
    upgradedText: 'Power: gain 1 extra Energy and draw 1 extra card each turn.', upgradedEffects: [{ power: 'kiln', amount: 1 }],
  },
  secondDawn: {
    name: 'Second Dawn', cost: 1, type: 'skill', rarity: 'rare', target: 'self', art: 'dawn', exhaust: true,
    text: 'Heal 12 HP. Draw 2 cards. Exhaust.', effects: [{ heal: 12 }, { draw: 2 }],
    upgradedText: 'Heal 16 HP. Draw 2 cards. Exhaust.', upgradedEffects: [{ heal: 16 }, { draw: 2 }],
  },
  executionersBrand: {
    name: "Executioner's Brand", cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', art: 'brand',
    text: 'Deal 14 damage. Apply 3 Exposed.', effects: [{ deal: 14 }, { exposed: 3 }],
    upgradedText: 'Deal 18 damage. Apply 3 Exposed.', upgradedEffects: [{ deal: 18 }, { exposed: 3 }],
  },
  crownOfCinders: {
    name: 'Crown of Cinders', cost: 2, type: 'power', rarity: 'rare', target: 'self', art: 'crown',
    text: 'Power: start each turn with Kindling stoked. Gain 1 Fury.', effects: [{ fury: 1 }, { power: 'crown', amount: 1 }],
    upgradedText: 'Power: start each turn with Kindling stoked. Gain 2 Fury.', upgradedEffects: [{ fury: 2 }, { power: 'crown', amount: 1 }],
  },
  patientPyre: {
    name: 'Patient Pyre', cost: 1, type: 'skill', rarity: 'rare', target: 'self', art: 'pyre', retain: true,
    text: 'Retain. Gain 2 Energy. Draw 2 cards. Exhaust.', effects: [{ energy: 2 }, { draw: 2 }], exhaust: true,
    upgradedCost: 0,
    upgradedText: 'Retain. Gain 2 Energy. Draw 2 cards. Exhaust.', upgradedEffects: [{ energy: 2 }, { draw: 2 }],
  },

  // --- status clog -------------------------------------------------------
  soot: {
    name: 'Soot', cost: -1, type: 'status', rarity: 'status', target: 'none', art: 'soot', unplayable: true, ethereal: true,
    text: 'Unplayable. Ethereal: exhausts at end of turn.', effects: [],
    upgradedText: 'Unplayable. Ethereal: exhausts at end of turn.', upgradedEffects: [],
  },
};

/** Card ids a reward or shop can offer, by rarity. */
export const DRAFT_POOL = {
  common: ['flareLash', 'twinFangs', 'smokeVeil', 'cinderStep', 'sparkVolley', 'bellowsBreath', 'charcoalFeast', 'scorchedEarth', 'emberWard', 'lastLantern', 'cinderChain', 'emberDance', 'ashenMemory'],
  uncommon: ['wildfire', 'moltenRiposte', 'heatMirage', 'forgeBlessing', 'obsidianSkin', 'pyreHeart', 'cinderNova', 'secondWind', 'kindledSurge', 'chainPyre', 'glasswing', 'emberVault'],
  rare: ['phoenixDive', 'ashenTitan', 'heartOfTheKiln', 'secondDawn', 'executionersBrand', 'crownOfCinders', 'patientPyre'],
};

let nextUid = 1;

/** A fresh copy of a card for a deck. */
export function makeCard(id, upgraded = false) {
  const card = { uid: nextUid, id, upgraded, retainBonus: 0 };
  nextUid += 1;
  return card;
}

/** The definition of a card instance, with upgrade values folded in. */
export function cardDef(card) {
  const base = CARD_LIBRARY[card.id];
  if (!card.upgraded) return base;
  return {
    ...base,
    cost: base.upgradedCost ?? base.cost,
    text: base.upgradedText ?? base.text,
    effects: base.upgradedEffects ?? base.effects,
    grows: base.upgradedGrows ?? base.grows,
  };
}

/** Display name, with the upgrade mark. */
export function cardName(card) {
  return CARD_LIBRARY[card.id].name + (card.upgraded ? '+' : '');
}
