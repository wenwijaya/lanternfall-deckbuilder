// Lanternfall boot and input: owns the app state, routes clicks and keys to
// the engine, sequences the enemy phase, and stages deterministic ?shot=
// scenes used for the entry screenshots (real renders of this same code).

import {
  createRun, enterNode, playCard, usePotion, beginEnemyPhase, enemyAct,
  beginPlayerTurn, claimRewardCard, finishReward, buyShopCard, buyShopRelic,
  buyShopPotion, shopHeal, removeDeckCard, upgradeDeckCard, resolveEventChoice,
  claimTreasure, backToMap, healPlayer, makeInstance, startCombat, scoreOf,
  currentFloor, addFx, addLog,
} from './engine.js';
import { effectiveCard } from './data-cards.js';
import { renderApp } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { randomSeedWord } from './rng.js';

const stage = document.getElementById('stage');
const scaler = document.getElementById('scaler');
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const state = {
  shot: !!shotMode,
  run: null,
  difficulty: params.get('difficulty') || 'storm',
  seedInput: params.get('seed') || randomSeedWord(null),
  modal: null,
  muted: false,
  best: loadBest(),
  bestSaved: false,
};

function loadBest() {
  try {
    const raw = localStorage.getItem('lanternfall-best');
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}
function saveBest() {
  const run = state.run;
  if (!run || !run.outcome || state.bestSaved) return;
  state.bestSaved = true;
  const entry = { score: scoreOf(run), outcome: run.outcome, floor: Math.max(1, currentFloor(run)), seed: run.seed };
  if (!state.best || entry.score > state.best.score) {
    state.best = entry;
    try { localStorage.setItem('lanternfall-best', JSON.stringify(entry)); } catch (err) { /* private mode */ }
  }
  if (run.outcome === 'win') sfx.win(); else sfx.lose();
}

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 900);
  scaler.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);

function render() {
  stage.innerHTML = renderApp(state);
  saveBest();
}

function scheduleFxClear() {
  if (shotMode || !state.run || !state.run.fx.length) return;
  const ids = new Set(state.run.fx.map((f) => f.id));
  setTimeout(() => {
    if (!state.run) return;
    state.run.fx = state.run.fx.filter((f) => !ids.has(f.id));
    render();
  }, 1350);
}

function shakeIfHurt(beforeHp) {
  if (state.run && state.run.hp < beforeHp) {
    stage.classList.remove('shake');
    void stage.offsetWidth;
    stage.classList.add('shake');
    sfx.hurt();
  }
}

function startRun(seed, difficulty) {
  state.run = createRun(seed || 'lanternfall', difficulty || state.difficulty);
  state.modal = null;
  state.bestSaved = false;
  sfx.turn();
  render();
}

function tryPlayCard(uid) {
  const run = state.run;
  if (!run || !run.combat || run.busy) return;
  const instance = run.combat.hand.find((c) => c.uid === uid);
  if (!instance) return;
  const e = effectiveCard(instance);
  if (e.target === 'enemy') {
    run.selectedUid = run.selectedUid === uid ? null : uid;
    sfx.click();
    render();
    return;
  }
  const beforeHp = run.hp;
  const result = playCard(run, uid, null);
  if (result.ok) {
    if (e.type === 'attack') sfx.hit();
    else if (e.block) sfx.block();
    else if (e.heal) sfx.heal();
    else sfx.card();
  } else sfx.click();
  shakeIfHurt(beforeHp);
  render();
  scheduleFxClear();
}

