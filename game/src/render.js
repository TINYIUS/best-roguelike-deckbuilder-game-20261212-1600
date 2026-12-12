// Drawing Emberfall: one full re-render per state change, screens as functions of
// the run. main.js owns the rules and hands this file callbacks; this file owns
// what the climb looks like — top bar, battlefield, fanned hand, map and panels.

import { ART_DEFS, creatureSvg, iconSvg } from './art.js';
import { cardDef, cardName } from './cards.js';
import { intentView, playable } from './combat.js';
import { ROOM_KINDS, nodeById, reachableNodes } from './map.js';
import { RELIC_LIBRARY } from './relics.js';
import { isMuted } from './audio.js';

const SPIRE_BACKDROP = `<svg class="spire-silhouette" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <path d="M0 800 L0 560 L90 520 L120 380 L150 520 L230 560 L260 430 L300 560 L420 600 L470 470 L520 600 L1280 600 L1280 800 Z" fill="#160c1a"/>
  <path d="M980 800 L1000 470 L1040 350 L1080 470 L1120 540 L1180 420 L1220 540 L1280 580 L1280 800 Z" fill="#1d1020"/>
  <path d="M560 800 L600 380 L640 210 L680 380 L720 800 Z" fill="#140a18"/>
  <circle cx="640" cy="196" r="17" fill="#ffb84d" opacity="0.85"/>
  <circle cx="640" cy="196" r="42" fill="#ff8a3c" opacity="0.22"/>
</svg>`;

function el(html) {
  const holder = document.createElement('div');
  holder.innerHTML = html;
  return holder.firstElementChild;
}

function hpBar(hp, maxHp) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hp-bar"><div class="hp-fill" style="width:${pct}%"></div></div>`;
}

function statusChips(statuses, powers = null) {
  const chips = [];
  if (statuses.smolder > 0) chips.push(`<span class="status-chip smolder" title="Smolder: takes this much damage each turn, then it fades by 1">${iconSvg('flame', 15)} Smolder ${statuses.smolder}</span>`);
  if (statuses.exposed > 0) chips.push(`<span class="status-chip exposed" title="Exposed: takes 50% more attack damage">${iconSvg('eye', 15)} Exposed ${statuses.exposed}</span>`);
  if (statuses.doused > 0) chips.push(`<span class="status-chip doused" title="Doused: attacks deal 25% less damage">${iconSvg('douse', 15)} Doused ${statuses.doused}</span>`);
  if (statuses.fury > 0) chips.push(`<span class="status-chip fury" title="Fury: attacks deal this much extra damage">${iconSvg('fury', 15)} Fury ${statuses.fury}</span>`);
  if (powers) {
    if (powers.obsidian > 0) chips.push(`<span class="status-chip power" title="Obsidian Skin: gain Block each turn">${iconSvg('obsidian', 15)} Skin ${powers.obsidian}</span>`);
    if (powers.titan > 0) chips.push(`<span class="status-chip power" title="Ashen Titan: damages all enemies each turn">${iconSvg('titan', 15)} Titan ${powers.titan}</span>`);
    if (powers.kiln > 0) chips.push(`<span class="status-chip power" title="Heart of the Kiln: extra Energy and draw each turn">${iconSvg('kilnheart', 15)} Kiln +${powers.kiln}</span>`);
    if (powers.pyre > 0) chips.push(`<span class="status-chip power" title="Pyre Heart: gain Fury each turn">${iconSvg('pyre', 15)} Pyre ${powers.pyre}</span>`);
  }
  return `<div class="status-row">${chips.join('')}</div>`;
}

/** One card, in hand, as a choice, or small in the deck view. */
export function cardElement(card, options = {}) {
  const def = cardDef(card);
  const mode = options.mode || 'hand';
  const classes = ['card', `rarity-${def.rarity}`];
  if (mode === 'hand') classes.push('in-hand', options.playable ? 'playable' : 'unplayable');
  if (mode === 'choice') classes.push('choice');
  if (mode === 'mini') classes.push('mini');
  if (options.selected) classes.push('selected');
  if (options.sold) classes.push('sold');
  if (options.picked) classes.push('picked');
  const cost = def.cost < 0 ? '–' : def.cost;
  const node = el(`<div class="${classes.join(' ')}" role="button" aria-label="${cardName(card)}">
    <div class="card-cost ${options.playable === false && mode === 'hand' ? 'unpayable' : ''}">${cost}</div>
    <div class="card-name">${cardName(card)}</div>
    <div class="card-art">${iconSvg(def.art, mode === 'choice' ? 62 : 50)}</div>
    <div class="card-type">${def.type}</div>
    <div class="card-text">${def.text}</div>
    ${options.keyLabel ? `<div class="card-key">${options.keyLabel}</div>` : ''}
  </div>`);
  if (options.fan) {
    const { index, count } = options.fan;
    const offset = index - (count - 1) / 2;
    node.style.transform = `rotate(${offset * 3.6}deg) translateY(${Math.abs(offset) * 5}px)`;
    node.style.zIndex = String(10 + index);
  }
  if (options.onClick) node.addEventListener('click', options.onClick);
  return node;
}

