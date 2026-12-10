// Vowel Vault: the constants that tune the game. One vault per word, five vaults a game.
export const VAULTS = 5;
export const KEYS = 3;
export const VOWELS = ['A', 'E', 'I', 'O', 'U'];
export const DECOYS = 2;
export const POINTS_CORRECT = 100;
export const POINTS_COMBO = 25;
export const POINTS_VAULT = 200;
export const POINTS_FLAWLESS = 50;

export function isVowel(ch) {
  return VOWELS.includes(ch);
}
