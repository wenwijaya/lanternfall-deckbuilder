// Lanternfall run engine: map generation, combat resolution, rewards, shops,
// rest sites and events. No DOM here; render.js draws whatever this holds.

import { CARD_LIBRARY, STARTER_DECK, RELIC_LIBRARY, POTION_LIBRARY, cardById, effectiveCard } from './data-cards.js';
import { ENEMY_LIBRARY, EVENT_LIBRARY, enemyById } from './data-enemies.js';
import { makeRng } from './rng.js';

export const DIFFICULTIES = {
  calm: { label: 'Calm Sea', hp: 88, enemyHp: 0.82, enemyDmg: 0.82, score: 1, blurb: 'A gentler tide. Learn the lantern.' },
  storm: { label: 'Storm Tide', hp: 78, enemyHp: 0.95, enemyDmg: 0.95, score: 1.5, blurb: 'The intended crossing.' },
  abyss: { label: 'Abyssal Dark', hp: 70, enemyHp: 1.15, enemyDmg: 1.15, score: 2.2, blurb: 'The fog knows your name.' },
};

let uidCounter = 1;
export function makeInstance(id, up) {
  return { uid: uidCounter++, id, up: !!up };
}

export function createRun(seed, difficultyKey) {
  const diff = DIFFICULTIES[difficultyKey] || DIFFICULTIES.storm;
  const rng = makeRng(seed + '|' + difficultyKey);
  const run = {
    screen: 'map', seed, difficulty: difficultyKey, diff, rng,
    hp: diff.hp, maxHp: diff.hp, gold: 60,
    deck: STARTER_DECK.map((id) => makeInstance(id)),
    relics: [], potions: ['healing-draught'],
    map: generateMap(rng), pos: null, visited: [],
    combat: null, reward: null, shop: null, event: null, treasure: null,
    selectedUid: null, busy: false, nextWeak: 0, fx: [], log: [],
    stats: { fights: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0 },
    outcome: null, message: 'Choose a lit room to begin the crossing.',
  };
  return run;
}

const NODE_LABELS = {
  battle: 'Fog Battle', elite: 'Elite Horror', event: 'Strange Room', rest: 'Keeper Rest',
  shop: 'Tide Market', treasure: 'Sunken Cache', boss: 'The Hollow Keeper',
};
export function nodeLabel(type) { return NODE_LABELS[type] || type; }

export function generateMap(rng) {
  const widths = [3, 3, 2, 3, 3, 2, 3, 3, 2, 1];
  const floors = widths.map((width, floor) => {
    const nodes = [];
    for (let idx = 0; idx < width; idx++) {
      let type = 'battle';
      if (floor === 9) type = 'boss';
      else if (floor === 0) type = 'battle';
      else if (floor === 4 && idx === 1) type = 'shop';
      else if (floor === 7 && idx === 1) type = 'rest';
      else if (floor === 8 && idx === 0) type = 'elite';
      else {
        type = rng.weighted([
          ['battle', 46], ['event', 16], ['elite', floor >= 3 ? 13 : 0],
          ['rest', floor >= 2 ? 11 : 0], ['shop', 8], ['treasure', 6],
        ]);
      }
      nodes.push({
        floor, idx, type, edges: [], done: false,
        x: 70 + floor * 118,
        y: width === 1 ? 268 : 104 + idx * (312 / (width - 1)) + rng.int(-12, 12),
      });
    }
    return nodes;
  });
  for (let f = 0; f < floors.length - 1; f++) {
    for (const node of floors[f]) {
      const next = floors[f + 1];
      const sorted = [...next].sort((a, b) => Math.abs(a.y - node.y) - Math.abs(b.y - node.y));
      node.edges = [sorted[0].idx];
      if (sorted[1] && rng.chance(0.55)) node.edges.push(sorted[1].idx);
      node.edges = [...new Set(node.edges)].sort((a, b) => a - b);
    }
    // Guarantee every room ahead can be reached from somewhere.
    for (const target of floors[f + 1]) {
      if (!floors[f].some((n) => n.edges.includes(target.idx))) {
        const nearest = [...floors[f]].sort((a, b) => Math.abs(a.y - target.y) - Math.abs(b.y - target.y))[0];
        nearest.edges = [...new Set([...nearest.edges, target.idx])].sort((a, b) => a - b);
      }
    }
  }
  return { floors };
}