function clickEnemy(index) {
  const run = state.run;
  if (!run || !run.combat || run.busy || !run.selectedUid) return;
  const enemy = run.combat.enemies[index];
  const beforeHp = run.hp;
  const result = playCard(run, run.selectedUid, enemy);
  if (result.ok) {
    if (result.card.dmg >= 12 || result.card.special) sfx.heavyHit();
    else if (result.card.poison || result.card.special === 'venom') sfx.poison();
    else sfx.hit();
  }
  shakeIfHurt(beforeHp);
  render();
  scheduleFxClear();
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function endTurn() {
  const run = state.run;
  if (!run || !run.combat || run.combat.over || run.busy) return;
  run.busy = true;
  sfx.turn();
  const alive = beginEnemyPhase(run);
  render();
  scheduleFxClear();
  if (!alive) { run.busy = false; render(); return; }
  await wait(520);
  for (const enemy of run.combat.enemies) {
    if (enemy.hp <= 0 || run.hp <= 0 || run.combat.over) continue;
    const beforeHp = run.hp;
    enemyAct(run, enemy);
    shakeIfHurt(beforeHp);
    render();
    scheduleFxClear();
    await wait(620);
  }
  run.busy = false;
  if (run.hp > 0 && run.combat && !run.combat.over) {
    beginPlayerTurn(run);
    sfx.card();
  }
  render();
  scheduleFxClear();
}

function handleAction(action, arg, target) {
  const run = state.run;
  switch (action) {
    case 'difficulty': state.difficulty = arg; sfx.click(); render(); break;
    case 'random-seed': state.seedInput = randomSeedWord(null); sfx.click(); render(); break;
    case 'start-run': {
      const input = document.getElementById('seed-input');
      startRun(input ? input.value.trim() : state.seedInput, state.difficulty);
      break;
    }
    case 'restart-same': startRun(run.seed, run.difficulty); break;
    case 'to-title': state.run = null; state.modal = null; state.seedInput = randomSeedWord(null); render(); break;
    case 'enter-node': {
      const [floor, idx] = arg.split(':').map(Number);
      enterNode(run, run.map.floors[floor][idx]);
      sfx.turn(); render(); break;
    }
    case 'card': tryPlayCard(Number(arg)); break;
    case 'enemy': clickEnemy(Number(arg)); break;
    case 'end-turn': endTurn(); break;
    case 'potion': if (usePotion(run, Number(arg))) { sfx.heal(); render(); scheduleFxClear(); } break;
    case 'reward-card': claimRewardCard(run, Number(arg)); sfx.coin(); render(); break;
    case 'skip-reward': finishReward(run); sfx.coin(); render(); break;
    case 'buy-card': if (buyShopCard(run, Number(arg))) sfx.coin(); render(); break;
    case 'buy-relic': if (buyShopRelic(run)) sfx.coin(); render(); break;
    case 'buy-potion': if (buyShopPotion(run)) sfx.coin(); render(); break;
    case 'shop-heal': if (shopHeal(run)) sfx.heal(); render(); scheduleFxClear(); break;
    case 'open-remove': state.modal = 'remove'; render(); break;
    case 'open-upgrade': state.modal = 'upgrade'; render(); break;
    case 'pick-deck-card': {
      const uid = Number(arg);
      if (state.modal === 'upgrade') { upgradeDeckCard(run, uid); state.modal = null; backToMap(run); sfx.heal(); }
      else if (state.modal === 'remove') { removeDeckCard(run, uid, false); state.modal = null; sfx.card(); }
      render(); break;
    }
    case 'rest-heal': healPlayer(run, Math.round(run.maxHp * 0.3)); backToMap(run); sfx.heal(); render(); break;
    case 'event-choice': resolveEventChoice(run, Number(arg)); sfx.click(); render(); break;
    case 'claim-treasure': claimTreasure(run); sfx.coin(); render(); break;
    case 'leave-room': backToMap(run); sfx.click(); render(); break;
    case 'open-deck': if (run) { state.modal = 'deck'; render(); } break;
    case 'open-help': state.modal = 'help'; render(); break;
    case 'close-modal':
      if (target && target.closest('[data-stop]') && !target.closest('[data-action="close-modal"]')) return;
      state.modal = null; render(); break;
    case 'toggle-mute':
      state.muted = !state.muted;
      setMuted(state.muted);
      render(); break;
    default: break;
  }
}

stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  handleAction(el.dataset.action, el.dataset.arg, event.target);
});

