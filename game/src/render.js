// Drawing Emberfall: one full re-render per state change, screens as functions of
// the run. main.js owns the rules and hands this file callbacks; this file owns
// what the climb looks like — top bar, battlefield, fanned hand, map and panels.

import { ART_DEFS, creatureSvg, iconSvg } from './art.js';
import { cardDef, cardName } from './cards.js';
import { incomingDamage, intentView, nextCardKindled, playable, previewCardDamage } from './combat.js';
import { FLASK_LIBRARY, deckComposition } from './state.js';
import { ROOM_KINDS, nodeById, reachableNodes } from './map.js';
import { RELIC_LIBRARY } from './relics.js';
import { isMuted } from './audio.js';

const SPIRE_BACKDROP = `<svg class="spire-silhouette" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <circle cx="1146" cy="104" r="42" fill="#ffe9bb" opacity="0.95"/>
  <circle cx="1132" cy="92" r="8" fill="#e8c898" opacity="0.55"/>
  <circle cx="1158" cy="118" r="6" fill="#e8c898" opacity="0.45"/>
  <circle cx="1146" cy="104" r="76" fill="#ff9a3c" opacity="0.17"/>
  <circle cx="1146" cy="104" r="118" fill="#ff7a1a" opacity="0.08"/>
  <g fill="#ffe9bb">
    <circle cx="90" cy="80" r="2.4" opacity="0.85"/><circle cx="210" cy="150" r="1.8" opacity="0.65"/>
    <circle cx="340" cy="70" r="2.2" opacity="0.75"/><circle cx="470" cy="130" r="1.6" opacity="0.55"/>
    <circle cx="700" cy="66" r="2.2" opacity="0.75"/><circle cx="830" cy="150" r="1.7" opacity="0.6"/>
    <circle cx="1200" cy="230" r="2" opacity="0.65"/><circle cx="60" cy="250" r="1.7" opacity="0.55"/>
    <circle cx="560" cy="52" r="1.6" opacity="0.65"/><circle cx="940" cy="60" r="1.8" opacity="0.65"/>
    <circle cx="150" cy="320" r="1.6" opacity="0.45"/><circle cx="1060" cy="330" r="1.7" opacity="0.45"/>
  </g>
  <path d="M0 800 L0 540 L80 500 L118 350 L152 500 L238 548 L272 410 L312 548 L430 596 L478 452 L528 596 L760 596 L806 470 L852 596 L1280 580 L1280 800 Z" fill="#20122a"/>
  <path d="M416 800 L452 396 L500 186 L548 396 L588 800 Z" fill="#150c20"/>
  <path d="M452 396 L500 186 L548 396 L530 396 L500 256 L470 396 Z" fill="#2e1838"/>
  <circle cx="500" cy="186" r="17" fill="#ffb84d"/>
  <circle cx="500" cy="186" r="48" fill="#ff8a3c" opacity="0.3"/>
  <g fill="#ffb84d">
    <rect x="485" y="322" width="10" height="17" rx="5" opacity="0.95"/><rect x="507" y="322" width="10" height="17" rx="5" opacity="0.75"/>
    <rect x="476" y="424" width="10" height="17" rx="5" opacity="0.7"/><rect x="515" y="424" width="10" height="17" rx="5" opacity="0.95"/>
    <rect x="495" y="526" width="11" height="19" rx="5" opacity="0.85"/>
    <rect x="102" y="448" width="9" height="14" rx="4" opacity="0.6"/><rect x="256" y="488" width="9" height="14" rx="4" opacity="0.55"/>
    <rect x="1026" y="466" width="9" height="14" rx="4" opacity="0.6"/><rect x="1162" y="496" width="9" height="14" rx="4" opacity="0.5"/>
  </g>
  <g opacity="0.85">
    <path d="M96 150 L96 268 L120 254 L144 268 L144 150 Z" fill="#6e1f18"/>
    <path d="M96 150 L144 150 L144 164 L96 164 Z" fill="#ffb84d"/>
    <circle cx="120" cy="206" r="15" fill="none" stroke="#ffd98a" stroke-width="3"/>
    <path d="M120 194 Q128 206 120 218 Q112 206 120 194 Z" fill="#ffb84d"/>
  </g>
  <g stroke="#8a6a7a" stroke-width="2.5" opacity="0.8">
    <path d="M64 56 L64 118 M1216 56 L1216 132" stroke-dasharray="5 5"/>
  </g>
  <circle cx="64" cy="140" r="30" fill="#ffb84d" opacity="0.22"/>
  <rect x="52" y="120" width="24" height="36" rx="5" fill="#241a26" stroke="#ffb84d" stroke-width="2.5"/>
  <circle cx="64" cy="138" r="8" fill="#ffd98a"/>
  <circle cx="1216" cy="156" r="30" fill="#ffb84d" opacity="0.2"/>
  <rect x="1204" y="136" width="24" height="36" rx="5" fill="#241a26" stroke="#ffb84d" stroke-width="2.5"/>
  <circle cx="1216" cy="154" r="8" fill="#ffd98a"/>
  <path d="M0 800 L0 664 Q320 618 640 652 Q960 686 1280 636 L1280 800 Z" fill="#1d0e18"/>
  <path d="M0 700 Q340 664 660 692 Q980 718 1280 682 L1280 800 L0 800 Z" fill="#160a12"/>
  <path d="M96 722 Q300 696 486 716 M736 730 Q940 706 1164 726" stroke="#ff7a1a" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.6"/>
  <path d="M220 758 Q420 736 620 754 M700 766 Q920 744 1100 760" stroke="#e85d1f" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.45"/>
  <g fill="#ffb84d" opacity="0.75">
    <circle cx="150" cy="700" r="3"/><circle cx="560" cy="716" r="2.6"/><circle cx="880" cy="704" r="3"/>
    <circle cx="1180" cy="700" r="2.6"/><circle cx="360" cy="742" r="2.4"/><circle cx="1020" cy="746" r="2.4"/>
  </g>
</svg>`;

