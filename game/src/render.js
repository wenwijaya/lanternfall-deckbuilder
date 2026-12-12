// Lanternfall renderer: turns run state into DOM. Main.js owns input and
// re-renders after every action; animations are CSS, floaters come from fx.

import { cardById, relicById, potionById, effectiveCard, describeCard } from './data-cards.js';
import { DIFFICULTIES, intentOf, reachableNodes, currentFloor, nodeLabel, cardCost, scoreOf } from './engine.js';
import { iconSvg, creatureSvg, keeperSvg, lighthouseSvg } from './art.js';

function esc(text) {
  return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function cardHtml(run, instance, opts) {
  const o = opts || {};
  const e = effectiveCard(instance);
  const cost = run && run.combat ? cardCost(run, instance) : e.cost;
  const unaffordable = run && run.combat && o.inHand && cost > run.combat.energy;
  const classes = ['card', `rarity-${e.rarity}`, unaffordable ? 'unaffordable' : '',
    o.selected ? 'selected' : ''].join(' ');
  const style = `--hue:${e.hue};${o.style || ''}`;
  const inner = `
    <div class="cost">${cost}</div>
    <div class="card-name">${esc(e.name)}${e.up ? '+' : ''}</div>
    <div class="card-art">${iconSvg(e.icon)}</div>
    <div class="card-type">${e.type} · ${e.rarity}</div>
    <div class="card-text">${esc(describeCard(e))}</div>
    ${o.keyHint ? `<div class="key-hint">${o.keyHint}</div>` : ''}`;
  if (o.action) {
    return `<button class="${classes}" style="${style}" data-action="${o.action}" data-arg="${instance.uid}" title="${esc(e.name)}">${inner}</button>`;
  }
  return `<div class="${classes}" style="${style}">${inner}</div>`;
}

function statusChips(status, isPlayer) {
  const chips = [];
  if (status.poison > 0) chips.push(`<span class="status-chip poison">POISON ${status.poison}</span>`);
  if (status.weak > 0) chips.push(`<span class="status-chip weak">WEAK ${status.weak}</span>`);
  if (status.vuln > 0) chips.push(`<span class="status-chip vuln">VULNERABLE ${status.vuln}</span>`);
  if (status.strength) chips.push(`<span class="status-chip strength">STRENGTH ${status.strength > 0 ? '+' : ''}${status.strength}</span>`);
  if (isPlayer) {
    if (status.thorns > 0) chips.push(`<span class="status-chip good">THORNS ${status.thorns}</span>`);
    if (status.regen > 0) chips.push(`<span class="status-chip good">REGEN ${status.regen}</span>`);
    if (status.drawPerTurn > 0) chips.push(`<span class="status-chip good">DRAW +${status.drawPerTurn}/TURN</span>`);
    if (status.energyPerTurn > 0) chips.push(`<span class="status-chip good">ENERGY +${status.energyPerTurn}/TURN</span>`);
  }
  return `<div class="status-row">${chips.join('')}</div>`;
}

function hpBar(hp, maxHp) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="unit-hp"><i style="width:${pct}%"></i><span>${hp} / ${maxHp} HP</span></div>`;
}

function intentHtml(run, enemy) {
  if (enemy.hp <= 0) return '';
  const move = intentOf(run, enemy);
  let icon = 'sword'; let text = '';
  if (move.kind === 'attack') {
    text = `ATTACK ${move.dmg}${move.hits > 1 ? ` × ${move.hits}` : ''}${move.poison ? ' + POISON' : ''}${move.vuln ? ' + VULN' : ''}`;
  } else if (move.kind === 'defend') { icon = 'shield'; text = `DEFEND +${move.block}`; }
  else if (move.kind === 'buff') { icon = 'star'; text = `BUFF${move.strength ? ` +${move.strength} STR` : ''}${move.block ? ` +${move.block} BLOCK` : ''}`; }
  else { icon = 'fog'; text = `DEBUFF${move.weak ? ` WEAK ${move.weak}` : ''}${move.vuln ? ` VULN ${move.vuln}` : ''}${move.poison ? ' POISON' : ''}`; }
  return `<div class="intent ${move.kind}">${iconSvg(icon)}<span>${text}</span><small>${esc(move.label)}</small></div>`;
}

function hudHtml(state) {
  const run = state.run;
  if (!run) return '';
  const hpPct = Math.max(0, (run.hp / run.maxHp) * 100);
  const relics = run.relics.map((id) => {
    const r = relicById(id);
    return `<div class="relic-chip" title="${esc(r.name)} — ${esc(r.desc)}">${iconSvg(r.icon)}</div>`;
  }).join('');
  const potions = run.potions.map((id, i) => {
    const p = potionById(id);
    return `<button class="potion-btn" style="--hue:${p.hue}" data-action="potion" data-arg="${i}" title="${esc(p.name)} — ${esc(p.desc)}">${iconSvg(p.icon)}</button>`;
  }).join('');
  return `<header class="hud">
    <div class="brand">${iconSvg('beam')}<div><b>LANTERNFALL</b><small>KEEPER OF THE HOLLOW TIDE</small></div></div>
    <div class="pill hp">${iconSvg('heart')}<span>${run.hp}/${run.maxHp}</span><div class="hpbar"><i style="width:${hpPct}%"></i></div></div>
    <div class="pill gold">${iconSvg('purse')}<span>${run.gold} gold</span></div>
    <div class="pill">${iconSvg('compass')}<span>Floor ${Math.max(1, currentFloor(run))} / 10</span></div>
    <button class="hud-btn" data-action="open-deck">${iconSvg('deck')} Deck (${run.deck.length})</button>
    <div class="relic-row">${relics}</div>
    <div class="potion-row">${potions}</div>
    <div class="hud-spacer"></div>
    <span class="seed-tag">${esc(run.seed)}</span>
    <button class="hud-btn" data-action="toggle-mute">${state.muted ? 'Muted' : 'Sound'}</button>
    <button class="hud-btn" data-action="open-help">Help</button>
  </header>`;
}

function titleHtml(state) {
  const diffs = Object.entries(DIFFICULTIES).map(([key, d]) => `
    <button class="diff-btn ${state.difficulty === key ? 'sel' : ''}" data-action="difficulty" data-arg="${key}">
      <b>${d.label}</b><span>${d.blurb} Start ${d.hp} HP · score ×${d.score}</span>
    </button>`).join('');
  return `<section class="screen title-screen">
    <div class="title-kicker">A ROGUELIKE DECKBUILDER OF THE HOLLOW TIDE</div>
    <h1>LANTERNFALL</h1>
    <p class="title-sub">You are the last keeper of a lighthouse the sea forgot. Draft a deck of ember,
      glass and tide, chart ten haunted rooms, and keep the light alive until dawn — or feed the Hollow Keeper.</p>
    <div class="title-how">
      <div class="how-card panel"><h3>${iconSvg('deck')} BUILD THE DECK</h3>
        <p>Win fights, draft 1 of 3 cards, buy and remove cards at the Tide Market, upgrade at rest. Every run drafts differently.</p></div>
      <div class="how-card panel"><h3>${iconSvg('sword')} READ THE INTENT</h3>
        <p>Every creature telegraphs its next move — attack, defend, buff or curse. Spend 3 Energy a turn to answer it.</p></div>
      <div class="how-card panel"><h3>${iconSvg('compass')} CHART THE TIDE</h3>
        <p>Ten floors of branching rooms: elites, events, shops, rests and caches. The Hollow Keeper ends every run, one way or another.</p></div>
    </div>
    <div class="difficulty-row">${diffs}</div>
    <div class="seed-row"><label for="seed-input">Run seed</label>
      <input id="seed-input" value="${esc(state.seedInput)}" maxlength="32" autocomplete="off">
      <button class="ghost-btn" data-action="random-seed">Random seed</button></div>
    <button class="big-btn" data-action="start-run">Light the Lantern — Start Run</button>
    ${state.best ? `<div class="best-line">Best crossing: ${state.best.score} points · ${state.best.outcome === 'win' ? 'reached dawn' : `fell on floor ${state.best.floor}`} · seed ${esc(state.best.seed)}</div>` : ''}
  </section>`;
}

const NODE_ICONS = { battle: 'sword', elite: 'skull', event: 'question', rest: 'rest', shop: 'shop', treasure: 'chest', boss: 'crown' };

function mapHtml(state) {
  const run = state.run;
  const reachable = new Set(reachableNodes(run).map((n) => `${n.floor}:${n.idx}`));
  let paths = '';
  for (const floor of run.map.floors) {
    for (const node of floor) {
      for (const edgeIdx of node.edges) {
        const target = run.map.floors[node.floor + 1][edgeIdx];
        const travelled = run.visited.includes(`${node.floor}:${node.idx}`) && run.visited.includes(`${target.floor}:${target.idx}`);
        const open = run.pos && run.pos.floor === node.floor && run.pos.idx === node.idx;
        paths += `<line x1="${node.x}" y1="${node.y}" x2="${target.x}" y2="${target.y}"
          stroke="${travelled ? '#ffd166' : open ? '#5eead4' : 'rgba(159,216,210,.34)'}"
          stroke-width="${travelled || open ? 5 : 3}" stroke-dasharray="${travelled || open ? '0' : '7 8'}" stroke-linecap="round"/>`;
      }
    }
  }
  let nodes = '';
  for (const floor of run.map.floors) {
    for (const node of floor) {
      const key = `${node.floor}:${node.idx}`;
      const isCurrent = run.pos && run.pos.floor === node.floor && run.pos.idx === node.idx;
      const cls = ['map-node', node.type, reachable.has(key) ? 'reachable' : '',
        run.visited.includes(key) ? 'visited' : '', isCurrent ? 'current' : '',
        !reachable.has(key) && !run.visited.includes(key) ? 'locked' : ''].join(' ');
      nodes += `<button class="${cls}" style="left:${node.x}px;top:${node.y}px"
        ${reachable.has(key) ? `data-action="enter-node" data-arg="${node.floor}:${node.idx}"` : 'disabled'}
        title="${nodeLabel(node.type)} — floor ${node.floor + 1}">
        ${iconSvg(NODE_ICONS[node.type])}<span class="node-type">${nodeLabel(node.type)}</span></button>`;
    }
    nodes += `<div class="floor-tag" style="left:${floor[0].x}px">FLOOR ${floor[0].floor + 1}</div>`;
  }
  const legend = Object.entries(NODE_ICONS).map(([type, icon]) =>
    `<span>${iconSvg(icon)}${nodeLabel(type)}</span>`).join('');
  return `<section class="screen">
    <div class="screen-title"><h2>Chart the Hollow Tide</h2><p>${esc(run.message)} Glowing rooms are reachable — the Hollow Keeper waits at floor 10.</p></div>
    <div class="map-wrap"><svg class="map-svg" viewBox="0 0 1200 560" preserveAspectRatio="none">${paths}</svg>${nodes}</div>
    <div class="map-legend">${legend}</div>
  </section>`;
}

function fxHtml(state) {
  const run = state.run;
  const c = run.combat;
  if (!c) return '';
  const parts = [];
  run.fx.forEach((fx, i) => {
    let x = 190; let y = 348;
    if (fx.target !== 'player') {
      const idx = c.enemies.indexOf(fx.target);
      const count = c.enemies.length;
      x = 1280 - 44 - 118 - (count - 1 - Math.max(0, idx)) * 262;
      if (fx.target && fx.target.boss) x = 940;
      y = fx.target && fx.target.boss ? 288 : 336;
    }
    x += fx.jitter || 0;
    y -= (i % 3) * 26;
    const frozen = state.shot ? ';animation:none;opacity:1' : '';
    parts.push(`<div class="floater ${fx.kind}" style="left:${x}px;top:${y}px${frozen}">${esc(fx.text)}</div>`);
    for (let s = 0; s < 5; s++) {
      const dx = (s - 2) * 34; const dy = -30 - ((s * 23) % 44);
      parts.push(`<span class="spark" style="left:${x}px;top:${y + 16}px;--dx:${dx}px;--dy:${dy}px${frozen}"></span>`);
    }
  });
  return `<div class="fx-layer">${parts.join('')}</div>`;
}

function combatHtml(state) {
  const run = state.run;
  const c = run.combat;
  const selected = c.hand.find((card) => card.uid === run.selectedUid);
  const needsTarget = selected && effectiveCard(selected).target === 'enemy';
  const enemies = c.enemies.map((enemy, i) => `
    <button class="enemy ${enemy.boss ? 'boss-unit' : ''} ${enemy.hp <= 0 ? 'dead' : ''} ${needsTarget && enemy.hp > 0 ? 'targetable' : ''}"
      data-action="enemy" data-arg="${i}" ${enemy.hp <= 0 ? 'disabled' : ''}>
      ${intentHtml(run, enemy)}
      ${creatureSvg(enemy.kind, enemy.hue, enemy.boss)}
      <div><span class="nameplate">${esc(enemy.name)}${enemy.elite ? ' · ELITE' : ''}</span></div>
      ${hpBar(enemy.hp, enemy.maxHp)}
      ${enemy.block > 0 ? `<div class="block-chip">${iconSvg('shield')} ${enemy.block} Block</div>` : ''}
      ${statusChips(enemy.status, false)}
    </button>`).join('');
  const hand = c.hand.map((instance, i) => {
    const mid = (c.hand.length - 1) / 2;
    const rot = (i - mid) * 3.4;
    const lift = Math.abs(i - mid) * 7;
    return cardHtml(run, instance, {
      inHand: true, action: 'card', keyHint: i < 9 ? String(i + 1) : '',
      selected: run.selectedUid === instance.uid,
      style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 2}`,
    });
  }).join('');
  const log = run.log.slice(-5).map((line) => `<div>${esc(line)}</div>`).join('');
  return `<section class="screen">
    <div class="combat-arena">
      <div class="combat-message">${esc(run.message)}</div>
      <div class="log-strip" ${c.enemies.some((e) => e.boss) ? 'style="left:18px;right:auto"' : ''}><b>KEEPER'S LOG</b>${log}</div>
      <div class="hero-zone">
        ${keeperSvg()}
        <div><span class="nameplate">The Keeper · Turn ${c.turn}</span></div>
        ${hpBar(run.hp, run.maxHp)}
        ${c.block > 0 ? `<div class="block-chip">${iconSvg('shield')} ${c.block} Block</div>` : ''}
        ${statusChips(c.player, true)}
      </div>
      <div class="enemies-zone">${enemies}</div>
      ${fxHtml(state)}
    </div>
    ${needsTarget ? `<div class="target-hint">Choose a target for ${esc(effectiveCard(selected).name)} — click a creature, or press Esc to cancel</div>` : ''}
    <div class="combat-bottom">
      <div class="energy-orb"><div><b>${c.energy}/${c.maxEnergy}</b><small>ENERGY</small></div></div>
      <button class="pile draw-pile" data-action="open-deck" title="Your draw pile — click to view the whole deck">
        <div class="pile-stack">${iconSvg('deck')}<span class="pile-count">${c.draw.length}</span></div><label>DRAW DECK</label></button>
      <div class="hand">${hand || '<div class="nameplate">Hand empty — end the turn</div>'}</div>
      <button class="end-turn" data-action="end-turn" ${run.busy ? 'disabled' : ''}>End Turn<small>SPACE / E</small></button>
      <div class="pile discard-pile"><div class="pile-stack">${iconSvg('wave')}<span class="pile-count">${c.discard.length}</span></div><label>DISCARD</label></div>
      <div class="pile exhaust-pile"><div class="pile-stack">${iconSvg('flame')}<span class="pile-count">${c.exhaust.length}</span></div><label>EXHAUST</label></div>
    </div>
  </section>`;
}

