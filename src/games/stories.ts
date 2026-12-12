// Which region tells which story, and the button picture for it.
// Dino-Zeit: "Der Stein aus dem Weltall"; Los Cabos: Cabo Pulmo, "Das Meer ruht sich aus";
// Oberbayern: "Der Bartgeier kommt zurück"; Cancún: MUSA, "Das Museum unter Wasser";
// Weltall: "Die Maya und die Venus" (Dresdner Codex); Maya & Azteken: "Xólotl und der Axolotl".
export type StoryId = 'asteroid' | 'pulmo' | 'geier' | 'musa' | 'venus' | 'xolotl';

export const storyOfRegion: Record<string, StoryId> = { dinos: 'asteroid', loscabos: 'pulmo', oberbayern: 'geier', cancun: 'musa', weltall: 'venus', maya: 'xolotl' };

export const storyIcon: Record<StoryId, { name: string; emoji: string }> = {
  asteroid: { name: 'comet', emoji: '☄️' },
  pulmo: { name: 'fish', emoji: '🐠' },
  geier: { name: 'feather', emoji: '🪶' },
  musa: { name: 'coral', emoji: '🪸' },
  venus: { name: 'venus', emoji: '🌟' },
  xolotl: { name: 'xolo', emoji: '🐕' }
};
