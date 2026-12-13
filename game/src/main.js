// Emberfall's conductor: boots the run, routes screens, turns clicks and keys into
// rules calls, and plays the events combat.js reports as sound and floating numbers.
// The rules live in combat.js/state.js/map.js; the drawing lives in render.js.

import { cardDef } from './cards.js';
import { endTurn, playCard, playable, startCombat, takeEvents, useFlask } from './combat.js';
import { nodeById } from './map.js';
import { renderApp } from './render.js';
import { stageShot } from './shots.js';
import {
  FLASK_LIBRARY, draftChoices, gainFlask, gainRelic, goldReward, heal, newRun, randomEvent, randomRelic, stockShop,
} from './state.js';
import { emberBurst, flashHit, floatText, shakeStage, startEmberRain } from './fx.js';
import { isMuted, sfx, toggleMute, wakeAudio } from './audio.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed')) || (shotName ? 20261212 : Math.floor(Math.random() * 1e9));

let run = newRun(seed);
const ui = { selectedCard: null, overlay: null, toast: null, busy: false };
let toastTimer = null;
let stagedFloats = [];

if (shotName) {
  stagedFloats = stageShot(shotName, run, ui);
  if (run.combat) run.combat.events = [];
  stage.classList.add('shot-mode');
}

function render() {
  renderApp(stage, run, ui, actions);
  for (const float of stagedFloats) {
    const anchor = stage.querySelector(`[data-anchor="${float.anchor}"]`);
    floatText(stage, anchor, float.text, float.kind);
  }
}

function toast(message) {
  ui.toast = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { ui.toast = null; render(); }, 3400);
}

function anchorFor(who) {
  return stage.querySelector(`[data-anchor="${who === 'player' ? 'player' : `enemy-${who}`}"]`);
}

/** Turn combat events into floating numbers, bursts, shakes and sounds. */
function playEvents() {
  if (!run.combat) return;
  for (const event of takeEvents(run.combat)) {
    const anchor = event.who !== undefined ? anchorFor(event.who) : null;
    switch (event.type) {
      case 'damage':
        if (event.amount > 0) floatText(stage, anchor, `-${event.amount}`, 'damage');
        else if (event.blocked > 0) floatText(stage, anchor, 'Blocked', 'block');
        flashHit(anchor);
        emberBurst(stage, anchor, event.amount >= 14 ? 22 : 12);
        if (event.who === 'player' && event.amount >= 10) { shakeStage(stage, 2); sfx('hurt'); }
        else if (event.amount >= 16) { shakeStage(stage, 2); sfx('bigHit'); }
        else if (event.amount > 0) { shakeStage(stage, 1); sfx(event.who === 'player' ? 'hurt' : 'hit'); }
        else sfx('block');
        break;
      case 'burn':
        floatText(stage, anchor, `-${event.amount} burn`, 'burn');
        emberBurst(stage, anchor, 10);
        sfx('hit');
        break;
      case 'block':
        if (event.amount > 0) floatText(stage, anchor, `+${event.amount} Block`, 'block');
        sfx('block');
        break;
      case 'heal':
        if (event.amount > 0) floatText(stage, anchor, `+${event.amount} HP`, 'heal');
        sfx('heal');
        break;
      case 'status':
        floatText(stage, anchor, `${event.kind[0].toUpperCase()}${event.kind.slice(1)} +${event.amount}`, 'status');
        break;
      case 'power':
        floatText(stage, anchorFor('player'), 'Power!', 'status');
        sfx('draft');
        break;
      case 'kindled':
        floatText(stage, anchorFor('player'), `KINDLED +${event.amount}!`, 'status');
        emberBurst(stage, anchorFor('player'), 18);
        sfx('bigHit');
        break;
      case 'death':
        emberBurst(stage, anchor, 30);
        shakeStage(stage, 2);
        sfx('death');
        break;
      case 'flask': floatText(stage, anchorFor('player'), FLASK_LIBRARY[event.kind].name, 'status'); sfx('heal'); break;
      case 'play': sfx('play'); break;
      case 'draw': sfx('draw'); break;
      case 'soot': toast('Soot clogs your discard pile.'); sfx('hurt'); break;
      case 'summon': toast('The Kilnheart calls an Ash Imp!'); sfx('death'); break;
      case 'revive': toast('The Phoenix Feather burns — you rise again!'); sfx('heal'); break;
      case 'victory': sfx('victory'); break;
      case 'defeat': sfx('defeat'); break;
      default: break;
    }
  }
}

