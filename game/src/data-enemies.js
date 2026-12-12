// Creatures of the Hollow Tide and the strange rooms between fights.
// Moves are cycled in order, so an intent is always honest and readable.

export const ENEMY_LIBRARY = [
  { id: 'fog-crab', name: 'Fog Crab', kind: 'crab', hue: 18, hp: [20, 26], tier: 1, moves: [
    { kind: 'attack', dmg: 7, label: 'Pincer Snap' }, { kind: 'defend', block: 8, label: 'Shell Up' },
    { kind: 'attack', dmg: 5, hits: 2, label: 'Double Pinch' } ] },
  { id: 'lantern-moth', name: 'Lantern Moth', kind: 'moth', hue: 46, hp: [17, 22], tier: 1, moves: [
    { kind: 'debuff', weak: 1, label: 'Dust Wings' }, { kind: 'attack', dmg: 8, label: 'Wing Buffet' },
    { kind: 'buff', strength: 2, label: 'Drink the Light' } ] },
  { id: 'brine-eel', name: 'Brine Eel', kind: 'eel', hue: 152, hp: [21, 27], tier: 1, moves: [
    { kind: 'attack', dmg: 6, poison: 2, label: 'Venom Bite' }, { kind: 'attack', dmg: 10, label: 'Coil Strike' },
    { kind: 'defend', block: 6, label: 'Slip Away' } ] },
  { id: 'pale-jelly', name: 'Pale Jelly', kind: 'jelly', hue: 286, hp: [24, 30], tier: 1, moves: [
    { kind: 'attack', dmg: 4, hits: 3, label: 'Sting Drift' }, { kind: 'debuff', vuln: 1, label: 'Glass Skin' },
    { kind: 'attack', dmg: 11, label: 'Bell Crush' } ] },
  { id: 'gull-wraith', name: 'Gull Wraith', kind: 'gull', hue: 205, hp: [24, 30], tier: 2, moves: [
    { kind: 'attack', dmg: 12, label: 'Dive Scream' }, { kind: 'buff', strength: 3, label: 'Storm Call' },
    { kind: 'attack', dmg: 6, hits: 2, label: 'Twin Talons' } ] },
  { id: 'hermit-knight', name: 'Hermit Knight', kind: 'hermit', hue: 32, hp: [36, 44], tier: 2, moves: [
    { kind: 'defend', block: 14, label: 'Raise the Door' }, { kind: 'attack', dmg: 13, label: 'Shell Lance' },
    { kind: 'attack', dmg: 8, vuln: 1, label: 'Crack Guard' } ] },
  { id: 'tide-witch', name: 'Tide Witch', kind: 'witch', hue: 264, hp: [31, 38], tier: 2, moves: [
    { kind: 'debuff', weak: 2, label: 'Ebb Curse' }, { kind: 'attack', dmg: 9, poison: 3, label: 'Black Water' },
    { kind: 'buff', strength: 2, block: 8, label: 'Moon Ritual' } ] },
  { id: 'drowned-choir', name: 'Drowned Choir', kind: 'choir', hue: 190, hp: [33, 40], tier: 2, moves: [
    { kind: 'attack', dmg: 5, hits: 3, label: 'Three Verses' }, { kind: 'debuff', vuln: 2, label: 'Open Wound Hymn' },
    { kind: 'attack', dmg: 15, label: 'Final Note' } ] },
  { id: 'reef-colossus', name: 'Reef Colossus', kind: 'colossus', hue: 96, hp: [64, 76], tier: 3, elite: true, moves: [
    { kind: 'attack', dmg: 16, label: 'Reef Fist' }, { kind: 'defend', block: 18, label: 'Coral Armour' },
    { kind: 'attack', dmg: 8, hits: 3, label: 'Barnacle Rain' }, { kind: 'buff', strength: 3, label: 'Tide Surge' } ] },
  { id: 'mirror-admiral', name: 'Mirror Admiral', kind: 'admiral', hue: 222, hp: [58, 70], tier: 3, elite: true, moves: [
    { kind: 'attack', dmg: 11, hits: 2, label: 'Twin Cutlasses' }, { kind: 'debuff', weak: 2, vuln: 1, label: 'False Orders' },
    { kind: 'attack', dmg: 20, label: 'Broadside' } ] },
  { id: 'hollow-keeper', name: 'The Hollow Keeper', kind: 'boss', hue: 348, hp: [128, 128], tier: 4, boss: true, moves: [
    { kind: 'attack', dmg: 14, label: 'Extinguish' }, { kind: 'debuff', weak: 2, vuln: 1, label: 'Snuff the Wick' },
    { kind: 'attack', dmg: 7, hits: 3, label: 'Three Dark Bells' }, { kind: 'buff', strength: 3, block: 14, label: 'Drink the Eclipse' },
    { kind: 'attack', dmg: 24, label: 'Lanternfall' } ] },
];

export const EVENT_LIBRARY = [
  { id: 'sunken-bell', title: 'The Sunken Bell', art: 'bell',
    body: 'A bronze bell rests in black water, still ringing a note only you can hear. Something glitters inside its mouth.',
    choices: [
      { label: 'Reach inside', detail: 'Gain 55 gold. Take 6 damage.', gold: 55, selfDmg: 6 },
      { label: 'Ring it softly', detail: 'Heal 10 HP and gain a random potion.', heal: 10, potion: true },
      { label: 'Walk away', detail: 'Nothing happens. The note follows you.', nothing: true } ] },
  { id: 'moth-market', title: 'Moths at the Window', art: 'moth',
    body: 'A parliament of moths has written an offer in dust on the glass: your weakest memory, for a brighter flame.',
    choices: [
      { label: 'Trade a memory', detail: 'Remove a random card. Gain a random relic.', removeRandom: true, relic: true },
      { label: 'Feed them oil', detail: 'Pay 30 gold. Upgrade a random card.', gold: -30, upgradeRandom: true },
      { label: 'Close the shutters', detail: 'Gain 8 Max HP.', maxHp: 8 } ] },
  { id: 'drowned-library', title: 'The Drowned Library', art: 'book',
    body: 'Shelves rise from the tide, every book open to the same page: a diagram of your own lantern, drawn from inside.',
    choices: [
      { label: 'Study the diagram', detail: 'Gain a random uncommon or rare card.', card: 'uncommon' },
      { label: 'Tear out a page', detail: 'Gain 40 gold. Start the next fight Weak.', gold: 40, nextWeak: 2 },
      { label: 'Read until dawn', detail: 'Heal 16 HP.', heal: 16 } ] },
  { id: 'tide-gambler', title: 'The Tide Gambler', art: 'dice',
    body: 'A crab in a waistcoat deals three shells on a rock. "Double your gold, keeper. The tide always pays someone."',
    choices: [
      { label: 'Bet 40 gold', detail: '50%: gain 90 gold. Otherwise lose 40.', gamble: 40 },
      { label: 'Ask for a loan', detail: 'Gain 35 gold and a Curse-like card: Blood Oil.', gold: 35, cardId: 'blood-oil' },
      { label: 'Decline politely', detail: 'Gain a random potion.', potion: true } ] },
];

export function enemyById(id) {
  return ENEMY_LIBRARY.find((e) => e.id === id) || ENEMY_LIBRARY[0];
}