export function reachableNodes(run) {
  if (!run.pos) return run.map.floors[0];
  if (run.pos.floor >= 9) return [];
  const here = run.map.floors[run.pos.floor][run.pos.idx];
  return here.edges.map((idx) => run.map.floors[run.pos.floor + 1][idx]);
}

export function currentFloor(run) {
  return run.pos ? run.pos.floor + 1 : 0;
}

function addFx(run, text, kind, target) {
  run.fx.push({ id: Math.random().toString(36).slice(2), text, kind, target, jitter: Math.floor(Math.random() * 44 - 22) });
  if (run.fx.length > 14) run.fx = run.fx.slice(-14);
}
function addLog(run, line) {
  run.log.push(line);
  if (run.log.length > 30) run.log = run.log.slice(-30);
}
export { addFx, addLog };

function randomCardId(run, minRarity) {
  const floor = currentFloor(run);
  const rarity = minRarity || run.rng.weighted([
    ['common', 48], ['uncommon', 38 + floor], ['rare', 9 + floor * 1.8],
  ]);
  const pool = CARD_LIBRARY.filter((c) => c.rarity === rarity);
  return run.rng.pick(pool).id;
}
export function randomRelicId(run) {
  const pool = RELIC_LIBRARY.filter((r) => !run.relics.includes(r.id));
  return pool.length ? run.rng.pick(pool).id : null;
}

export function enterNode(run, node) {
  run.pos = { floor: node.floor, idx: node.idx };
  run.visited.push(`${node.floor}:${node.idx}`);
  node.done = true;
  run.selectedUid = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type);
  } else if (node.type === 'shop') {
    run.shop = makeShop(run);
    run.screen = 'shop';
    run.message = 'The Tide Market surfaces for exactly one bell.';
  } else if (node.type === 'rest') {
    run.screen = 'rest';
    run.message = 'A dry stair, a warm stove, a moment to breathe.';
  } else if (node.type === 'event') {
    run.event = { def: run.rng.pick(EVENT_LIBRARY), resolved: null };
    run.screen = 'event';
  } else if (node.type === 'treasure') {
    const relic = randomRelicId(run);
    run.treasure = { gold: run.rng.int(35, 70), relic };
    run.screen = 'treasure';
  }
}

function encounterFor(run, kind) {
  const floor = currentFloor(run);
  if (kind === 'boss') return ['hollow-keeper'];
  if (kind === 'elite') {
    const elite = run.rng.pick(ENEMY_LIBRARY.filter((e) => e.elite)).id;
    return floor >= 8 && run.rng.chance(0.6) ? [elite, run.rng.pick(ENEMY_LIBRARY.filter((e) => e.tier === 1)).id] : [elite];
  }
  const tier1 = ENEMY_LIBRARY.filter((e) => e.tier === 1).map((e) => e.id);
  const tier2 = ENEMY_LIBRARY.filter((e) => e.tier === 2).map((e) => e.id);
  if (floor <= 1) return run.rng.shuffle(tier1).slice(0, 1);
  if (floor <= 2) return run.rng.shuffle(tier1).slice(0, run.rng.int(1, 2));
  if (floor <= 4) return run.rng.chance(0.35)
    ? [run.rng.pick(tier2), run.rng.pick(tier1)]
    : run.rng.shuffle(tier1).slice(0, 2);
  if (floor <= 7) return run.rng.chance(0.4)
    ? run.rng.shuffle(tier1).slice(0, 3)
    : [run.rng.pick(tier2), ...run.rng.shuffle(tier1).slice(0, run.rng.int(1, 2))];
  return [run.rng.pick(tier2), ...run.rng.shuffle([...tier1, ...tier2]).slice(0, run.rng.int(1, 2))];
}

