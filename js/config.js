/**
 * config.js — Sortify
 * Central configuration file.
 */

const CONFIG = Object.freeze({

  MODEL_PATH    : './model_tfjs/model.json',
  IMG_SIZE      : 128,
  NUM_CLASSES   : 8,
  MIN_CONFIDENCE: 0.0,

  MAX_FILE_SIZE : 5 * 1024 * 1024,
  ALLOWED_TYPES : ['image/jpeg', 'image/png', 'image/webp'],
  ALLOWED_EXT   : ['.jpg', '.jpeg', '.png', '.webp'],

  SCAN_DURATION : 800,
  LOAD_DURATION : 1600,
  BAR_DELAY     : 80,

  CATEGORIES: [
    {
      name      : 'Glass',
      icon      : 'glass',
      precision : 89,
      support   : 162,
      recyclable: true,
      badge     : 'Recyclable',
      binColor  : 'var(--green)',
      tip       : 'Rinse and place in the glass recycling bin. Remove lids first — they go in the metals bin. Never break glass before recycling.',
    },
    {
      name      : 'Paper',
      icon      : 'paper',
      precision : 83,
      support   : 150,
      recyclable: true,
      badge     : 'Recyclable',
      binColor  : 'var(--green)',
      tip       : 'Keep dry and place in the paper recycling bin. Shredded paper, newspaper and office paper are all accepted.',
    },
    {
      name      : 'Plastic',
      icon      : 'plastic',
      precision : 88,
      support   : 154,
      recyclable: true,
      badge     : 'Check label',
      binColor  : 'var(--green)',
      tip       : 'Check the recycling number on the bottom. Rinse before placing in the plastics bin. Not all plastics are accepted everywhere.',
    },
    {
      name      : 'Metal',
      icon      : 'metal',
      precision : 73,
      support   : 134,
      recyclable: true,
      badge     : 'Recyclable',
      binColor  : 'var(--green)',
      tip       : 'Rinse clean and place in the metal recycling bin. Aluminium cans and steel tins are both widely recyclable.',
    },
    {
      name      : 'Cardboard',
      icon      : 'cardboard',
      precision : 95,
      support   : 151,
      recyclable: true,
      badge     : 'Recyclable',
      binColor  : 'var(--green)',
      tip       : 'Flatten and place in the blue recycling bin. Remove tape and staples first. Keep dry — wet cardboard cannot be recycled.',
    },
    {
      name      : 'Trash',
      icon      : 'trash',
      precision : 91,
      support   : 138,
      recyclable: false,
      badge     : 'General waste',
      binColor  : 'var(--danger)',
      tip       : 'General waste bin only. Cannot be recycled. Consider whether it could be repaired or donated before disposing.',
    },
    {
      name      : 'Battery',
      icon      : 'battery',
      precision : 86,
      support   : 144,
      recyclable: false,
      badge     : 'Hazardous',
      binColor  : 'var(--danger)',
      tip       : 'Take to a battery collection point or electronics retailer. Never dispose with regular waste — chemicals can leach into soil.',
    },
    {
      name      : 'Biological',
      icon      : 'biological',
      precision : 89,
      support   : 157,
      recyclable: true,
      badge     : 'Compostable',
      binColor  : 'var(--green)',
      tip       : 'Add to compost bin or green waste collection. Rich in nutrients that return to soil when composted correctly.',
    },
  ],
});