function el(html) {
  const holder = document.createElement('div');
  holder.innerHTML = html;
  return holder.firstElementChild;
}

function hpBar(hp, maxHp, forecastThrough = 0) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const ghost = Math.max(0, Math.min(pct, (forecastThrough / maxHp) * 100));
  return `<div class="hp-bar"><div class="hp-fill" style="width:${pct}%"></div>${ghost > 0 ? `<div class="hp-ghost" style="width:${ghost}%"></div>` : ''}</div>`;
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
    if (powers.crown > 0) chips.push(`<span class="status-chip power" title="Crown of Cinders: Kindling starts stoked each turn">${iconSvg('crown', 15)} Crown</span>`);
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
  if (options.kindled) classes.push('kindled-next');
  classes.push(`type-${def.type}`);
  const cost = def.cost < 0 ? '–' : def.cost;
  const keywords = [];
  if (def.retain) keywords.push('Retain');
  if (def.exhaust) keywords.push('Exhaust');
  if (def.ethereal) keywords.push('Ethereal');
  if (card.upgraded) keywords.push('Upgraded');
  const node = el(`<div class="${classes.join(' ')}" role="button" aria-label="${cardName(card)}">
    <div class="card-cost ${options.playable === false && mode === 'hand' ? 'unpayable' : ''}">${cost}</div>
    ${options.kindled ? '<div class="kindled-badge">KINDLED +4</div>' : ''}
    ${card.retainBonus > 0 ? `<div class="grown-badge">+${card.retainBonus} GROWN</div>` : ''}
    <div class="card-name">${cardName(card)}</div>
    <div class="card-art"><span class="art-halo"></span>${iconSvg(def.art, mode === 'choice' ? 68 : 54)}<span class="rarity-gem rarity-gem-${def.rarity}"></span></div>
    <div class="card-type">${def.type}${mode === 'choice' ? ` · ${def.rarity}` : ''}</div>
    <div class="card-text">${def.text}</div>
    ${keywords.length ? `<div class="card-keywords">${keywords.map((word) => `<span>${word}</span>`).join('')}</div>` : ''}
    ${options.keyLabel ? `<div class="card-key">${options.keyLabel}</div>` : ''}
  </div>`);
  if (options.fan) {
    const { index, count } = options.fan;
    const offset = index - (count - 1) / 2;
    node.style.transform = `rotate(${offset * 2.3}deg) translateY(${Math.abs(offset) * 4}px)`;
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
  const flasks = (run.flasks || []).map((id, index) => {
    const flask = FLASK_LIBRARY[id];
    return `<button class="flask-btn" data-flask="${index}" title="${flask.name}: ${flask.text} (key ${'QWR'[index] || ''}, free, once)">${iconSvg(flask.art, 18)}<span>${flask.short}</span></button>`;
  }).join('');
  const bar = el(`<div class="topbar">
    <div class="brand">EMBERFALL</div>
    <div class="hp-chip">${iconSvg('heart', 20)} ${run.hp}/${run.maxHp} ${hpBar(run.hp, run.maxHp)}</div>
    <div class="gold-chip">${iconSvg('coin', 20)} ${run.gold}</div>
    <div class="floor-chip">Floor ${Math.max(1, run.floor)} of 9 · Deck ${run.deck.length}</div>
    <div class="flask-row">${flasks}</div>
    <div class="relic-row">${relics}</div>
    <button class="top-btn" data-act="deck">${iconSvg('deck', 17)} Deck</button>
    <button class="top-btn" data-act="mute">${isMuted() ? 'Sound off' : 'Sound on'}</button>
  </div>`);
  bar.querySelectorAll('[data-flask]').forEach((btn) => {
    btn.addEventListener('click', () => actions.useFlask(Number(btn.dataset.flask)));
  });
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
  const selected = ui.selectedCard !== null ? combat.hand[ui.selectedCard] : null;
  const targetable = !isPlayer && enemy.alive && selected
    && cardDef(selected).target === 'enemy';
  const forecast = targetable ? previewCardDamage(run, combat, selected, enemy) : null;
  const node = el(`<div class="fighter ${isPlayer ? '' : enemy.boss ? 'boss' : enemy.elite ? 'elite' : ''} ${!isPlayer && !enemy.alive ? 'dead' : ''} ${targetable ? 'targetable' : ''}" data-anchor="${isPlayer ? 'player' : `enemy-${index}`}">
    ${!isPlayer && enemy.alive ? intentBubble(enemy) : ''}
    ${forecast && forecast.damage > 0 ? `<div class="forecast-chip ${forecast.lethal ? 'lethal' : ''}">${cardName(selected)} → ${forecast.damage} dmg${forecast.lethal ? ' · LETHAL' : ''}</div>` : ''}
    ${creatureSvg(art)}
    <div class="shadow"></div>
    <div class="fighter-name">${name}</div>
    <div class="fighter-hp">
      ${block > 0 ? `<span class="block-badge">${iconSvg('shield', 16)} ${block}</span>` : ''}
      ${hpBar(hp, maxHp, forecast ? forecast.throughBlock : 0)}
      <span class="hp-num">${hp}/${maxHp}</span>
    </div>
    ${statusChips(isPlayer ? combat.statuses : enemy.statuses, isPlayer ? combat.powers : null)}
  </div>`);
  if (targetable) node.addEventListener('click', () => actions.clickEnemy(index));
  return node;
}