export function spawnEnemy(run, id) {
  const def = enemyById(id);
  const floor = currentFloor(run);
  const base = run.rng.int(def.hp[0], def.hp[1]);
  const hp = Math.round(base * run.diff.enemyHp * (1 + Math.min(6, Math.max(0, floor - 1)) * 0.035));
  return {
    id, name: def.name, kind: def.kind, hue: def.hue, boss: !!def.boss, elite: !!def.elite,
    hp, maxHp: hp, block: 0, moveIdx: run.rng.int(0, def.moves.length - 1),
    status: { poison: 0, weak: 0, vuln: 0, strength: 0 },
  };
}

export function intentOf(run, enemy) {
  const def = enemyById(enemy.id);
  const move = def.moves[enemy.moveIdx % def.moves.length];
  const out = { ...move };
  if (move.dmg) out.dmg = Math.max(1, Math.round((move.dmg + enemy.status.strength) * run.diff.enemyDmg));
  return out;
}

export function startCombat(run, kind, forcedIds) {
  const ids = forcedIds || encounterFor(run, kind);
  const combat = {
    kind, enemies: ids.map((id) => spawnEnemy(run, id)),
    draw: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: 3, maxEnergy: 3, block: 0, turn: 1, over: false, firstAttackUsed: false,
    player: { poison: 0, weak: run.nextWeak || 0, vuln: 0, strength: 0, thorns: 0, regen: 0, drawPerTurn: 0, energyPerTurn: 0 },
  };
  run.nextWeak = 0;
  run.combat = combat;
  run.screen = 'combat';
  run.stats.fights += 1;
  if (kind === 'elite') run.stats.elites += 1;
  if (run.relics.includes('brass-compass')) combat.block += 6;
  if (run.relics.includes('storm-lens')) combat.energy += 1;
  if (run.relics.includes('iron-wick')) combat.player.strength += 1;
  if (run.relics.includes('barnacle-plate')) combat.player.thorns += 2;
  drawCards(run, 5 + (run.relics.includes('gull-feather') ? 1 : 0));
  run.message = kind === 'boss'
    ? 'The Hollow Keeper unfolds from the dark above the lamp room.'
    : 'The fog takes shape. Read their intents, then spend your light.';
  addLog(run, `Floor ${currentFloor(run)}: ${combat.enemies.map((e) => e.name).join(', ')}`);
}

export function drawCards(run, count) {
  const c = run.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (!c.draw.length) {
      if (!c.discard.length) return;
      c.draw = run.rng.shuffle(c.discard);
      c.discard = [];
      addLog(run, 'Discard pile reshuffled into the deck.');
    }
    c.hand.push(c.draw.pop());
  }
}