function topBar(run, actions) {
  const relics = run.relics.map((id) => {
    const relic = RELIC_LIBRARY[id];
    return `<div class="relic-badge" title="${relic.name}: ${relic.text}">${iconSvg(relic.art, 21)}</div>`;
  }).join('');
  const bar = el(`<div class="topbar">
    <div class="brand">EMBERFALL</div>
    <div class="hp-chip">${iconSvg('heart', 20)} ${run.hp}/${run.maxHp} ${hpBar(run.hp, run.maxHp)}</div>
    <div class="gold-chip">${iconSvg('coin', 20)} ${run.gold}</div>
    <div class="floor-chip">Floor ${Math.max(1, run.floor)} of 9 · Deck ${run.deck.length}</div>
    <div class="relic-row">${relics}</div>
    <button class="top-btn" data-act="deck">${iconSvg('deck', 17)} Deck</button>
    <button class="top-btn" data-act="mute">${isMuted() ? 'Sound off' : 'Sound on'}</button>
  </div>`);
  bar.querySelector('[data-act="deck"]').addEventListener('click', actions.openDeck);
  bar.querySelector('[data-act="mute"]').addEventListener('click', actions.toggleMute);
  return bar;
}

function fighterElement(run, combat, who, enemy, index, ui, actions) {
  const isPlayer = who === 'player';
  const hp = isPlayer ? run.hp : enemy.hp;
  const maxHp = isPlayer ? run.maxHp : enemy.maxHp;
  const block = isPlayer ? combat.block : enemy.block;
  const name = isPlayer ? 'The Cinder Knight' : enemy.name;
  const art = isPlayer ? 'hero' : enemy.art;
  const targetable = !isPlayer && enemy.alive && ui.selectedCard !== null
    && cardDef(combat.hand[ui.selectedCard]).target === 'enemy';
  const node = el(`<div class="fighter ${isPlayer ? '' : enemy.boss ? 'boss' : enemy.elite ? 'elite' : ''} ${!isPlayer && !enemy.alive ? 'dead' : ''} ${targetable ? 'targetable' : ''}" data-anchor="${isPlayer ? 'player' : `enemy-${index}`}">
    ${!isPlayer && enemy.alive ? intentBubble(enemy) : ''}
    ${creatureSvg(art)}
    <div class="shadow"></div>
    <div class="fighter-name">${name}</div>
    <div class="fighter-hp">
      ${block > 0 ? `<span class="block-badge">${iconSvg('shield', 16)} ${block}</span>` : ''}
      ${hpBar(hp, maxHp)}
      <span class="hp-num">${hp}/${maxHp}</span>
    </div>
    ${statusChips(isPlayer ? combat.statuses : enemy.statuses, isPlayer ? combat.powers : null)}
  </div>`);
  if (targetable) node.addEventListener('click', () => actions.clickEnemy(index));
  return node;
}

function intentBubble(enemy) {
  const view = intentView(enemy);
  return `<div class="intent" title="${view.label}">${iconSvg(view.icon, 21)}<span>${view.amount}</span></div>`;
}