function intentBubble(enemy) {
  const view = intentView(enemy);
  return `<div class="intent intent-${view.kind}" title="${view.label}">${iconSvg(view.icon, 22)}<span>${view.short}</span></div>`;
}

function combatScreen(run, ui, actions) {
  const combat = run.combat;
  const screen = el('<div class="screen"></div>');
  screen.appendChild(topBar(run, actions));
  const kindWord = combat.kind === 'boss' ? 'THE KILNHEART' : combat.kind === 'elite' ? 'ELITE' : `FLOOR ${run.floor}`;
  const incoming = incomingDamage(combat);
  const through = Math.max(0, incoming - combat.block);
  screen.appendChild(el(`<div class="combat-banner">${kindWord} · TURN ${combat.turn}${incoming > 0
    ? ` <span class="incoming-chip" title="Attack damage heading at you before Block">${iconSvg('sword', 16)} Incoming ${incoming}${combat.block > 0 ? ` · ${through} through Block` : ''}</span>`
    : ' <span class="incoming-chip safe">No attack incoming</span>'}</div>`));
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
  const kindledNext = nextCardKindled(combat);
  const pips = [0, 1, 2].map((i) => `<span class="kindling-pip ${i < combat.kindling || kindledNext ? 'lit' : ''}"></span>`).join('');
  zone.appendChild(el(`<div class="kindling-meter ${kindledNext ? 'ready' : ''}" title="Kindling: every 3rd card each turn is empowered (+4 damage, Block or healing). Sequence cheap cards first!">
    <div class="kindling-pips">${pips}</div>
    <div class="kindling-word">${kindledNext ? 'NEXT CARD<br>KINDLED +4' : `KINDLING<br>${combat.kindling}/2 stoked`}</div>
  </div>`));
  const hand = el('<div class="hand"></div>');
  combat.hand.forEach((card, index) => {
    hand.appendChild(cardElement(card, {
      mode: 'hand',
      playable: playable(combat, card),
      kindled: kindledNext && playable(combat, card),
      selected: ui.selectedCard === index,
      fan: { index, count: combat.hand.length },
      keyLabel: index < 9 ? String(index + 1) : '',
      onClick: () => actions.clickCard(index),
    }));
  });
  zone.appendChild(hand);
  const piles = el('<div class="pile-stack"></div>');
  piles.appendChild(el(`<div class="pile" title="Discard pile">${iconSvg('discard', 20)}<div class="pile-count">${combat.discardPile.length}</div><div class="pile-word">Discard</div></div>`));
  piles.appendChild(el(`<div class="pile exhaust-pile" title="Exhausted cards are gone for this fight">${iconSvg('soot', 17)}<span class="exhaust-count">${combat.exhaustPile.length} exhausted</span></div>`));
  zone.appendChild(piles);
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
  for (let row = 0; row <= 8; row += 1) {
    board.appendChild(el(`<div class="floor-label" style="top:${yFor(row)}%">${row === 8 ? 'BOSS' : `F${row + 1}`}</div>`));
  }
  for (const node of run.map.nodes) {
    const kind = ROOM_KINDS[node.kind];
    const classes = ['map-node', `kind-${node.kind}`];
    if (node.visited) classes.push('visited');
    if (run.currentNodeId === node.id) classes.push('current');
    if (reachable.has(node.id)) classes.push('reachable');
    const showLabel = reachable.has(node.id) || run.currentNodeId === node.id || node.kind === 'boss' || node.kind === 'elite';
    const nodeEl = el(`<div class="${classes.join(' ')}" title="${kind.label} — floor ${node.row + 1}" style="left:${node.x * 100}%;top:${yFor(node.row)}%">${iconSvg(kind.icon, node.kind === 'boss' ? 44 : 30)}${showLabel ? `<span class="node-label">${run.currentNodeId === node.id ? 'YOU' : kind.label}</span>` : ''}</div>`);
    if (reachable.has(node.id)) nodeEl.addEventListener('click', () => actions.enterNode(node.id));
    board.appendChild(nodeEl);
  }
  wrap.appendChild(board);
  const side = el(`<div class="map-side">
    <div class="panel-title">The Ashen<br>Spire</div>
    <p class="map-hint">${run.currentNodeId === null
      ? 'Choose your first room. Every road climbs to the Kilnheart — pick the dangers your deck can answer.'
      : 'The way up is lit. Choose the next room: rest and mend, shop and sharpen, or fight and grow stronger.'}</p>
    <div class="map-legend"><h4>Rooms</h4><div class="legend-grid">
      ${Object.values(ROOM_KINDS).map((kind) => `<div class="legend-row">${iconSvg(kind.icon, 20)} ${kind.label}</div>`).join('')}
    </div></div>
    <div class="map-legend"><h4>The climb</h4>
      <div class="legend-row">${iconSvg('flame', 21)} Kindling: 3rd card empowered +4</div>
      <div class="legend-row">${iconSvg('feather', 21)} Retain cards stay in hand</div>
      <div class="legend-row">${iconSvg('skull', 21)} Elites drop relics</div>
      <div class="legend-row">${iconSvg('crown', 21)} Boss on floor 9</div>
    </div>
    <div class="map-legend"><h4>Your build</h4>
      ${(() => { const c = deckComposition(run); const total = Math.max(1, run.deck.length); return `
      <div class="build-row"><span>Attacks ${c.attack}</span><div class="build-bar"><div class="build-fill attack" style="width:${(c.attack / total) * 100}%"></div></div></div>
      <div class="build-row"><span>Skills ${c.skill}</span><div class="build-bar"><div class="build-fill skill" style="width:${(c.skill / total) * 100}%"></div></div></div>
      <div class="build-row"><span>Powers ${c.power}</span><div class="build-bar"><div class="build-fill power" style="width:${(c.power / total) * 100}%"></div></div></div>`; })()}
      <div class="legend-row">${iconSvg('flask', 20)} ${(run.flasks || []).length} flasks on your belt (Q/W/R)</div>
    </div>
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
    <div class="reward-gold">${iconSvg('coin', 22)} +${reward.gold} gold${reward.relicId ? ` &nbsp;·&nbsp; ${iconSvg(RELIC_LIBRARY[reward.relicId].art, 22)} Relic: ${RELIC_LIBRARY[reward.relicId].name}` : ''}</div>
    ${reward.relicId ? `<div class="relic-banner">${iconSvg(RELIC_LIBRARY[reward.relicId].art, 30)}<span><b>${RELIC_LIBRARY[reward.relicId].name}</b> — ${RELIC_LIBRARY[reward.relicId].text}</span></div>` : ''}
    ${reward.flaskId ? `<div class="flask-banner">${iconSvg(FLASK_LIBRARY[reward.flaskId].art, 26)}<span>Flask refilled: <b>${FLASK_LIBRARY[reward.flaskId].name}</b> — ${FLASK_LIBRARY[reward.flaskId].text}</span></div>` : ''}
    ${(() => { const c = deckComposition(run); return `<div class="build-strip">Your deck: ${run.deck.length} cards · ${c.attack} Attacks · ${c.skill} Skills · ${c.power} Powers · ${(run.flasks || []).length} flasks</div>`; })()}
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
  const healAmount = Math.floor(run.maxHp * 0.35);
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
    ${reward.flaskId ? `<div class="flask-banner">${iconSvg(FLASK_LIBRARY[reward.flaskId].art, 26)}<span>Flask refilled: <b>${FLASK_LIBRARY[reward.flaskId].name}</b> — ${FLASK_LIBRARY[reward.flaskId].text}</span></div>` : ''}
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
    <div class="how-card"><h3>${iconSvg('flame', 19)} Stoke the Kindling</h3><p>Every 3rd card each turn is empowered +4. Read enemy intents, sequence cheap cards first, then land the finisher.</p></div>
    <div class="how-card"><h3>${iconSvg('crown', 19)} Reach the Kilnheart</h3><p>Choose your road up the map — elites guard relics and refill your flasks (Q/W/R, free). Retain cards wait in hand for the right turn; the forecast shows lethal before you commit.</p></div>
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
