// Screenshot scenes behind ?shot=cover|map|reward|boss. Each one builds a real run
// with the game's own functions and walks it to a representative moment — a mid-climb
// fight, the map half-climbed, a draft after an elite, the boss door open — so the
// frame is the game as it truly looks, and the same seed always gives the same frame.

import { makeCard } from './cards.js';
import { startCombat } from './combat.js';
import { makeEnemy } from './enemies.js';
import { nodeById } from './map.js';
import { gainRelic } from './state.js';

/** Give the knight a drafted mid-climb deck, relics and scars. */
function dressMidClimb(run) {
  run.deck.push(
    makeCard('wildfire', true), makeCard('cinderNova'), makeCard('obsidianSkin'),
    makeCard('twinFangs'), makeCard('smokeVeil', true), makeCard('forgeBlessing'),
    makeCard('lastLantern'), makeCard('heatMirage'), makeCard('cinderChain'),
    makeCard('kindledSurge'), makeCard('chainPyre'),
  );
  gainRelic(run, 'emberCharm');
  gainRelic(run, 'ironLantern');
  gainRelic(run, 'smolderingEye');
  gainRelic(run, 'bellowsHeart');
  run.hp = 58;
  run.gold = 137;
  run.floor = 6;
  run.stats.kills = 11;
}

/** Stage the named scene on a fresh run and return any floating text to show. */
export function stageShot(name, run, ui = {}) {
  if (name === 'map') return stageMap(run);
  if (name === 'reward') return stageReward(run);
  if (name === 'boss') return stageBoss(run);
  return stageCover(run, ui);
}

function stageCover(run, ui) {
  dressMidClimb(run);
  const combat = startCombat(run, 'battle', 5);
  combat.enemies = [makeEnemy(run.rng, 'kilnGolem', 5), makeEnemy(run.rng, 'sootWraith', 5)];
  const [golem, wraith] = combat.enemies;
  golem.hp = 27;
  golem.block = 10;
  golem.statuses.smolder = 4;
  golem.statuses.exposed = 1;
  golem.intent = { kind: 'attack', amount: 11 };
  wraith.hp = 15;
  wraith.intent = { kind: 'douse', amount: 1 };
  combat.hand = [
    makeCard('cinderChain'), makeCard('wildfire', true), makeCard('ashenGuard'),
    makeCard('cinderNova'), makeCard('emberDance'),
  ];
  combat.drawPile = combat.drawPile.slice(0, 9);
  combat.discardPile = [makeCard('twinFangs'), makeCard('kindle'), makeCard('smokeVeil', true)];
  combat.exhaustPile = [makeCard('kindledSurge')];
  ui.selectedCard = 1; // Wildfire+ raised, forecast chips live on both enemies
  combat.energy = 2;
  combat.block = 9;
  combat.kindling = 2;
  combat.cardsThisTurn = 2;
  combat.statuses.fury = 2;
  combat.powers.obsidian = 4;
  combat.turn = 3;
  run.screen = 'combat';
  return [{ anchor: 'player', text: '+9 Block', kind: 'block' }];
}

function stageMap(run) {
  dressMidClimb(run);
  run.hp = 61;
  run.gold = 88;
  run.floor = 5;
  let node = run.map.rows[0][1];
  for (let step = 0; step < 5; step += 1) {
    node.visited = true;
    run.currentNodeId = node.id;
    const nextId = node.next[Math.min(step % 2, node.next.length - 1)];
    node = nodeById(run.map, nextId);
  }
  run.screen = 'map';
  return [];
}

function stageReward(run) {
  dressMidClimb(run);
  run.floor = 5;
  run.screen = 'reward';
  run.flasks = ['emberTonic', 'bellowsFlask', 'firebomb'];
  run.reward = {
    kind: 'elite',
    gold: 34,
    relicId: 'glassDagger',
    flaskId: 'firebomb',
    choices: [makeCard('phoenixDive'), makeCard('crownOfCinders'), makeCard('glasswing', true)],
  };
  return [];
}

function stageBoss(run) {
  dressMidClimb(run);
  run.hp = 38;
  run.floor = 9;
  run.deck.push(makeCard('phoenixDive'), makeCard('ashenTitan'), makeCard('secondDawn'));
  gainRelic(run, 'phoenixFeather');
  const combat = startCombat(run, 'boss', 8);
  const boss = combat.enemies[0];
  boss.hp = 96;
  boss.statuses.smolder = 6;
  boss.statuses.fury = 2;
  boss.intent = { kind: 'attack', amount: 15 };
  const imp = makeEnemy(run.rng, 'ashImp', 8);
  imp.hp = 12;
  imp.intent = { kind: 'attack', amount: 6 };
  combat.enemies.push(imp);
  const glasswing = makeCard('glasswing');
  glasswing.retainBonus = 6; // held two turns: the Retain payoff, on show
  combat.hand = [
    makeCard('emberDance'), makeCard('phoenixDive'), makeCard('wildfire', true),
    makeCard('secondWind'), glasswing,
  ];
  combat.exhaustPile = [makeCard('lastLantern'), makeCard('secondDawn')];
  combat.drawPile = combat.drawPile.slice(0, 12);
  combat.discardPile = [makeCard('cinderNova'), makeCard('kindle'), makeCard('soot')];
  combat.energy = 3;
  combat.block = 5;
  combat.kindling = 2;
  combat.cardsThisTurn = 2;
  combat.statuses.fury = 3;
  combat.powers.titan = 7;
  combat.powers.obsidian = 4;
  combat.powers.crown = 1;
  combat.turn = 5;
  run.screen = 'combat';
  return [{ anchor: 'enemy-0', text: '-18', kind: 'damage' }];
}