function combatScreen(run, ui, actions) {
  const combat = run.combat;
  const screen = el('<div class="screen"></div>');
  screen.appendChild(topBar(run, actions));
  const kindWord = combat.kind === 'boss' ? 'THE KILNHEART' : combat.kind === 'elite' ? 'ELITE' : `FLOOR ${run.floor}`;
  screen.appendChild(el(`<div class="combat-banner">${kindWord} · TURN ${combat.turn}</div>`));
  if (ui.selectedCard !== null && cardDef(combat.hand[ui.selectedCard]).target === 'enemy') {
    screen.appendChild(el('<div class="target-hint">Choose a target — or press Esc to cancel</div>'));
  }
  const field = el('<div class="battlefield"></div>');
  const heroSide = el('<div class="hero-side"></div>');
  heroSide.appendChild(fighterElement(run, combat, 'player', null, -1, ui, actions));
  field.appendChild(heroSide);
  const enemySide = el('<div class="enemy-side"></div>');
  combat.enemies.forEach((enemy, index) => {
    enemySide.appendChild(fighterElement(run, combat, 'enemy', enemy, index, ui, actions));
  });
  field.appendChild(enemySide);
  screen.appendChild(field);

  const zone = el('<div class="hand-zone"></div>');
  zone.appendChild(el(`<div class="pile" title="Draw pile">${iconSvg('draw', 22)}<div class="pile-count">${combat.drawPile.length}</div><div class="pile-word">Draw</div></div>`));
  zone.appendChild(el(`<div class="energy-orb" title="Energy: spend it to play cards"><div><div class="energy-num">${combat.energy}</div><div class="energy-word">ENERGY</div></div></div>`));
  const hand = el('<div class="hand"></div>');
  combat.hand.forEach((card, index) => {
    hand.appendChild(cardElement(card, {
      mode: 'hand',
      playable: playable(combat, card),
      selected: ui.selectedCard === index,
      fan: { index, count: combat.hand.length },
      keyLabel: index < 9 ? String(index + 1) : '',
      onClick: () => actions.clickCard(index),
    }));
  });
  zone.appendChild(hand);
  zone.appendChild(el(`<div class="pile" title="Discard pile">${iconSvg('discard', 22)}<div class="pile-count">${combat.discardPile.length}</div><div class="pile-word">Discard</div></div>`));
  const endBtn = el('<button class="end-turn-btn">End Turn ⏎</button>');
  endBtn.addEventListener('click', actions.endTurn);
  zone.appendChild(endBtn);
  screen.appendChild(zone);
  return screen;
}

function mapScreen(run, ui, actions) {
  const screen = el('<div class="screen"></div>');
  screen.appendChild(topBar(run, actions));
  const wrap = el('<div class="map-wrap"></div>');
  const board = el('<div class="map-board"></div>');
  const reachable = new Set(reachableNodes(run).map((node) => node.id));
  const yFor = (row) => 92 - row * 10.4;
  let paths = '';
  for (const node of run.map.nodes) {
    for (const nextId of node.next) {
      const target = nodeById(run.map, nextId);
      const walked = node.visited && target.visited;
      paths += `<line x1="${node.x * 1000}" y1="${yFor(node.row) * 6.4}" x2="${target.x * 1000}" y2="${yFor(target.row) * 6.4}"
        stroke="${walked ? '#ffb84d' : 'rgba(232,213,184,0.4)'}" stroke-width="${walked ? 4 : 2.6}" stroke-dasharray="7 8" stroke-linecap="round"/>`;
    }
  }
  board.appendChild(el(`<svg class="map-paths" viewBox="0 0 1000 640" preserveAspectRatio="none">${paths}</svg>`));
  for (const node of run.map.nodes) {
    const kind = ROOM_KINDS[node.kind];
    const classes = ['map-node', `kind-${node.kind}`];
    if (node.visited) classes.push('visited');
    if (run.currentNodeId === node.id) classes.push('current');
    if (reachable.has(node.id)) classes.push('reachable');
    const nodeEl = el(`<div class="${classes.join(' ')}" title="${kind.label}" style="left:${node.x * 100}%;top:${yFor(node.row)}%">${iconSvg(kind.icon, node.kind === 'boss' ? 42 : 29)}</div>`);
    if (reachable.has(node.id)) nodeEl.addEventListener('click', () => actions.enterNode(node.id));
    board.appendChild(nodeEl);
  }
  wrap.appendChild(board);
  const side = el(`<div class="map-side">
    <div class="panel-title">The Ashen<br>Spire</div>
    <p class="map-hint">${run.currentNodeId === null
      ? 'Choose your first room. Every road climbs to the Kilnheart — pick the dangers your deck can answer.'
      : 'The way up is lit. Choose the next room: rest and mend, shop and sharpen, or fight and grow stronger.'}</p>
    <div class="map-legend"><h4>Rooms</h4>
      ${Object.values(ROOM_KINDS).map((kind) => `<div class="legend-row">${iconSvg(kind.icon, 21)} ${kind.label}</div>`).join('')}
    </div>
    <p class="map-hint">Deck ${run.deck.length} cards · ${run.relics.length} relics · ${run.gold} gold</p>
  </div>`);
  wrap.appendChild(side);
  screen.appendChild(wrap);
  return screen;
}

