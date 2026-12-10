// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh game with scripted moves, so the frame is what a short game
// really looks like and the same seed always gives the same frame.
import { VOWELS } from './config.js';
import { placeVowel, selectBlank, startPlay } from './state.js';

/** Fill every blank of the current vault with its correct vowel, cracking it. */
function crackCurrentVault(state, rng) {
  const vault = state.vault;
  while (state.screen === 'play' && state.vault === vault) {
    const index = state.slots.findIndex((s) => s.blank && !s.filled);
    if (index === -1) break;
    selectBlank(state, index);
    placeVowel(state, state.slots[index].ch, rng);
  }
}

/** A vowel in stock that is not the right one for this slot, for the wrong move. */
function wrongVowelFor(state, index) {
  const correct = state.slots[index].ch;
  for (const v of VOWELS) {
    if (v !== correct && (state.stock[v] ?? 0) > 0) return v;
  }
  return null;
}

/** Set `state` to the named scene (start, play or end; any other name is start). */
export function stageShot(name, state, rng) {
  if (name === 'play') {
    startPlay(state);
    crackCurrentVault(state, rng);
    const blanks = state.slots.map((s, i) => (s.blank ? i : -1)).filter((i) => i >= 0);
    if (blanks.length >= 2) {
      // One correct fill, then one wrong guess, so the frame shows a locked vowel,
      // a lost key and the feedback line.
      selectBlank(state, blanks[0]);
      placeVowel(state, state.slots[blanks[0]].ch, rng);
      const wrong = wrongVowelFor(state, blanks[1]);
      if (wrong) {
        selectBlank(state, blanks[1]);
        placeVowel(state, wrong, rng);
      }
    } else if (blanks.length === 1) {
      const wrong = wrongVowelFor(state, blanks[0]);
      if (wrong) {
        selectBlank(state, blanks[0]);
        placeVowel(state, wrong, rng);
      }
    }
    return;
  }
  if (name === 'end') {
    startPlay(state);
    for (let v = 0; v < 5; v += 1) crackCurrentVault(state, rng);
    return;
  }
  // start (or anything else): the title screen, untouched.
}
