// Card, relic and potion catalogue for Lanternfall. Pure data: the engine
// interprets the numeric fields, the renderer turns them into card text.

export const CARD_LIBRARY = [
  { id: 'ember-jab', name: 'Ember Jab', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', icon: 'flame', hue: 24, dmg: 7 },
  { id: 'glass-aegis', name: 'Glass Aegis', cost: 1, type: 'skill', rarity: 'starter', target: 'self', icon: 'shield', hue: 199, block: 7 },
  { id: 'wick-spark', name: 'Wick Spark', cost: 0, type: 'attack', rarity: 'starter', target: 'enemy', icon: 'spark', hue: 44, dmg: 3, draw: 1, exhaust: true },
  { id: 'tide-lash', name: 'Tide Lash', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'wave', hue: 186, dmg: 4, hits: 2 },
  { id: 'salt-ward', name: 'Salt Ward', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'ward', hue: 160, block: 8 },
  { id: 'brine-needle', name: 'Brine Needle', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'needle', hue: 96, dmg: 4, poison: 3 },
  { id: 'fog-veil', name: 'Fog Veil', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', icon: 'fog', hue: 262, weak: 2, draw: 1 },
  { id: 'cracked-bell', name: 'Cracked Bell', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'bell', hue: 38, dmg: 7, vuln: 1 },
  { id: 'oil-slick', name: 'Oil Slick', cost: 0, type: 'skill', rarity: 'common', target: 'enemy', icon: 'drop', hue: 84, vuln: 2, exhaust: true },
  { id: 'harbour-breath', name: 'Harbour Breath', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'breath', hue: 174, block: 5, draw: 2 },
  { id: 'gull-strike', name: 'Gull Strike', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'wing', hue: 210, dmg: 9 },
  { id: 'anchor-drop', name: 'Anchor Drop', cost: 2, type: 'attack', rarity: 'common', target: 'enemy', icon: 'anchor', hue: 222, dmg: 14 },
  { id: 'lantern-sweep', name: 'Lantern Sweep', cost: 1, type: 'attack', rarity: 'common', target: 'all', icon: 'beam', hue: 46, dmg: 5 },
  { id: 'keeper-stance', name: 'Keeper Stance', cost: 1, type: 'power', rarity: 'common', target: 'self', icon: 'stance', hue: 28, strength: 2 },
  { id: 'mending-flame', name: 'Mending Flame', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'mend', hue: 12, heal: 5, exhaust: true },
  { id: 'storm-glass', name: 'Storm Glass', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'storm', hue: 238, block: 13, draw: 1 },
  { id: 'venom-lantern', name: 'Venom Lantern', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'venom', hue: 118, dmg: 3, poison: 5 },
  { id: 'mirror-flare', name: 'Mirror Flare', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'mirror', hue: 52, special: 'mirror' },
  { id: 'undertow', name: 'Undertow', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', icon: 'undertow', hue: 196, dmg: 8, weak: 1 },
  { id: 'second-wick', name: 'Second Wick', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'wick', hue: 40, energy: 2, exhaust: true },
  { id: 'thorn-bulwark', name: 'Thorn Bulwark', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: 'thorn', hue: 132, thorns: 3, block: 6 },
  { id: 'deep-current', name: 'Deep Current', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: 'current', hue: 188, drawPerTurn: 1 },
  { id: 'blood-oil', name: 'Blood Oil', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'blood', hue: 352, selfDmg: 3, draw: 2, energy: 1 },
  { id: 'siren-song', name: 'Siren Song', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all', icon: 'song', hue: 286, weak: 2, vuln: 1 },
  { id: 'harpoon-line', name: 'Harpoon Line', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'harpoon', hue: 16, dmg: 11, draw: 1 },
  { id: 'prism-burst', name: 'Prism Burst', cost: 2, type: 'attack', rarity: 'rare', target: 'all', icon: 'prism', hue: 312, dmg: 11, vuln: 1 },
  { id: 'heart-of-tide', name: 'Heart of the Tide', cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: 'heart', hue: 176, energyPerTurn: 1, block: 8 },
  { id: 'eclipse-beam', name: 'Eclipse Beam', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'eclipse', hue: 268, dmg: 26 },
  { id: 'venom-bloom', name: 'Venom Bloom', cost: 1, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'bloom', hue: 104, special: 'venom' },
  { id: 'phoenix-oil', name: 'Phoenix Oil', cost: 2, type: 'skill', rarity: 'rare', target: 'self', icon: 'phoenix', hue: 20, heal: 10, strength: 1, exhaust: true },
  { id: 'tidal-reset', name: 'Tidal Reset', cost: 1, type: 'skill', rarity: 'rare', target: 'self', icon: 'reset', hue: 204, draw: 3, energy: 1 },
  { id: 'starfall-keeper', name: 'Starfall Keeper', cost: 3, type: 'power', rarity: 'rare', target: 'self', icon: 'star', hue: 48, strength: 3, regen: 2 },
];

export const STARTER_DECK = [
  'ember-jab', 'ember-jab', 'ember-jab', 'ember-jab', 'ember-jab',
  'glass-aegis', 'glass-aegis', 'glass-aegis', 'glass-aegis',
  'wick-spark',
];

export const RELIC_LIBRARY = [
  { id: 'brass-compass', name: 'Brass Compass', icon: 'compass', desc: 'Start each fight with 6 Block.' },
  { id: 'storm-lens', name: 'Storm Lens', icon: 'lens', desc: '+1 Energy on the first turn of each fight.' },
  { id: 'gull-feather', name: 'Gull Feather', icon: 'wing', desc: 'Draw 1 extra card on the first turn.' },
  { id: 'tide-purse', name: 'Tide Purse', icon: 'purse', desc: 'Gain 35% more gold from fights.' },
  { id: 'warm-coat', name: 'Warm Keeper Coat', icon: 'coat', desc: 'Heal 4 HP after every fight.' },
  { id: 'iron-wick', name: 'Iron Wick', icon: 'wick', desc: 'Start each fight with 1 Strength.' },
  { id: 'barnacle-plate', name: 'Barnacle Plate', icon: 'plate', desc: 'Gain 2 Thorns in every fight.' },
  { id: 'heart-lantern', name: 'Heart Lantern', icon: 'heart', desc: '+12 Max HP. Heal 12 now.' },
  { id: 'lucky-shell', name: 'Lucky Shell', icon: 'shell', desc: 'Card rewards offer a 4th choice.' },
  { id: 'ember-pocket', name: 'Ember Pocket', icon: 'flame', desc: 'The first Attack each fight costs 0.' },
];

export const POTION_LIBRARY = [
  { id: 'healing-draught', name: 'Healing Draught', icon: 'mend', hue: 350, desc: 'Heal 14 HP.' },
  { id: 'bright-oil', name: 'Bright Oil', icon: 'flame', hue: 42, desc: 'Gain 2 Energy and draw 2.' },
  { id: 'fog-bomb', name: 'Fog Bomb', icon: 'fog', hue: 262, desc: 'Deal 12 damage to ALL enemies.' },
  { id: 'iron-tonic', name: 'Iron Tonic', icon: 'shield', hue: 205, desc: 'Gain 14 Block.' },
];

export function cardById(id) {
  return CARD_LIBRARY.find((c) => c.id === id) || CARD_LIBRARY[0];
}
export function relicById(id) {
  return RELIC_LIBRARY.find((r) => r.id === id) || RELIC_LIBRARY[0];
}
export function potionById(id) {
  return POTION_LIBRARY.find((p) => p.id === id) || POTION_LIBRARY[0];
}

// Upgraded numbers, derived in one place so text and engine always agree.
export function effectiveCard(instance) {
  const base = cardById(instance.id);
  const e = { ...base, up: !!instance.up, uid: instance.uid };
  if (instance.up) {
    if (e.dmg) e.dmg += e.hits > 1 ? 2 : 3;
    if (e.block) e.block += 4;
    if (e.poison) e.poison += 2;
    if (e.heal) e.heal += 3;
    if (e.weak) e.weak += 1;
    if (e.vuln) e.vuln += 1;
    if (e.strength) e.strength += 1;
    if (e.thorns) e.thorns += 2;
    if (e.id === 'tidal-reset') e.draw += 1;
    if (e.id === 'second-wick') e.energy += 1;
    if (e.cost >= 2 && e.rarity === 'rare') e.cost -= 1;
  }
  return e;
}

export function describeCard(e) {
  const parts = [];
  if (e.special === 'mirror') parts.push('Deal damage equal to your Block.');
  if (e.special === 'venom') parts.push('Deal 4 damage, plus 2 per Poison on the target. Apply 3 Poison.');
  if (e.dmg) parts.push(`Deal ${e.dmg} damage${e.hits > 1 ? ` ${e.hits} times` : ''}${e.target === 'all' ? ' to ALL enemies' : ''}.`);
  if (e.block) parts.push(`Gain ${e.block} Block.`);
  if (e.poison && !e.special) parts.push(`Apply ${e.poison} Poison.`);
  if (e.weak) parts.push(`Apply ${e.weak} Weak${e.target === 'all' ? ' to ALL' : ''}.`);
  if (e.vuln) parts.push(`Apply ${e.vuln} Vulnerable${e.target === 'all' ? ' to ALL' : ''}.`);
  if (e.strength) parts.push(`Gain ${e.strength} Strength.`);
  if (e.thorns) parts.push(`Gain ${e.thorns} Thorns.`);
  if (e.regen) parts.push(`Gain ${e.regen} Regen.`);
  if (e.drawPerTurn) parts.push(`Draw ${e.drawPerTurn} extra card each turn.`);
  if (e.energyPerTurn) parts.push(`Gain ${e.energyPerTurn} extra Energy each turn.`);
  if (e.heal) parts.push(`Heal ${e.heal} HP.`);
  if (e.selfDmg) parts.push(`Lose ${e.selfDmg} HP.`);
  if (e.energy) parts.push(`Gain ${e.energy} Energy.`);
  if (e.draw) parts.push(`Draw ${e.draw} card${e.draw > 1 ? 's' : ''}.`);
  if (e.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}