function rewardHtml(state) {
  const run = state.run;
  const reward = run.reward;
  const cards = reward.choices.map((instance) => cardHtml(run, instance, { action: 'reward-card' })).join('');
  const loot = [`<div class="loot-chip">${iconSvg('purse')} +${reward.gold} gold</div>`];
  if (reward.potion) loot.push(`<div class="loot-chip">${iconSvg(potionById(reward.potion).icon)} ${esc(potionById(reward.potion).name)}</div>`);
  if (reward.relic) {
    const r = relicById(reward.relic);
    loot.push(`<div class="loot-chip">${iconSvg(r.icon)} Relic: ${esc(r.name)} — ${esc(r.desc)}</div>`);
  }
  const byType = { attack: 0, skill: 0, power: 0 };
  let upgraded = 0;
  for (const card of run.deck) { byType[effectiveCard(card).type] += 1; if (card.up) upgraded += 1; }
  return `<section class="screen">
    <div class="screen-title" style="margin-top:34px"><h2>${reward.elite ? 'Elite Spoils' : 'The Tide Provides'}</h2>
      <p>${esc(run.message)} Draft one card into your deck (${run.deck.length} cards), or skip to keep it lean.</p></div>
    <div class="choice-row">${cards}</div>
    <div class="reward-loot">${loot.join('')}</div>
    <div class="reward-loot">
      <div class="loot-chip">${iconSvg('deck')} Your deck: ${byType.attack} attacks · ${byType.skill} skills · ${byType.power} powers · ${upgraded} upgraded</div>
      <div class="loot-chip">${iconSvg('heart')} ${run.hp}/${run.maxHp} HP · floor ${Math.max(1, currentFloor(run))} of 10 · boss at the far shore</div>
    </div>
    <div class="center-actions"><button class="ghost-btn" data-action="skip-reward">Skip card — take the gold</button></div>
  </section>`;
}