function modifiedDamage(base, attackerStatus, defenderStatus) {
  let dmg = base + (attackerStatus.strength || 0);
  if (attackerStatus.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (defenderStatus.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

export function damageEnemy(run, enemy, raw, ignoreBlock) {
  if (enemy.hp <= 0) return 0;
  let dmg = raw;
  if (!ignoreBlock && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, dmg);
    enemy.block -= absorbed;
    dmg -= absorbed;
    if (absorbed) addFx(run, `-${absorbed} BLOCK`, 'block', enemy);
  }
  enemy.hp = Math.max(0, enemy.hp - dmg);
  run.stats.damageDealt += dmg;
  addFx(run, dmg > 0 ? `-${dmg}` : '0', dmg >= 14 ? 'crit' : 'dmg', enemy);
  if (enemy.hp <= 0) addLog(run, `${enemy.name} dissolves into salt and sparks.`);
  return dmg;
}

export function damagePlayer(run, raw, source) {
  const c = run.combat;
  let dmg = raw;
  if (c && c.block > 0) {
    const absorbed = Math.min(c.block, dmg);
    c.block -= absorbed;
    dmg -= absorbed;
    if (absorbed) addFx(run, `-${absorbed} BLOCK`, 'block', 'player');
  }
  run.hp = Math.max(0, run.hp - dmg);
  if (dmg > 0) addFx(run, `-${dmg}`, 'hurt', 'player');
  if (source && dmg > 0) addLog(run, `${source} hits you for ${dmg}.`);
  if (run.hp <= 0) finishRun(run, false);
  return dmg;
}

export function healPlayer(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  if (run.hp > before) addFx(run, `+${run.hp - before} HP`, 'heal', 'player');
  return run.hp - before;
}

export function cardCost(run, instance) {
  const e = effectiveCard(instance);
  const c = run.combat;
  if (c && e.type === 'attack' && !c.firstAttackUsed && run.relics.includes('ember-pocket')) return 0;
  return e.cost;
}

export function canPlay(run, instance) {
  if (!run.combat || run.combat.over || run.busy) return false;
  return cardCost(run, instance) <= run.combat.energy;
}

export function playCard(run, uid, targetEnemy) {
  const c = run.combat;
  if (!c || c.over || run.busy) return { ok: false, reason: 'busy' };
  const index = c.hand.findIndex((card) => card.uid === uid);
  if (index < 0) return { ok: false, reason: 'gone' };
  const instance = c.hand[index];
  const e = effectiveCard(instance);
  const cost = cardCost(run, instance);
  if (cost > c.energy) return { ok: false, reason: 'energy' };
  if (e.target === 'enemy' && (!targetEnemy || targetEnemy.hp <= 0)) {
    return { ok: false, reason: 'target' };
  }
  c.energy -= cost;
  c.hand.splice(index, 1);
  run.selectedUid = null;
  run.stats.cardsPlayed += 1;
  if (e.type === 'attack') c.firstAttackUsed = true;
  addLog(run, `You play ${e.name}${e.up ? '+' : ''}.`);

  const targets = e.target === 'all' ? c.enemies.filter((en) => en.hp > 0)
    : e.target === 'enemy' ? [targetEnemy] : [];
  for (const enemy of targets) {
    if (e.special === 'mirror') {
      damageEnemy(run, enemy, modifiedDamage(Math.max(4, c.block), c.player, enemy.status));
    } else if (e.special === 'venom') {
      damageEnemy(run, enemy, modifiedDamage(4 + enemy.status.poison * 2, c.player, enemy.status));
      enemy.status.poison += e.up ? 5 : 3;
      addFx(run, 'POISON', 'poison', enemy);
    } else if (e.dmg) {
      const hits = e.hits || 1;
      for (let h = 0; h < hits && enemy.hp > 0; h++) {
        damageEnemy(run, enemy, modifiedDamage(e.dmg, c.player, enemy.status));
      }
    }
    if (enemy.hp > 0) {
      if (e.poison && !e.special) { enemy.status.poison += e.poison; addFx(run, `+${e.poison} POISON`, 'poison', enemy); }
      if (e.weak) { enemy.status.weak += e.weak; addFx(run, 'WEAK', 'debuff', enemy); }
      if (e.vuln) { enemy.status.vuln += e.vuln; addFx(run, 'VULNERABLE', 'debuff', enemy); }
    }
  }
  if (e.block) { c.block += e.block; addFx(run, `+${e.block} BLOCK`, 'block', 'player'); }
  if (e.strength) { c.player.strength += e.strength; addFx(run, `+${e.strength} STR`, 'buff', 'player'); }
  if (e.thorns) c.player.thorns += e.thorns;
  if (e.regen) c.player.regen += e.regen;
  if (e.drawPerTurn) c.player.drawPerTurn += e.drawPerTurn;
  if (e.energyPerTurn) c.player.energyPerTurn += e.energyPerTurn;
  if (e.heal) healPlayer(run, e.heal);
  if (e.selfDmg) damagePlayer(run, e.selfDmg, e.name);
  if (e.energy) { c.energy += e.energy; addFx(run, `+${e.energy} ENERGY`, 'energy', 'player'); }
  if (e.draw) drawCards(run, e.draw);

  if (e.type === 'power' || e.exhaust) c.exhaust.push(instance);
  else c.discard.push(instance);

  if (c.enemies.every((en) => en.hp <= 0)) winCombat(run);
  return { ok: true, card: e };
}

export function usePotion(run, index) {
  const id = run.potions[index];
  if (!id || run.busy) return false;
  const c = run.combat;
  if (id === 'healing-draught') healPlayer(run, 14);
  else if (!c || c.over) return false;
  else if (id === 'bright-oil') { c.energy += 2; drawCards(run, 2); addFx(run, '+2 ENERGY', 'energy', 'player'); }
  else if (id === 'fog-bomb') c.enemies.filter((e) => e.hp > 0).forEach((e) => damageEnemy(run, e, 12));
  else if (id === 'iron-tonic') { c.block += 14; addFx(run, '+14 BLOCK', 'block', 'player'); }
  run.potions.splice(index, 1);
  addLog(run, 'Potion used.');
  if (c && c.enemies.every((e) => e.hp <= 0)) winCombat(run);
  return true;
}

// Enemy phase is stepped one creature at a time so the UI can animate it.
export function beginEnemyPhase(run) {
  const c = run.combat;
  c.discard.push(...c.hand);
  c.hand = [];
  run.selectedUid = null;
  for (const enemy of c.enemies) {
    if (enemy.hp > 0 && enemy.status.poison > 0) {
      const tick = enemy.status.poison;
      enemy.status.poison -= 1;
      damageEnemy(run, enemy, tick, true);
      addLog(run, `Poison burns ${enemy.name} for ${tick}.`);
    }
    enemy.block = 0;
  }
  if (c.enemies.every((e) => e.hp <= 0)) { winCombat(run); return false; }
  return true;
}

export function enemyAct(run, enemy) {
  const c = run.combat;
  if (!c || c.over || enemy.hp <= 0 || run.hp <= 0) return;
  const move = intentOf(run, enemy);
  enemy.moveIdx += 1;
  addLog(run, `${enemy.name}: ${move.label}.`);
  if (move.kind === 'attack') {
    const hits = move.hits || 1;
    for (let h = 0; h < hits && run.hp > 0; h++) {
      const dmg = modifiedDamage(move.dmg - enemy.status.strength, enemy.status, c.player);
      damagePlayer(run, dmg, enemy.name);
      if (c.player.thorns > 0 && enemy.hp > 0) damageEnemy(run, enemy, c.player.thorns, true);
    }
    if (move.poison && run.hp > 0) { c.player.poison += move.poison; addFx(run, 'POISONED', 'poison', 'player'); }
    if (move.vuln && run.hp > 0) c.player.vuln += move.vuln;
  } else if (move.kind === 'defend') {
    enemy.block += move.block || 0;
    addFx(run, `+${move.block} BLOCK`, 'block', enemy);
  } else if (move.kind === 'buff') {
    if (move.strength) { enemy.status.strength += move.strength; addFx(run, `+${move.strength} STR`, 'buff', enemy); }
    if (move.block) enemy.block += move.block;
  } else if (move.kind === 'debuff') {
    if (move.weak) { c.player.weak += move.weak; addFx(run, 'WEAK', 'debuff', 'player'); }
    if (move.vuln) { c.player.vuln += move.vuln; addFx(run, 'VULNERABLE', 'debuff', 'player'); }
    if (move.poison) c.player.poison += move.poison;
  }
  if (enemy.status.weak > 0) enemy.status.weak -= 1;
  if (enemy.status.vuln > 0) enemy.status.vuln -= 1;
  if (c.enemies.every((e) => e.hp <= 0)) winCombat(run);
}

export function beginPlayerTurn(run) {
  const c = run.combat;
  if (!c || c.over || run.hp <= 0) return;
  c.turn += 1;
  run.stats.turns += 1;
  c.block = 0;
  c.energy = c.maxEnergy + c.player.energyPerTurn;
  c.firstAttackUsed = false;
  if (c.player.poison > 0) {
    const tick = c.player.poison;
    c.player.poison -= 1;
    run.hp = Math.max(0, run.hp - tick);
    addFx(run, `-${tick} POISON`, 'poison', 'player');
    if (run.hp <= 0) { finishRun(run, false); return; }
  }
  if (c.player.regen > 0) healPlayer(run, c.player.regen);
  if (c.player.weak > 0) c.player.weak -= 1;
  if (c.player.vuln > 0) c.player.vuln -= 1;
  drawCards(run, 5 + c.player.drawPerTurn);
  run.message = `Turn ${c.turn}. The lantern steadies. Spend your light.`;
}

export function winCombat(run) {
  const c = run.combat;
  if (!c || c.over) return;
  c.over = true;
  run.busy = false;
  healPlayer(run, 3 + (run.relics.includes('warm-coat') ? 4 : 0));
  if (c.kind === 'boss') { finishRun(run, true); return; }
  let gold = c.kind === 'elite' ? run.rng.int(38, 62) : run.rng.int(16, 34);
  if (run.relics.includes('tide-purse')) gold = Math.round(gold * 1.35);
  const choices = [];
  const count = run.relics.includes('lucky-shell') ? 4 : 3;
  const seen = new Set();
  while (choices.length < count) {
    const id = randomCardId(run, c.kind === 'elite' && choices.length === 0 ? run.rng.pick(['uncommon', 'rare']) : null);
    if (seen.has(id)) continue;
    seen.add(id);
    choices.push(makeInstance(id, run.rng.chance(0.12)));
  }
  run.reward = {
    gold, choices, taken: false,
    potion: run.rng.chance(0.4) && run.potions.length < 3 ? run.rng.pick(POTION_LIBRARY).id : null,
    relic: c.kind === 'elite' ? randomRelicId(run) : null,
    elite: c.kind === 'elite',
  };
  run.screen = 'reward';
  run.message = c.kind === 'elite' ? 'The elite horror breaks apart. Something valuable remains.' : 'The fog thins. Choose what the tide left behind.';
}

export function claimRewardCard(run, uid) {
  const reward = run.reward;
  if (!reward || reward.taken) return;
  const card = reward.choices.find((c) => c.uid === uid);
  if (card) {
    run.deck.push(card);
    addLog(run, `${cardById(card.id).name} added to your deck.`);
  }
  finishReward(run);
}

export function finishReward(run) {
  const reward = run.reward;
  if (!reward || reward.taken) return;
  reward.taken = true;
  run.gold += reward.gold;
  run.stats.goldEarned += reward.gold;
  if (reward.potion && run.potions.length < 3) run.potions.push(reward.potion);
  if (reward.relic) gainRelic(run, reward.relic);
  run.reward = null;
  run.combat = null;
  run.screen = 'map';
  run.message = 'The chart redraws itself. Pick the next lit room.';
}

export function gainRelic(run, id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === 'heart-lantern') { run.maxHp += 12; healPlayer(run, 12); }
  addLog(run, `Relic gained: ${id}.`);
}

function makeShop(run) {
  const cards = [];
  const seen = new Set();
  while (cards.length < 4) {
    const id = randomCardId(run);
    if (seen.has(id)) continue;
    seen.add(id);
    const rarity = cardById(id).rarity;
    const price = rarity === 'rare' ? run.rng.int(130, 170) : rarity === 'uncommon' ? run.rng.int(75, 105) : run.rng.int(45, 70);
    cards.push({ card: makeInstance(id, run.rng.chance(0.15)), price, sold: false });
  }
  return {
    cards,
    relic: { id: randomRelicId(run), price: 150, sold: false },
    potion: { id: run.rng.pick(POTION_LIBRARY).id, price: 45, sold: false },
    removePrice: 75, removed: false, healed: false,
  };
}

export function buyShopCard(run, index) {
  const item = run.shop.cards[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  run.deck.push(item.card);
  return true;
}
export function buyShopRelic(run) {
  const item = run.shop.relic;
  if (!item.id || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  gainRelic(run, item.id);
  return true;
}
export function buyShopPotion(run) {
  const item = run.shop.potion;
  if (item.sold || run.gold < item.price || run.potions.length >= 3) return false;
  run.gold -= item.price;
  item.sold = true;
  run.potions.push(item.id);
  return true;
}
export function shopHeal(run) {
  if (run.shop.healed || run.gold < 40 || run.hp >= run.maxHp) return false;
  run.gold -= 40;
  run.shop.healed = true;
  healPlayer(run, 18);
  return true;
}
export function removeDeckCard(run, uid, free) {
  const idx = run.deck.findIndex((c) => c.uid === uid);
  if (idx < 0) return false;
  if (!free) {
    if (!run.shop || run.shop.removed || run.gold < run.shop.removePrice) return false;
    run.gold -= run.shop.removePrice;
    run.shop.removed = true;
  }
  run.deck.splice(idx, 1);
  return true;
}
export function upgradeDeckCard(run, uid) {
  const card = run.deck.find((c) => c.uid === uid);
  if (!card || card.up) return false;
  card.up = true;
  return true;
}

export function resolveEventChoice(run, index) {
  const ev = run.event;
  if (!ev || ev.resolved) return;
  const choice = ev.def.choices[index];
  let result = 'The tide accepts your answer.';
  if (choice.gold) {
    if (choice.gold < 0 && run.gold < -choice.gold) { ev.resolved = 'You cannot afford that. The moths wait, unimpressed.'; return; }
    run.gold = Math.max(0, run.gold + choice.gold);
    if (choice.gold > 0) run.stats.goldEarned += choice.gold;
    result = choice.gold > 0 ? `You gain ${choice.gold} gold.` : `You pay ${-choice.gold} gold.`;
  }
  if (choice.selfDmg) { run.hp = Math.max(1, run.hp - choice.selfDmg); result += ` You take ${choice.selfDmg} damage.`; }
  if (choice.heal) { healPlayer(run, choice.heal); result += ` You heal ${choice.heal} HP.`; }
  if (choice.maxHp) { run.maxHp += choice.maxHp; run.hp += choice.maxHp; result = `Your lantern burns larger: +${choice.maxHp} Max HP.`; }
  if (choice.potion && run.potions.length < 3) { run.potions.push(run.rng.pick(POTION_LIBRARY).id); result += ' A potion joins your belt.'; }
  if (choice.relic) { const r = randomRelicId(run); if (r) gainRelic(run, r); result += ' A relic changes hands.'; }
  if (choice.removeRandom && run.deck.length > 5) {
    const victim = run.rng.pick(run.deck);
    run.deck = run.deck.filter((c) => c.uid !== victim.uid);
    result = `${cardById(victim.id).name} is forgotten. A relic takes its place.`;
  }
  if (choice.upgradeRandom) {
    const pool = run.deck.filter((c) => !c.up);
    if (pool.length) { const c = run.rng.pick(pool); c.up = true; result = `${cardById(c.id).name} is upgraded.`; }
  }
  if (choice.card) {
    const id = randomCardId(run, run.rng.pick(['uncommon', 'rare']));
    run.deck.push(makeInstance(id));
    result = `${cardById(id).name} is added to your deck.`;
  }
  if (choice.cardId) { run.deck.push(makeInstance(choice.cardId)); result += ` ${cardById(choice.cardId).name} joins your deck.`; }
  if (choice.nextWeak) run.nextWeak = choice.nextWeak;
  if (choice.gamble) {
    if (run.gold < choice.gamble) { ev.resolved = 'The crab shakes its head. You need 40 gold to bet.'; return; }
    run.gold -= choice.gamble;
    if (run.rng.chance(0.5)) { run.gold += 90; run.stats.goldEarned += 90; result = 'Three shells, one pearl. You win 90 gold!'; }
    else result = 'Empty shell. The crab bows and keeps your 40 gold.';
  }
  if (choice.nothing) result = 'You walk away. The bell keeps its secret.';
  ev.resolved = result;
}

export function claimTreasure(run) {
  if (!run.treasure) return;
  run.gold += run.treasure.gold;
  run.stats.goldEarned += run.treasure.gold;
  if (run.treasure.relic) gainRelic(run, run.treasure.relic);
  run.treasure = null;
  run.screen = 'map';
  run.message = 'Cache claimed. The chart redraws itself.';
}

export function backToMap(run) {
  run.shop = null;
  run.event = null;
  run.combat = null;
  run.screen = 'map';
  run.message = 'Pick the next lit room. The boss waits at the far shore.';
}

export function scoreOf(run) {
  const floor = currentFloor(run);
  const base = floor * 100 + run.stats.fights * 40 + run.stats.elites * 150
    + run.deck.length * 6 + run.relics.length * 60 + (run.outcome === 'win' ? 1000 : 0)
    + Math.max(0, run.hp) * 2;
  return Math.round(base * run.diff.score);
}

export function finishRun(run, won) {
  if (run.outcome) return;
  run.outcome = won ? 'win' : 'lose';
  run.screen = 'end';
  run.busy = false;
  run.message = won
    ? 'Dawn. The Hollow Keeper is only a coat on a hook, and the tide goes out singing.'
    : 'The lantern gutters, then darkens. Somewhere, another keeper strikes a match.';
}
