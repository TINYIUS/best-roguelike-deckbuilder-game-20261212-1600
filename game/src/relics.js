// Relics: lasting treasures of the climb. combat.js and state.js ask each relic at
// the hook points named here; a relic with no hook for a moment simply sits in the
// top bar and glows.

export const RELIC_LIBRARY = {
  emberCharm: {
    name: 'Ember Charm', art: 'charm',
    text: 'Gain 1 extra Energy on the first turn of each combat.',
  },
  ironLantern: {
    name: 'Iron Lantern', art: 'lantern',
    text: 'Heal 3 HP after each combat.',
  },
  glassDagger: {
    name: 'Glass Dagger', art: 'dagger',
    text: 'Your first Attack each combat deals 6 extra damage.',
  },
  ashwoodShield: {
    name: 'Ashwood Shield', art: 'shield',
    text: 'Start each combat with 8 Block.',
  },
  cinderBoots: {
    name: 'Cinder Boots', art: 'boots',
    text: 'Draw 1 extra card on the first turn of each combat.',
  },
  smolderingEye: {
    name: 'Smoldering Eye', art: 'eye',
    text: 'Enemies start each combat with 2 Smolder.',
  },
  gildedCoal: {
    name: 'Gilded Coal', art: 'coal',
    text: 'Gain 40 gold when you take this. Shops cost 20% less.',
  },
  heartwoodEmber: {
    name: 'Heartwood Ember', art: 'heart',
    text: 'Raise max HP by 10 and heal 10 when you take this.',
  },
  whetstone: {
    name: 'Whetstone', art: 'stone',
    text: 'Start each combat with 1 Fury.',
  },
  phoenixFeather: {
    name: 'Phoenix Feather', art: 'feather',
    text: 'The first time you would die, revive at 30% HP instead.',
  },
  bellowsHeart: {
    name: 'Bellows Heart', art: 'bellows',
    text: 'Start each turn with Kindling stoked: your 2nd card is empowered.',
  },
  cinderCrown: {
    name: 'Cinder Crown', art: 'crown',
    text: 'Kindled cards gain +3 more damage, Block and healing.',
  },
};

/** Relic ids the knight does not own yet, in library order. */
export function unownedRelics(run) {
  return Object.keys(RELIC_LIBRARY).filter((id) => !run.relics.includes(id));
}