function rewardScreen(run, ui, actions) {
  const reward = run.reward;
  const screen = el('<div class="screen"></div>');
  screen.appendChild(topBar(run, actions));
  const panel = el(`<div class="panel-screen" style="display:flex;flex-direction:column;align-items:center">
    <div class="panel-title">${reward.kind === 'elite' ? 'Elite Felled!' : 'Victory!'}</div>
    <div class="panel-sub">The ash settles. Choose a card for your deck — or leave it in the cinders.</div>
    <div class="reward-gold">${iconSvg('coin', 22)} +${reward.gold} gold${reward.relicId ? ` &nbsp;·&nbsp; ${iconSvg(RELIC_LIBRARY[reward.relicId].art, 22)} ${RELIC_LIBRARY[reward.relicId].name}` : ''}</div>
  </div>`);
  const row = el('<div class="choice-row"></div>');
  reward.choices.forEach((card) => {
    row.appendChild(cardElement(card, { mode: 'choice', onClick: () => actions.chooseReward(card.uid) }));
  });
  panel.appendChild(row);
  const skip = el('<button class="panel-btn">Skip — take no card</button>');
  skip.addEventListener('click', () => actions.chooseReward(null));
  panel.appendChild(skip);
  screen.appendChild(panel);
  return screen;
}

function shopScreen(run, ui, actions) {
  const shop = run.shop;
  const screen = el('<div class="screen"></div>');
  screen.appendChild(topBar(run, actions));
  const panel = el(`<div class="panel-screen" style="display:flex;flex-direction:column;align-items:center">
    <div class="panel-title">The Cinder Market</div>
    <div class="panel-sub">"Everything burns, friend. Some of it burns for you." &nbsp;·&nbsp; You hold ${run.gold} gold.</div>
  </div>`);
  const row = el('<div class="shop-row"></div>');
  shop.cards.forEach((offer, index) => {
    const holder = el('<div></div>');
    holder.appendChild(cardElement(offer.card, {
      mode: 'choice', sold: offer.sold,
      onClick: () => actions.buyCard(index),
    }));
    holder.appendChild(el(`<div class="choice-price ${run.gold < offer.price || offer.sold ? 'cant-afford' : ''}">${iconSvg('coin', 19)} ${offer.sold ? 'Sold' : offer.price}</div>`));
    row.appendChild(holder);
  });
  if (shop.relic) {
    const relic = RELIC_LIBRARY[shop.relic.id];
    const holder = el('<div></div>');
    const box = el(`<div class="shop-service ${shop.relic.sold ? 'used' : ''}">${iconSvg(relic.art, 54)}<h3>${relic.name}</h3><p>${relic.text}</p></div>`);
    box.addEventListener('click', actions.buyRelic);
    holder.appendChild(box);
    holder.appendChild(el(`<div class="choice-price ${run.gold < shop.relic.price || shop.relic.sold ? 'cant-afford' : ''}">${iconSvg('coin', 19)} ${shop.relic.sold ? 'Sold' : shop.relic.price}</div>`));
    row.appendChild(holder);
  }
  const removalHolder = el('<div></div>');
  const removal = el(`<div class="shop-service ${shop.removalUsed ? 'used' : ''}">${iconSvg('soot', 54)}<h3>Burn a Card</h3><p>Remove one card from your deck, forever. A thinner deck draws its best cards more often.</p></div>`);
  removal.addEventListener('click', actions.buyRemoval);
  removalHolder.appendChild(removal);
  removalHolder.appendChild(el(`<div class="choice-price ${run.gold < shop.removalPrice || shop.removalUsed ? 'cant-afford' : ''}">${iconSvg('coin', 19)} ${shop.removalUsed ? 'Done' : shop.removalPrice}</div>`));
  row.appendChild(removalHolder);
  panel.appendChild(row);
  const leave = el('<button class="panel-btn">Leave the market</button>');
  leave.addEventListener('click', actions.leaveRoom);
  panel.appendChild(leave);
  screen.appendChild(panel);
  return screen;
}