window.addEventListener('keydown', (event) => {
  const run = state.run;
  if (event.target && event.target.tagName === 'INPUT') {
    if (event.key === 'Enter') handleAction('start-run');
    return;
  }
  if (event.key === 'Escape') {
    if (state.modal) { state.modal = null; render(); }
    else if (run && run.selectedUid) { run.selectedUid = null; render(); }
    return;
  }
  const key = event.key.toLowerCase();
  if (key === 'h') { state.modal = state.modal === 'help' ? null : 'help'; render(); return; }
  if (key === 'm') { handleAction('toggle-mute'); return; }
  if (!run) {
    if (event.key === 'Enter') handleAction('start-run');
    return;
  }
  if (key === 'd') { state.modal = state.modal === 'deck' ? null : 'deck'; render(); return; }
  if (run.screen === 'combat' && !state.modal) {
    if (event.key === ' ' || key === 'e') { event.preventDefault(); endTurn(); return; }
    const n = Number(event.key);
    if (n >= 1 && n <= 9 && run.combat.hand[n - 1]) tryPlayCard(run.combat.hand[n - 1].uid);
  }
});

// ---- deterministic screenshot scenes -------------------------------------
function stageRun(floor) {
  const run = createRun(params.get('seed') || 'hollow-tide-42', 'storm');
  state.run = run;
  // Walk a plausible visited path so the chart shows travelled roads.
  let idx = 1;
  for (let f = 0; f <= floor; f++) {
    const node = run.map.floors[f][Math.min(idx, run.map.floors[f].length - 1)];
    run.visited.push(`${node.floor}:${node.idx}`);
    node.done = true;
    run.pos = { floor: node.floor, idx: node.idx };
    if (node.edges.length) idx = node.edges[0];
  }
  return run;
}

function curateHand(run, specs) {
  run.combat.hand = specs.map(([id, up]) => makeInstance(id, up));
}

function shotCombat() {
  const run = stageRun(4);
  run.hp = 57; run.gold = 143;
  run.relics = ['brass-compass', 'iron-wick', 'tide-purse'];
  run.potions = ['healing-draught', 'fog-bomb', 'bright-oil'];
  run.deck.push(makeInstance('tide-lash'), makeInstance('venom-lantern', true),
    makeInstance('storm-glass'), makeInstance('lantern-sweep'), makeInstance('keeper-stance'),
    makeInstance('cracked-bell'), makeInstance('harbour-breath'));
  startCombat(run, 'battle', ['fog-crab', 'lantern-moth', 'brine-eel']);
  const c = run.combat;
  c.turn = 3; c.energy = 3; c.block = 8; c.player.strength = 1;
  c.enemies[0].hp = 17; c.enemies[0].moveIdx = 0; c.enemies[0].status.poison = 3;
  c.enemies[1].hp = 19; c.enemies[1].moveIdx = 2; c.enemies[1].status.weak = 1;
  c.enemies[2].hp = 24; c.enemies[2].moveIdx = 0; c.enemies[2].block = 6; c.enemies[2].status.vuln = 1;
  curateHand(run, [['tide-lash'], ['venom-lantern', true], ['storm-glass'], ['lantern-sweep'], ['keeper-stance']]);
  c.draw = run.deck.slice(0, 9).map((card) => ({ ...card }));
  c.discard = run.deck.slice(9, 13).map((card) => ({ ...card }));
  c.exhaust = [makeInstance('wick-spark')];
  run.selectedUid = c.hand[0].uid;
  run.log = ['Floor 5: Fog Crab, Lantern Moth, Brine Eel', 'You play Cracked Bell.', 'Brine Eel is Vulnerable.', 'Poison burns Fog Crab for 3.'];
  run.message = 'Turn 3 — three intents to answer with three Energy. Choose well, keeper.';
  addFx(run, '-12', 'crit', c.enemies[0]);
  run.fx[run.fx.length - 1].jitter = 30;
}