function shopHtml(state) {
  const run = state.run;
  const shop = run.shop;
  const cards = shop.cards.map((item, i) => `
    <div class="shop-item">${cardHtml(run, item.card, {})}
      <div><button class="price-tag" data-action="buy-card" data-arg="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>
        ${item.sold ? 'SOLD' : `${item.price} gold`}</button></div></div>`).join('');
  const relic = shop.relic.id ? relicById(shop.relic.id) : null;
  const potion = potionById(shop.potion.id);
  return `<section class="screen">
    <div class="screen-title"><h2>The Tide Market</h2><p>${esc(run.message)} You carry ${run.gold} gold and a deck of ${run.deck.length}.</p></div>
    <div class="shop-grid">${cards}</div>
    <div class="shop-services">
      <div class="service-card panel">${iconSvg(relic ? relic.icon : 'chest')}<h3>${relic ? esc(relic.name) : 'Relic Sold'}</h3>
        <p>${relic ? esc(relic.desc) : 'The shelf is empty.'}</p>
        <button class="price-tag" data-action="buy-relic" ${!relic || shop.relic.sold || run.gold < shop.relic.price ? 'disabled' : ''}>${shop.relic.sold ? 'SOLD' : `${shop.relic.price} gold`}</button></div>
      <div class="service-card panel">${iconSvg(potion.icon)}<h3>${esc(potion.name)}</h3><p>${esc(potion.desc)} Belt: ${run.potions.length}/3.</p>
        <button class="price-tag" data-action="buy-potion" ${shop.potion.sold || run.gold < shop.potion.price || run.potions.length >= 3 ? 'disabled' : ''}>${shop.potion.sold ? 'SOLD' : `${shop.potion.price} gold`}</button></div>
      <div class="service-card panel">${iconSvg('mend')}<h3>Hot Meal</h3><p>Heal 18 HP, here and now. Currently ${run.hp}/${run.maxHp}.</p>
        <button class="price-tag" data-action="shop-heal" ${shop.healed || run.gold < 40 || run.hp >= run.maxHp ? 'disabled' : ''}>${shop.healed ? 'EATEN' : '40 gold'}</button></div>
      <div class="service-card panel">${iconSvg('fog')}<h3>Forget a Card</h3><p>Remove one card from your deck forever. Thinner decks draw their best cards.</p>
        <button class="price-tag" data-action="open-remove" ${shop.removed || run.gold < shop.removePrice ? 'disabled' : ''}>${shop.removed ? 'FORGOTTEN' : `${shop.removePrice} gold`}</button></div>
    </div>
    <div class="center-actions"><button class="big-btn" data-action="leave-room">Leave the Market</button></div>
  </section>`;
}