/** After any combat action: draw, play the events, and move on if the fight ended. */
function afterCombatAction() {
  ui.selectedCard = null;
  render();
  playEvents();
  const combat = run.combat;
  if (!combat || !combat.over || ui.busy) return;
  ui.busy = true;
  setTimeout(() => {
    ui.busy = false;
    if (combat.over === 'lost') {
      run.screen = 'defeat';
    } else if (combat.kind === 'boss') {
      run.over = 'victory';
      run.screen = 'victory';
    } else {
      if (run.relics.includes('ironLantern')) heal(run, 3);
      const gold = goldReward(run, combat.kind);
      run.gold += gold;
      const relicId = combat.kind === 'elite' ? randomRelic(run) : null;
      if (relicId) gainRelic(run, relicId);
      const flaskId = combat.kind === 'elite' ? gainFlask(run) : null;
      run.reward = {
        kind: combat.kind, gold, relicId, flaskId,
        choices: draftChoices(run, 3, combat.kind === 'elite'),
      };
      run.stats.roomsCleared += 1;
      run.screen = 'reward';
      sfx('coin');
    }
    run.combat = null;
    render();
  }, combat.over === 'won' ? 950 : 1400);
}

function enterRoom(node) {
  run.currentNodeId = node.id;
  node.visited = true;
  run.floor = node.row + 1;
  ui.selectedCard = null;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(run, node.kind, node.row);
    run.screen = 'combat';
    if (run.stats.roomsCleared === 0 && node.row === 0) {
      toast('Click an Attack, then an enemy. Your 3rd card each turn is KINDLED +4 — sequence cheap cards first!');
    }
    render();
    playEvents();
  } else if (node.kind === 'shop') {
    run.shop = stockShop(run);
    run.screen = 'shop';
    render();
  } else if (node.kind === 'rest') {
    run.screen = 'rest';
    render();
  } else if (node.kind === 'event') {
    run.event = randomEvent(run);
    run.screen = 'event';
    render();
  } else if (node.kind === 'treasure') {
    const gold = 40 + Math.floor(run.rng() * 30);
    run.gold += gold;
    const relicId = randomRelic(run);
    if (relicId) gainRelic(run, relicId);
    run.reward = { kind: 'treasure', gold, relicId, choices: [] };
    run.screen = 'treasure';
    sfx('coin');
    render();
  }
}

