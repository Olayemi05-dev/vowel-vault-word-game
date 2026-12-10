// What the player sees: one HTML string per screen, rebuilt on every move.
import { KEYS, VAULTS, VOWELS } from './config.js';

function esc(ch) {
  return ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch;
}

function header(state) {
  const keys = Array.from({ length: KEYS }, (_, i) => `<span class="key ${i < state.keys ? 'lit' : 'spent'}">${i < state.keys ? '●' : '○'}</span>`).join('');
  return `<header class="topbar">
    <div class="brand">VOWEL VAULT</div>
    <div class="meters"><span>Vault ${Math.min(state.vault + 1, VAULTS)} of ${VAULTS}</span><span>Score <b>${state.score}</b></span><span class="keys" title="Keys left">${keys}</span></div>
  </header>`;
}

function tiles(state) {
  return `<div class="word" role="group" aria-label="The vault word">${state.slots
    .map((slot, i) => {
      if (!slot.blank) return `<span class="tile given">${esc(slot.ch)}</span>`;
      const cls = slot.filled ? 'tile filled' : i === state.selected ? 'tile blank selected' : 'tile blank';
      const label = slot.filled ? esc(slot.filled) : '?';
      return `<button class="${cls}" data-blank="${i}" aria-label="Blank ${i + 1}${slot.filled ? `, holding ${slot.filled}` : ''}">${label}</button>`;
    })
    .join('')}</div>`;
}

function tray(state) {
  return `<div class="tray" role="group" aria-label="Vowel stock">${VOWELS.map((v) => {
    const n = state.stock[v] ?? 0;
    return `<button class="vowel ${n === 0 ? 'empty' : ''}" data-vowel="${v}" ${n === 0 ? 'disabled' : ''}>${v}<span class="count">${n}</span></button>`;
  }).join('')}</div>
  <p class="hint">Click a vowel, then a blank — or type the vowel. Click a filled slot to take it back. Arrow keys move between blanks.</p>`;
}

function titleScreen(state) {
  return `<div class="panel title">
    <h1>VOWEL VAULT</h1>
    <p class="tagline">The consonants are given. The vowels are yours to place. Crack all five vaults.</p>
    <div class="howto">
      <h2>How to play</h2>
      <p><b>The twist:</b> each vault shows a word with its consonants given and its vowels hidden. Your stock holds exactly the vowels the word needs — plus two fakes. Spend them wisely: every wrong guess costs a key.</p>
      <p><b>Rules:</b> place vowels to complete the word and crack the vault. Five vaults, and the words get longer. You hold ${KEYS} keys — a wrong vowel costs one, and the vault seals shut when they are gone. A correct vowel scores 100, a streak adds 25 a step, cracking a vault adds 200, and a flawless vault adds 50.</p>
      <p><b>Controls:</b> click a vowel, then click a blank — or type the vowel on your keyboard. Arrow keys move between blanks. Backspace clears the selected slot. Click a filled slot to take its vowel back into the stock.</p>
    </div>
    <button class="big" data-action="start">Crack the first vault</button>
    <p class="foot">A word game in your browser. No install, no network, no account.</p>
  </div>`;
}

function playScreen(state) {
  return `${header(state)}
  <main class="panel play">
    <p class="vaultline">Vault ${state.vault + 1} — a ${state.word.length}-letter word, ${state.slots.filter((s) => s.blank).length} vowels to place</p>
    ${tiles(state)}
    ${tray(state)}
    <p class="feedback ${state.messageKind}" role="status">${esc(state.message)}</p>
  </main>`;
}

function overScreen(state) {
  const head = state.won ? 'Every vault stands open.' : 'The vault seals shut.';
  const sub = state.won
    ? `You cracked all ${VAULTS} vaults and walked away with the words.`
    : `You cracked ${state.cracked} of ${VAULTS} vaults before the last key snapped.`;
  return `${header(state)}
  <main class="panel over">
    <h1>${head}</h1>
    <p class="tagline">${sub}</p>
    <div class="stats">
      <div><span class="num">${state.score}</span><span class="lbl">Final score</span></div>
      <div><span class="num">${state.cracked}</span><span class="lbl">Vaults cracked</span></div>
      <div><span class="num">x${Math.max(state.bestCombo, 1)}</span><span class="lbl">Best streak</span></div>
      <div><span class="num">${state.mistakes}</span><span class="lbl">Wrong vowels</span></div>
    </div>
    <button class="big" data-action="again">Play again</button>
  </main>`;
}

export function render(state) {
  const app = document.getElementById('app');
  if (state.screen === 'title') app.innerHTML = titleScreen(state);
  else if (state.screen === 'play') app.innerHTML = playScreen(state);
  else app.innerHTML = overScreen(state);
}