function restHtml(state) {
  const run = state.run;
  const heal = Math.round(run.maxHp * 0.3);
  return `<section class="screen">
    <div class="screen-title"><h2>Keeper Rest</h2><p>${esc(run.message)} You are at ${run.hp}/${run.maxHp} HP with ${run.deck.length} cards.</p></div>
    <div class="rest-options">
      <button class="rest-card panel" data-action="rest-heal">${iconSvg('rest')}
        <h3>Sleep by the Stove</h3><p>Heal ${heal} HP (30% of max). Wake to gulls and weak tea, ready for the next room.</p></button>
      <button class="rest-card panel" data-action="open-upgrade">${iconSvg('flame')}
        <h3>Tend the Flame</h3><p>Upgrade one card in your deck permanently — bigger numbers, sometimes a cheaper cost. Choose carefully.</p></button>
    </div>
  </section>`;
}

function eventHtml(state) {
  const run = state.run;
  const ev = run.event;
  const body = ev.resolved
    ? `<div class="event-result">${esc(ev.resolved)}</div><button class="big-btn" data-action="leave-room">Back to the Chart</button>`
    : `<div class="event-choices">${ev.def.choices.map((choice, i) => `
        <button class="event-choice" data-action="event-choice" data-arg="${i}">
          <b>${esc(choice.label)}</b><span>${esc(choice.detail)}</span></button>`).join('')}</div>`;
  return `<section class="screen">
    <div class="event-panel panel">
      <div class="event-art">${iconSvg(ev.def.art)}</div>
      <h3>${esc(ev.def.title)}</h3>
      <p class="event-body">${esc(ev.def.body)}</p>
      ${body}
    </div>
  </section>`;
}

