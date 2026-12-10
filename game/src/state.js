// The vault's rules: what a move does to the state. Pure logic, no DOM here.
import { DECOYS, KEYS, POINTS_COMBO, POINTS_CORRECT, POINTS_FLAWLESS, POINTS_VAULT, VAULTS, VOWELS, isVowel } from './config.js';
import { TIERS } from './words.js';
import { pick, shuffle } from './rng.js';

/** The vowels a vault's word needs, plus a few decoys to spend wrongly. */
function stockFor(word, rng) {
  const stock = { A: 0, E: 0, I: 0, O: 0, U: 0 };
  for (const ch of word) if (isVowel(ch)) stock[ch] += 1;
  for (let i = 0; i < DECOYS; i += 1) stock[pick(VOWELS, rng)] += 1;
  return stock;
}

function buildSlots(word) {
  return [...word].map((ch) => ({ ch, blank: isVowel(ch), filled: null, locked: false }));
}

function loadVault(state, index, rng) {
  state.vault = index;
  state.word = state.words[index];
  state.slots = buildSlots(state.word);
  state.stock = stockFor(state.word, rng);
  state.selected = state.slots.findIndex((s) => s.blank);
  state.vaultMistakes = 0;
}

export function newGame(rng) {
  const state = {
    screen: 'title',
    vault: 0,
    words: TIERS.map((tier) => pick(shuffle(tier, rng), rng)),
    word: '',
    slots: [],
    stock: {},
    selected: 0,
    keys: KEYS,
    score: 0,
    combo: 0,
    bestCombo: 0,
    cracked: 0,
    mistakes: 0,
    vaultMistakes: 0,
    message: 'Pick a vault to crack.',
    messageKind: 'info',
    won: false,
  };
  loadVault(state, 0, rng);
  return state;
}

export function startPlay(state) {
  state.screen = 'play';
  state.message = 'Place a vowel in the glowing slot.';
  state.messageKind = 'info';
}

function firstEmptyBlank(state) {
  return state.slots.findIndex((s) => s.blank && !s.filled);
}

function crackVault(state, rng) {
  state.score += POINTS_VAULT;
  if (state.vaultMistakes === 0) state.score += POINTS_FLAWLESS;
  state.cracked += 1;
  if (state.vault >= VAULTS - 1) {
    state.won = true;
    state.screen = 'over';
    state.message = 'Every vault stands open.';
    state.messageKind = 'good';
    return;
  }
  loadVault(state, state.vault + 1, rng);
  state.message = `Vault ${state.vault + 1} of ${VAULTS} — ${state.word.length} letters, ${state.slots.filter((s) => s.blank).length} vowels to place.`;
  state.messageKind = 'info';
}

export function selectBlank(state, index) {
  if (state.screen !== 'play') return;
  if (index >= 0 && index < state.slots.length && state.slots[index].blank) state.selected = index;
}

export function placeVowel(state, vowel, rng) {
  if (state.screen !== 'play') return;
  if ((state.stock[vowel] ?? 0) <= 0) {
    state.message = `No ${vowel} left in the stock — click a filled slot to take its vowel back.`;
    state.messageKind = 'info';
    return;
  }
  let target = state.selected;
  if (!state.slots[target].blank || state.slots[target].filled) target = firstEmptyBlank(state);
  if (target === -1) return;
  state.selected = target;
  const slot = state.slots[target];
  state.stock[vowel] -= 1;
  if (vowel === slot.ch) {
    slot.filled = vowel;
    slot.locked = true;
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    state.score += POINTS_CORRECT + (state.combo - 1) * POINTS_COMBO;
    state.message = `Correct! ${vowel} locks in${state.combo > 1 ? ` — combo x${state.combo}` : ''}.`;
    state.messageKind = 'good';
    if (firstEmptyBlank(state) === -1) crackVault(state, rng);
  } else {
    state.keys -= 1;
    state.combo = 0;
    state.mistakes += 1;
    state.vaultMistakes += 1;
    if (state.keys <= 0) {
      state.screen = 'over';
      state.won = false;
      state.message = 'The last key snaps. The vault seals shut.';
      state.messageKind = 'bad';
    } else {
      state.message = `Wrong — that slot needs a different vowel. ${state.keys} key${state.keys === 1 ? '' : 's'} left.`;
      state.messageKind = 'bad';
    }
  }
}

export function recallBlank(state, index) {
  if (state.screen !== 'play') return;
  const slot = state.slots[index];
  if (!slot || !slot.blank || !slot.filled) return;
  state.stock[slot.filled] += 1;
  state.message = `Took ${slot.filled} back into the stock.`;
  state.messageKind = 'info';
  slot.filled = null;
  slot.locked = false;
  state.selected = index;
}