function shotMap() {
  const run = stageRun(4);
  run.hp = 57; run.gold = 143;
  run.relics = ['brass-compass', 'iron-wick', 'tide-purse'];
  run.potions = ['healing-draught', 'fog-bomb'];
  run.deck.push(makeInstance('tide-lash'), makeInstance('venom-lantern', true), makeInstance('storm-glass'));
  run.screen = 'map';
  run.message = 'Halfway across — the glowing rooms ahead are yours to choose.';
}

function shotReward() {
  const run = stageRun(5);
  run.hp = 49; run.gold = 96;
  run.relics = ['brass-compass', 'warm-coat'];
  run.potions = ['iron-tonic'];
  run.deck.push(makeInstance('tide-lash'), makeInstance('cracked-bell'), makeInstance('harbour-breath'), makeInstance('fog-veil'));
  run.reward = {
    gold: 54, taken: false, potion: 'fog-bomb', relic: 'storm-lens', elite: true,
    choices: [makeInstance('prism-burst'), makeInstance('mirror-flare', true), makeInstance('deep-current')],
  };
  run.screen = 'reward';
  run.message = 'The Reef Colossus breaks apart. Something valuable remains.';
}

function shotBoss() {
  const run = stageRun(9);
  run.hp = 46; run.maxHp = 86; run.gold = 212;
  run.relics = ['brass-compass', 'storm-lens', 'iron-wick', 'heart-lantern'];
  run.potions = ['healing-draught', 'bright-oil', 'fog-bomb'];
  run.deck.push(makeInstance('eclipse-beam'), makeInstance('heart-of-tide'), makeInstance('prism-burst', true),
    makeInstance('venom-bloom'), makeInstance('tidal-reset'), makeInstance('storm-glass', true),
    makeInstance('undertow'), makeInstance('starfall-keeper'));
  startCombat(run, 'boss', ['hollow-keeper']);
  const c = run.combat;
  c.turn = 6; c.energy = 3; c.block = 12; c.player.strength = 2; c.player.thorns = 3;
  c.enemies[0].hp = 91; c.enemies[0].moveIdx = 4;
  c.enemies[0].status.poison = 4; c.enemies[0].status.vuln = 1; c.enemies[0].status.strength = 1;
  curateHand(run, [['eclipse-beam'], ['prism-burst', true], ['venom-bloom'], ['tidal-reset'], ['storm-glass', true]]);
  c.draw = run.deck.slice(0, 11).map((card) => ({ ...card }));
  c.discard = run.deck.slice(11, 16).map((card) => ({ ...card }));
  c.exhaust = [makeInstance('second-wick'), makeInstance('phoenix-oil')];
  run.selectedUid = c.hand[0].uid;
  run.log = ['Floor 10: The Hollow Keeper', 'You play Starfall Keeper.', 'Poison burns The Hollow Keeper for 4.'];
  run.message = 'It is winding up Lanternfall — a crushing 24 damage. Block, burn, or end it now.';
}

function shotShop() {
  const run = stageRun(4);
  run.hp = 52; run.gold = 186;
  run.relics = ['tide-purse'];
  enterNode(run, { floor: 4, idx: run.pos.idx, type: 'shop' });
  run.shop.cards = [
    { card: makeInstance('harpoon-line'), price: 88, sold: false },
    { card: makeInstance('siren-song', true), price: 96, sold: false },
    { card: makeInstance('eclipse-beam'), price: 154, sold: false },
    { card: makeInstance('thorn-bulwark'), price: 79, sold: false },
  ];
  run.shop.relic = { id: 'lucky-shell', price: 150, sold: false };
}

if (shotMode === 'combat') shotCombat();
else if (shotMode === 'map') shotMap();
else if (shotMode === 'reward') shotReward();
else if (shotMode === 'boss') shotBoss();
else if (shotMode === 'shop') shotShop();

fitStage();
render();