function treasureHtml(state) {
  const run = state.run;
  const t = run.treasure;
  const relic = t.relic ? relicById(t.relic) : null;
  return `<section class="screen">
    <div class="event-panel panel">
      <div class="event-art">${iconSvg('chest')}</div>
      <h3>A Sunken Cache</h3>
      <p class="event-body">A keeper's strongbox, barnacled shut, still warm from a lantern that burned a century ago.</p>
      <div class="reward-loot">
        <div class="loot-chip">${iconSvg('purse')} +${t.gold} gold</div>
        ${relic ? `<div class="loot-chip">${iconSvg(relic.icon)} ${esc(relic.name)} — ${esc(relic.desc)}</div>` : ''}
      </div>
      <div class="center-actions"><button class="big-btn" data-action="claim-treasure">Claim the Cache</button></div>
    </div>
  </section>`;
}

function endHtml(state) {
  const run = state.run;
  const won = run.outcome === 'win';
  const stats = [
    [scoreOf(run), 'Final Score'], [`${Math.max(1, currentFloor(run))} / 10`, 'Floor Reached'],
    [run.stats.fights, 'Fights Fought'], [run.stats.elites, 'Elites Faced'],
    [run.stats.cardsPlayed, 'Cards Played'], [run.stats.damageDealt, 'Damage Dealt'],
    [run.deck.length, 'Final Deck Size'], [run.relics.length, 'Relics Held'],
  ].map(([value, label]) => `<div class="stat-box panel"><b>${value}</b><span>${label}</span></div>`).join('');
  return `<section class="screen end-screen ${won ? '' : 'lose'}">
    <div class="title-kicker">${won ? 'THE LIGHT HOLDS' : 'THE LIGHT GOES OUT'}</div>
    <h2>${won ? 'DAWN BREAKS' : 'LANTERNFALL'}</h2>
    <p class="end-story">${esc(run.message)} Seed ${esc(run.seed)} on ${esc(run.diff.label)} — the same seed always charts the same tide.</p>
    <div class="stats-grid">${stats}</div>
    <div class="center-actions" style="margin-top:0">
      <button class="big-btn" data-action="restart-same">Retry This Seed</button>
      <button class="ghost-btn" data-action="to-title">New Crossing</button>
    </div>
  </section>`;
}