function restScreen(run, ui, actions) {
  const screen = el('<div class="screen"></div>');
  screen.appendChild(topBar(run, actions));
  const healAmount = Math.floor(run.maxHp * 0.3);
  const panel = el(`<div class="panel-screen" style="display:flex;flex-direction:column;align-items:center">
    <div class="panel-title">Campfire</div>
    <div class="panel-sub">A pocket of calm in the burning stair. The fire is small, and yours.</div>
    <div class="event-art">${creatureSvg('hero')}</div>
  </div>`);
  const choices = el('<div class="big-choices"></div>');
  const rest = el(`<div class="big-choice">${iconSvg('campfire', 46)}<h3>Rest</h3><p>Heal ${healAmount} HP (${run.hp} → ${Math.min(run.maxHp, run.hp + healAmount)} of ${run.maxHp}).</p></div>`);
  rest.addEventListener('click', actions.restHeal);
  const forge = el(`<div class="big-choice">${iconSvg('forge', 46)}<h3>Forge</h3><p>Upgrade a card in your deck. Upgraded cards hit harder, block more, and cost no extra.</p></div>`);
  forge.addEventListener('click', actions.restUpgrade);
  choices.append(rest, forge);
  panel.appendChild(choices);
  screen.appendChild(panel);
  return screen;
}

function eventScreen(run, ui, actions) {
  const event = run.event;
  const screen = el('<div class="screen"></div>');
  screen.appendChild(topBar(run, actions));
  const panel = el(`<div class="panel-screen" style="display:flex;flex-direction:column;align-items:center">
    <div class="panel-title">${event.title}</div>
    <p class="event-text">${event.text}</p>
  </div>`);
  const choices = el('<div class="big-choices"></div>');
  event.choices.forEach((choice, index) => {
    const box = el(`<div class="big-choice">${iconSvg(index === 0 ? 'flame' : 'step', 42)}<h3>${choice.label.split(':')[0]}</h3><p>${choice.label.includes(':') ? choice.label.split(':').slice(1).join(':').trim() : ''}</p></div>`);
    box.addEventListener('click', () => actions.eventChoice(index));
    choices.appendChild(box);
  });
  panel.appendChild(choices);
  screen.appendChild(panel);
  return screen;
}

function treasureScreen(run, ui, actions) {
  const reward = run.reward;
  const relic = reward.relicId ? RELIC_LIBRARY[reward.relicId] : null;
  const screen = el('<div class="screen"></div>');
  screen.appendChild(topBar(run, actions));
  const panel = el(`<div class="panel-screen" style="display:flex;flex-direction:column;align-items:center">
    <div class="panel-title">Treasure</div>
    <div class="panel-sub">An iron chest, warm to the touch. Inside, the climb provides.</div>
    <div class="event-art" style="display:grid;place-items:center;color:#ffd98a">${iconSvg('chest', 150)}</div>
    <div class="reward-gold">${iconSvg('coin', 22)} +${reward.gold} gold${relic ? ` &nbsp;·&nbsp; ${iconSvg(relic.art, 22)} ${relic.name} — ${relic.text}` : ''}</div>
  </div>`);
  const take = el('<button class="panel-btn">Take it and climb on</button>');
  take.addEventListener('click', actions.leaveRoom);
  panel.appendChild(take);
  screen.appendChild(panel);
  return screen;
}

function titleScreen(run, ui, actions) {
  const screen = el(`<div class="screen title-screen">
    <div class="title-hero">${creatureSvg('hero')}</div>
    <div class="game-title">EMBERFALL</div>
    <div class="game-subtitle">Cards of the Ashen Climb</div>
    <p class="title-blurb">You are the Cinder Knight, and the spire is burning from the top down.
      Draft a deck, read every enemy's intent, and climb nine floors of battles, campfires,
      markets and mysteries to face the Kilnheart. One deck. One climb. No way back down.</p>
  </div>`);
  const begin = el('<button class="big-btn">Begin the Climb</button>');
  begin.addEventListener('click', actions.beginRun);
  screen.appendChild(begin);
  screen.appendChild(el(`<div class="how-to">
    <div class="how-card"><h3>${iconSvg('deck', 19)} Build your deck</h3><p>Win fights to draft new cards. Rest to heal or forge an upgrade; burn weak cards at the market.</p></div>
    <div class="how-card"><h3>${iconSvg('eye', 19)} Read the intents</h3><p>Every enemy shows its next move. Spend your 3 Energy on attacks, Block, Smolder and combos.</p></div>
    <div class="how-card"><h3>${iconSvg('crown', 19)} Reach the Kilnheart</h3><p>Choose your road up the map — elites guard relics, and the boss waits at the burning top.</p></div>
  </div>`));
  return screen;
}

