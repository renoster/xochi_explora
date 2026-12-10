// Which region tells which story, and the button picture for it.
// Dino-Zeit: "Der Stein aus dem Weltall"; Los Cabos: Cabo Pulmo, "Das Meer ruht sich aus";
// Oberbayern: "Der Bartgeier kommt zurück"; Cancún: MUSA, "Das Museum unter Wasser".
export type StoryId = 'asteroid' | 'pulmo' | 'geier' | 'musa';

export const storyOfRegion: Record<string, StoryId> = { dinos: 'asteroid', loscabos: 'pulmo', oberbayern: 'geier', cancun: 'musa' };

export const storyIcon: Record<StoryId, { name: string; emoji: string }> = {
  asteroid: { name: 'comet', emoji: '☄️' },
  pulmo: { name: 'fish', emoji: '🐠' },
  geier: { name: 'feather', emoji: '🪶' },
  musa: { name: 'coral', emoji: '🪸' }
};
