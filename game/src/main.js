// Vowel Vault: boot the game. A ?shot=start|play|end query stages one fixed scene
// for a screenshot; without it, a fresh game starts with a random seed.
import { mulberry32 } from './rng.js';
import { newGame } from './state.js';
import { render } from './render.js';
import { wireInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? '') || 1;
const rng = mulberry32(shot ? seed : (Date.now() % 2147483647) || 1);

let state = newGame(rng);
if (shot) stageShot(shot, state, rng);
render(state);

wireInput(state, rng, () => render(state), () => {
  // Replace the state's contents in place, so the input handlers wired above keep
  // pointing at this same object.
  const fresh = newGame(mulberry32((Date.now() % 2147483647) || 1));
  Object.assign(state, fresh);
  render(state);
});
