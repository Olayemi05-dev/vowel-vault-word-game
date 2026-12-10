// Keyboard and mouse: one delegated click listener and one key listener, so a
// re-render never unwires the game.
import { VOWELS, isVowel } from './config.js';
import { placeVowel, recallBlank, selectBlank, startPlay } from './state.js';

export function wireInput(state, rng, onChange, onRestart) {
  const app = document.getElementById('app');

  app.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action], [data-vowel], [data-blank]');
    if (!target) return;
    if (target.dataset.action === 'start') {
      startPlay(state);
      onChange();
      return;
    }
    if (target.dataset.action === 'again') {
      onRestart();
      return;
    }
    if (target.dataset.vowel) {
      placeVowel(state, target.dataset.vowel, rng);
      onChange();
      return;
    }
    if (target.dataset.blank !== undefined) {
      const index = Number(target.dataset.blank);
      const slot = state.slots[index];
      if (slot.filled) recallBlank(state, index);
      else selectBlank(state, index);
      onChange();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      startPlay(state);
      onChange();
      return;
    }
    if (state.screen === 'over' && event.key === 'Enter') {
      onRestart();
      return;
    }
    if (state.screen !== 'play') return;
    const key = event.key.toUpperCase();
    if (isVowel(key) && VOWELS.includes(key)) {
      placeVowel(state, key, rng);
      onChange();
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const blanks = state.slots.map((s, i) => (s.blank ? i : -1)).filter((i) => i >= 0);
      const at = blanks.indexOf(state.selected);
      const next = event.key === 'ArrowRight' ? (at + 1) % blanks.length : (at - 1 + blanks.length) % blanks.length;
      selectBlank(state, blanks[next]);
      onChange();
      return;
    }
    if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault();
      recallBlank(state, state.selected);
      onChange();
    }
  });
}