function endScreen(run, ui, actions) {
  const won = run.over === 'victory';
  const screen = el(`<div class="screen end-screen">
    <div class="title-hero">${creatureSvg(won ? 'hero' : 'kilnheart')}</div>
    <div class="end-title ${won ? 'won' : 'lost'}">${won ? 'THE SPIRE COOLS' : 'ASHES TO ASHES'}</div>
    <p class="title-blurb">${won
      ? 'The Kilnheart cracks, sighs, and goes dark. Rain finds the spire for the first time in a hundred years — and the Cinder Knight climbs down a legend.'
      : `The climb ends on floor ${run.floor}. The spire keeps your lantern, and waits for the next knight.`}</p>
    <div class="end-stats">
      <div class="stat-box"><div class="stat-num">${run.floor}/9</div><div class="stat-word">Floor reached</div></div>
      <div class="stat-box"><div class="stat-num">${run.stats.kills}</div><div class="stat-word">Foes felled</div></div>
      <div class="stat-box"><div class="stat-num">${run.deck.length}</div><div class="stat-word">Cards drafted</div></div>
      <div class="stat-box"><div class="stat-num">${run.stats.turns}</div><div class="stat-word">Turns fought</div></div>
    </div>
  </div>`);
  const again = el('<button class="big-btn">Climb Again</button>');
  again.addEventListener('click', actions.beginRun);
  screen.appendChild(again);
  return screen;
}

function overlayElement(run, ui, actions) {
  const overlay = ui.overlay;
  const titles = {
    deck: ['Your Deck', `${run.deck.length} cards. Click anywhere outside a card to close.`],
    upgrade: ['Forge a Card', 'Choose a card to upgrade for the rest of the climb.'],
    remove: ['Burn a Card', 'Choose a card to remove from your deck forever.'],
  };
  const [title, sub] = titles[overlay.kind];
  const node = el(`<div class="overlay"><h2>${title}</h2><div class="overlay-sub">${sub}</div></div>`);
  const grid = el('<div class="overlay-grid"></div>');
  const cards = overlay.kind === 'upgrade' ? run.deck.filter((card) => !card.upgraded) : run.deck;
  for (const card of cards) {
    grid.appendChild(cardElement(card, {
      mode: 'mini',
      onClick: () => actions.overlayPick(card.uid),
    }));
  }
  node.appendChild(grid);
  const close = el(`<button class="panel-btn">${overlay.kind === 'deck' ? 'Close' : 'Cancel'}</button>`);
  close.addEventListener('click', actions.closeOverlay);
  node.appendChild(close);
  return node;
}

/** Render the whole stage for the run's current screen. */
export function renderApp(stage, run, ui, actions) {
  stage.querySelectorAll('.screen, .overlay, .toast').forEach((node) => node.remove());
  if (!stage.querySelector('.spire-silhouette')) {
    stage.insertAdjacentHTML('afterbegin', ART_DEFS + SPIRE_BACKDROP);
  }
  let screen;
  switch (run.screen) {
    case 'title': screen = titleScreen(run, ui, actions); break;
    case 'map': screen = mapScreen(run, ui, actions); break;
    case 'combat': screen = combatScreen(run, ui, actions); break;
    case 'reward': screen = rewardScreen(run, ui, actions); break;
    case 'shop': screen = shopScreen(run, ui, actions); break;
    case 'rest': screen = restScreen(run, ui, actions); break;
    case 'event': screen = eventScreen(run, ui, actions); break;
    case 'treasure': screen = treasureScreen(run, ui, actions); break;
    case 'victory':
    case 'defeat': screen = endScreen(run, ui, actions); break;
    default: screen = titleScreen(run, ui, actions);
  }
  stage.appendChild(screen);
  if (ui.overlay) stage.appendChild(overlayElement(run, ui, actions));
  if (ui.toast) stage.appendChild(el(`<div class="toast">${ui.toast}</div>`));
  const status = document.getElementById('status');
  if (status) status.textContent = `Emberfall, ${run.screen}, HP ${run.hp} of ${run.maxHp}, floor ${run.floor}`;
}