function modalHtml(state) {
  if (!state.modal) return '';
  const run = state.run;
  if (state.modal === 'help') {
    return `<div class="modal-backdrop" data-action="close-modal"><div class="modal panel" data-stop="1">
      <h3>How to Keep the Light</h3><p class="modal-sub">A complete run is ten floors. Draft well, read intents, and do not die.</p>
      <div class="help-grid">
        <div><b>Energy:</b> 3 per turn. Card costs are the blue orbs. Unspent Energy is lost.</div>
        <div><b>Intents:</b> the pill above each creature is its exact next move. Block before big hits.</div>
        <div><b>Block</b> absorbs damage, then resets at the start of your turn.</div>
        <div><b>Poison</b> ticks at the start of the victim's turn, ignoring Block, then fades by 1.</div>
        <div><b>Weak</b> cuts attack damage by 25%. <b>Vulnerable</b> raises damage taken by 50%.</div>
        <div><b>Exhaust</b> removes a card for the rest of the fight. Powers stay in play.</div>
        <div><kbd>1</kbd>–<kbd>9</kbd> select / play a card, then click a creature to target it.</div>
        <div><kbd>Space</kbd> or <kbd>E</kbd> ends the turn. <kbd>Esc</kbd> cancels. <kbd>D</kbd> deck, <kbd>H</kbd> help, <kbd>M</kbd> mute.</div>
        <div><b>Drafting:</b> skipping a reward keeps your deck lean. Removing starters is powerful.</div>
        <div><b>Relics &amp; potions</b> bend the rules — potions are the round bottles in the top bar.</div>
      </div>
      <div class="center-actions"><button class="big-btn" data-action="close-modal">Back to the Tide</button></div>
    </div></div>`;
  }
  const mode = state.modal;
  const titles = {
    deck: [`Your Deck — ${run.deck.length} cards`, 'Every card you have drafted this crossing. Click outside or press Esc to close.'],
    upgrade: ['Tend the Flame', 'Choose one card to upgrade permanently.'],
    remove: ['Forget a Card', 'Choose one card to remove from your deck forever.'],
  };
  const sorted = [...run.deck].sort((a, b) => {
    const ea = effectiveCard(a); const eb = effectiveCard(b);
    return ea.type.localeCompare(eb.type) || ea.name.localeCompare(eb.name);
  });
  const cards = sorted.map((instance) => cardHtml(run, instance,
    mode === 'deck' ? {} : { action: 'pick-deck-card' })).join('');
  return `<div class="modal-backdrop" data-action="close-modal"><div class="modal panel" data-stop="1">
    <h3>${titles[mode][0]}</h3><p class="modal-sub">${titles[mode][1]}</p>
    <div class="deck-grid">${cards}</div>
    <div class="center-actions"><button class="ghost-btn" data-action="close-modal">Close</button></div>
  </div></div>`;
}

