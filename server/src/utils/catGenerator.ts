const CAT_NAMES = [
  'Sir Pounce, III',
  'Whiskers McGillicuddy',
  'Princess Barnaby',
  'Madame Shadow',
  'Captain Cheddar',
  'Mochi',
  'Inspector Meow',
  'Barnaby Jr.',
  'Lord Gumbo',
  'Ziggy',
  'Captain Claw',
  'Marshmallow',
  'Biscuit Checker',
  'Boots',
  'Buster',
  'Coco',
  'Garfield, Jr.',
  'Simba',
  'Felix the Neat'
];

const CAT_DESCRIPTIONS = [
  'Expert biscuit maker & professional napper. Enjoys sunny spots and judging humans.',
  'Specializes in high-speed hallway sprints at 3:00 AM. Opinionated about wet food brands.',
  'Looks like a cloud, behaves like a hurricane. Will knock your glass off the table with direct eye contact.',
  'A mysterious void that only speaks in soft chirps. Obsessed with cardboard boxes.',
  'Extremely orange. Zero thoughts behind those beautiful eyes. Purrs like a diesel engine.',
  'Professional blanket inspector. Demands chin scratches but only on her terms (exactly 3, no more).',
  'Always curious, always sniffing bags. Will supervise your showers with intense concern.',
  'Distinguished gentleman who wears a permanent tuxedo. High-speed judgement is his hobby.',
  'Professional laser pointer chaser. Has never caught it, but refuses to yield.',
  'Professional box squeezer. If it fits, he sits. If it does not fit, he still sits.',
  'Keyboard typist champion. Responsible for sending cryptic Slack messages to your manager.',
  'Dedicated shadow chaser. Frequently gets scared of his own reflection.',
  'Vocal critic of closed doors. Will scream until opened, then walk away.',
  'Avid solar beam collector. Can locate the exact warm rectangle in any room.'
];

const FUN_TAGS = [
  'Loves Tuna',
  '3AM Zoomies',
  'Chonky',
  'Single Braincell',
  'Judgmental',
  'Cardboard Lover',
  'Shower Monitor',
  'Void Energy',
  'Cuddle Monster',
  'Laser Pointer Pro',
  'Keyboard Camper',
  'Solar Powered'
];

export const generateCatProfile = (id: string, imageUrl: string) => {
  const nameIndex = Math.floor(Math.random() * CAT_NAMES.length);
  const name = CAT_NAMES[nameIndex];
  
  const descIndex = Math.floor(Math.random() * CAT_DESCRIPTIONS.length);
  const description = CAT_DESCRIPTIONS[descIndex];

  // Generate 2-3 random tags
  const tags: string[] = [];
  
  // Add a random distance tag
  const distance = `${(Math.random() * 5).toFixed(1)} Miles`;
  tags.push(distance);

  // Add 1-2 random fun personality tags
  const shuffledTags = [...FUN_TAGS].sort(() => 0.5 - Math.random());
  tags.push(shuffledTags[0]);
  if (Math.random() > 0.4) {
    tags.push(shuffledTags[1]);
  }

  return {
    _id: id || 'cat_' + Math.random().toString(36).substring(2, 9),
    name,
    description,
    imageUrl,
    tags,
    source: 'The Cat API',
    addedAt: new Date()
  };
};
