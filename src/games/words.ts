// "Wörter von früher": words she knows that come from Nahuatl, the language of the Aztecs.
// Only words with a clear Nahuatl origin (Merriam-Webster, Dictionary.com, OED); "chocolate" is disputed, so it is not here.
export interface Word {
  id: 'kakao' | 'tomate' | 'avocado' | 'kojote' | 'chili' | 'axolotl';
  /** As the Aztecs wrote it (shown under the picture once found). */
  nahuatl: string;
  de: string;
  es: string;
  /** Painted picture (content/ui.json icons) and the emoji of the drawn look. The axolotl is Xochi herself. */
  icon: string;
  emoji: string;
}

export const WORDS: Word[] = [
  { id: 'kakao', nahuatl: 'cacahuatl', de: 'Kakao', es: 'cacao', icon: 'cacao', emoji: '🍫' },
  { id: 'tomate', nahuatl: 'tomatl', de: 'Tomate', es: 'tomate', icon: 'tomato', emoji: '🍅' },
  { id: 'avocado', nahuatl: 'ahuacatl', de: 'Avocado', es: 'aguacate', icon: 'avocado', emoji: '🥑' },
  { id: 'kojote', nahuatl: 'coyotl', de: 'Kojote', es: 'coyote', icon: 'coyote', emoji: '🐺' },
  { id: 'chili', nahuatl: 'chilli', de: 'Chili', es: 'chile', icon: 'chili', emoji: '🌶️' },
  { id: 'axolotl', nahuatl: 'axolotl', de: 'Axolotl', es: 'ajolote', icon: 'axolotl', emoji: '🦎' }
];