export function renderApp(state) {
  const run = state.run;
  let screen = '';
  if (!run) screen = titleHtml(state);
  else if (run.screen === 'map') screen = mapHtml(state);
  else if (run.screen === 'combat') screen = combatHtml(state);
  else if (run.screen === 'reward') screen = rewardHtml(state);
  else if (run.screen === 'shop') screen = shopHtml(state);
  else if (run.screen === 'rest') screen = restHtml(state);
  else if (run.screen === 'event') screen = eventHtml(state);
  else if (run.screen === 'treasure') screen = treasureHtml(state);
  else if (run.screen === 'end') screen = endHtml(state);
  const hints = !run
    ? 'Keyboard and mouse · Enter starts · H help · M mute · fully offline, no network'
    : run.screen === 'combat'
      ? 'Click a card, then a creature · 1–9 select card · Space / E end turn · D deck · H help · Esc cancel'
      : 'Click a glowing room to travel · D deck · H help · M mute';
  return `
    <div class="stars"></div><div class="moon"></div>
    <div class="lighthouse-wrap">${lighthouseSvg()}</div>
    <div class="fogband f1"></div><div class="fogband f2"></div><div class="sea"></div>
    ${hudHtml(state)}
    ${screen}
    <div class="footer-hints">${hints}</div>
    ${modalHtml(state)}`;
}

export { cardById };
