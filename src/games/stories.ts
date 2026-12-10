// Which region tells which story, and the button picture for it.
// Dino-Zeit: "Der Stein aus dem Weltall"; Los Cabos: Cabo Pulmo, "Das Meer ruht sich aus".
export type StoryId = 'asteroid' | 'pulmo';

export const storyOfRegion: Record<string, StoryId> = { dinos: 'asteroid', loscabos: 'pulmo' };

export const storyIcon: Record<StoryId, { name: string; emoji: string }> = {
  asteroid: { name: 'comet', emoji: '☄️' },
  pulmo: { name: 'fish', emoji: '🐠' }
};
