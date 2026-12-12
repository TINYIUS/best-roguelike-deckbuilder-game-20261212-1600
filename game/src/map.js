// The map of the Ashen Spire: eight floors of branching rooms under one boss door.
// Every room can be reached from the foot of the spire and every road ends at the
// Kilnheart, so the choice is which dangers to walk through, never a dead end.

import { pick, randInt, roll } from './rng.js';

export const MAP_ROWS = 8;

/** Room kinds and how the map and top bar name them. */
export const ROOM_KINDS = {
  battle: { label: 'Battle', icon: 'swords' },
  elite: { label: 'Elite', icon: 'skull' },
  rest: { label: 'Campfire', icon: 'campfire' },
  shop: { label: 'Shop', icon: 'coin' },
  event: { label: 'Mystery', icon: 'question' },
  treasure: { label: 'Treasure', icon: 'chest' },
  boss: { label: 'The Kilnheart', icon: 'crown' },
};

function roomKind(rng, row) {
  if (row === 0) return 'battle';
  if (row === MAP_ROWS - 1) return roll(rng, 0.75) ? 'rest' : 'shop';
  const rollValue = rng();
  if (row >= 3 && rollValue < 0.13) return 'elite';
  if (rollValue < 0.24) return 'rest';
  if (rollValue < 0.35) return 'shop';
  if (rollValue < 0.48) return 'event';
  if (row >= 3 && rollValue < 0.55) return 'treasure';
  return 'battle';
}

/**
 * Build the spire. Nodes sit on a 4-column lattice with a little jitter for the
 * drawing; edges climb to the row above, never crossing more than one column.
 */
export function generateMap(rng) {
  const rows = [];
  let nextId = 0;
  for (let row = 0; row < MAP_ROWS; row += 1) {
    const count = row === 0 ? 3 : randInt(rng, 3, 4);
    const columns = [0, 1, 2, 3].filter((col) => count === 4 || col !== 3 || roll(rng, 0.5)).slice(0, count);
    while (columns.length < count) columns.push(columns.length);
    const nodes = columns.map((col) => ({
      id: nextId++, row, col,
      x: 0.14 + col * 0.24 + (rng() - 0.5) * 0.05,
      kind: roomKind(rng, row),
      next: [], visited: false,
    }));
    rows.push(nodes);
  }
  const boss = { id: nextId++, row: MAP_ROWS, col: 1, x: 0.5, kind: 'boss', next: [], visited: false };
  rows.push([boss]);

  for (let row = 0; row < MAP_ROWS; row += 1) {
    const here = rows[row];
    const above = rows[row + 1];
    for (const node of here) {
      const reachable = above.filter((target) => Math.abs(target.col - node.col) <= 1 || above.length === 1);
      const first = pick(rng, reachable);
      node.next.push(first.id);
      if (reachable.length > 1 && roll(rng, 0.45)) {
        const second = pick(rng, reachable);
        if (second.id !== first.id) node.next.push(second.id);
      }
    }
    // No orphan rooms: every room above gets at least one road into it.
    for (const target of above) {
      if (!here.some((node) => node.next.includes(target.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        nearest.next.push(target.id);
      }
    }
  }

  const nodes = rows.flat();
  // Guarantee the climb offers a shop and a campfire somewhere in the middle floors.
  const middle = nodes.filter((node) => node.row >= 2 && node.row <= 5 && node.kind === 'battle');
  if (!nodes.some((node) => node.kind === 'shop') && middle.length > 0) middle[0].kind = 'shop';
  if (!nodes.some((node) => node.kind === 'rest' && node.row < MAP_ROWS - 1) && middle.length > 1) middle[1].kind = 'rest';
  return { rows, nodes, bossId: boss.id };
}

/** The node with this id. */
export function nodeById(map, id) {
  return map.nodes.find((node) => node.id === id);
}

/** Rooms the knight may enter next: the first floor at the start, then roads up. */
export function reachableNodes(run) {
  if (run.currentNodeId === null) return run.map.rows[0];
  const current = nodeById(run.map, run.currentNodeId);
  return current.next.map((id) => nodeById(run.map, id));
}