const actions = {
  beginRun() {
    wakeAudio();
    run = newRun(Math.floor(Math.random() * 1e9));
    ui.selectedCard = null;
    ui.overlay = null;
    ui.toast = null;
    stagedFloats = [];
    run.screen = 'map';
    sfx('draft');
    render();
  },
  enterNode(id) {
    if (ui.busy) return;
    wakeAudio();
    sfx('click');
    enterRoom(nodeById(run.map, id));
  },
  clickCard(index) {
    const combat = run.combat;
    if (!combat || ui.busy) return;
    wakeAudio();
    const card = combat.hand[index];
    if (!card || !playable(combat, card)) { sfx('click'); return; }
    if (cardDef(card).target === 'enemy') {
      ui.selectedCard = ui.selectedCard === index ? null : index;
      sfx('click');
      render();
      return;
    }
    playCard(run, combat, index);
    afterCombatAction();
  },
  clickEnemy(index) {
    const combat = run.combat;
    if (!combat || ui.busy || ui.selectedCard === null) return;
    wakeAudio();
    playCard(run, combat, ui.selectedCard, index);
    afterCombatAction();
  },
  useFlask(index) {
    const combat = run.combat;
    if (!combat || ui.busy) return;
    wakeAudio();
    if (useFlask(run, combat, index)) afterCombatAction();
    else sfx('click');
  },
  endTurn() {
    const combat = run.combat;
    if (!combat || ui.busy || combat.over) return;
    wakeAudio();
    sfx('turn');
    endTurn(run, combat);
    afterCombatAction();
  },
  chooseReward(uid) {
    const choice = run.reward.choices.find((card) => card.uid === uid);
    if (choice) {
      run.deck.push(choice);
      toast(`Added to your deck (${run.deck.length} cards).`);
      sfx('draft');
    }
    run.reward = null;
    run.screen = 'map';
    render();
  },
  buyCard(index) {
    const offer = run.shop.cards[index];
    if (offer.sold || run.gold < offer.price) { sfx('click'); return; }
    run.gold -= offer.price;
    offer.sold = true;
    run.deck.push(offer.card);
    sfx('coin');
    render();
  },
  buyRelic() {
    const offer = run.shop.relic;
    if (!offer || offer.sold || run.gold < offer.price) { sfx('click'); return; }
    run.gold -= offer.price;
    offer.sold = true;
    gainRelic(run, offer.id);
    sfx('coin');
    render();
  },
  buyRemoval() {
    const shop = run.shop;
    if (shop.removalUsed || run.gold < shop.removalPrice) { sfx('click'); return; }
    ui.overlay = { kind: 'remove' };
    render();
  },
  leaveRoom() {
    run.shop = null;
    run.reward = null;
    run.screen = 'map';
    sfx('click');
    render();
  },
  restHeal() {
    const healed = heal(run, Math.floor(run.maxHp * 0.35));
    toast(`You rest by the fire and heal ${healed} HP.`);
    sfx('heal');
    run.screen = 'map';
    render();
  },
  restUpgrade() {
    ui.overlay = { kind: 'upgrade' };
    render();
  },
  eventChoice(index) {
    const result = run.event.choices[index].apply(run);
    run.event = null;
    if (result.died) {
      run.screen = 'defeat';
      sfx('defeat');
    } else {
      toast(result.message);
      sfx('draft');
      run.screen = 'map';
    }
    render();
  },
  openDeck() {
    ui.overlay = { kind: 'deck' };
    sfx('click');
    render();
  },
  closeOverlay() {
    ui.overlay = null;
    render();
  },
  overlayPick(uid) {
    if (!ui.overlay) return;
    if (ui.overlay.kind === 'upgrade') {
      const card = run.deck.find((c) => c.uid === uid);
      if (card && !card.upgraded) {
        card.upgraded = true;
        toast('The forge sings. Your card is upgraded.');
        sfx('draft');
      }
      ui.overlay = null;
      run.screen = 'map';
    } else if (ui.overlay.kind === 'remove') {
      const index = run.deck.findIndex((c) => c.uid === uid);
      if (index >= 0) {
        run.deck.splice(index, 1);
        run.gold -= run.shop.removalPrice;
        run.shop.removalUsed = true;
        toast('The card burns away. Your deck is leaner.');
        sfx('coin');
      }
      ui.overlay = null;
    } else {
      ui.overlay = null;
    }
    render();
  },
  toggleMute() {
    wakeAudio();
    toggleMute();
    render();
  },
};

document.addEventListener('keydown', (event) => {
  wakeAudio();
  if (event.key === 'Escape') {
    if (ui.overlay) actions.closeOverlay();
    else if (ui.selectedCard !== null) { ui.selectedCard = null; render(); }
    return;
  }
  if (run.screen === 'title' || run.screen === 'victory' || run.screen === 'defeat') {
    if (event.key === 'Enter' || event.key === ' ') actions.beginRun();
    return;
  }
  if (run.screen !== 'combat' || ui.overlay) return;
  if (event.key === 'Enter' || event.key === 'e' || event.key === 'E') {
    event.preventDefault();
    actions.endTurn();
    return;
  }
  const flaskKey = { q: 0, w: 1, r: 2 }[event.key.toLowerCase()];
  if (flaskKey !== undefined) { actions.useFlask(flaskKey); return; }
  const digit = Number(event.key);
  if (digit >= 1 && digit <= 9) actions.clickCard(digit - 1);
  if (event.key === 'd' || event.key === 'D') actions.openDeck();
});

document.addEventListener('pointerdown', wakeAudio, { once: true });

/** Scale the 1280x800 stage to fit the window, keeping its shape. */
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();
startEmberRain(stage);
render();

export { isMuted };
