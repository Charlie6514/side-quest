// Catalog: everything buyable, house levels, daily challenges.
// Earning rate is ~50-140 coins/day (2 sessions with combos + challenges),
// so prices climb from "first day" trinkets to week-long goals.
const Data = (() => {

  const CHARACTER_SHOP = [
    { id: 'tooth',  name: 'Timmy',        price: 0,   desc: 'Your trusty tooth pal' },
    { id: 'cat',    name: 'Whisker',      price: 250, desc: 'Purrs when you brush' },
    { id: 'robot',  name: 'Brushbot',     price: 550, desc: 'Beep boop, plaque destroyed' },
    { id: 'wizard', name: 'Merlin Molar', price: 950, desc: 'Casts cavity-be-gone spells' },
  ];

  // Outfit slots, in draw order (bottom layer first).
  const SLOT_ORDER = ['pants', 'shirt', 'jacket', 'shoes', 'accessory', 'hat'];
  const OUTFIT_SLOTS = [
    { id: 'hat',       label: 'HATS' },
    { id: 'accessory', label: 'ACCESSORIES' },
    { id: 'shirt',     label: 'SHIRTS' },
    { id: 'jacket',    label: 'JACKETS' },
    { id: 'pants',     label: 'PANTS' },
    { id: 'shoes',     label: 'SHOES' },
  ];

  const OUTFIT_SHOP = [
    // hats & accessories (the original lineup)
    { id: 'bow',         slot: 'hat',       name: 'Pink Bow',     price: 60,  desc: 'Adorable and aerodynamic' },
    { id: 'cap',         slot: 'hat',       name: 'Red Cap',      price: 90,  desc: 'Sporty brushing energy' },
    { id: 'sunglasses',  slot: 'accessory', name: 'Cool Shades',  price: 130, desc: 'Deal with it' },
    { id: 'scarf',       slot: 'accessory', name: 'Cozy Scarf',   price: 160, desc: 'For chilly bathrooms' },
    { id: 'headphones',  slot: 'hat',       name: 'Headphones',   price: 220, desc: 'Brush to the beat' },
    { id: 'crown',       slot: 'hat',       name: 'Royal Crown',  price: 420, desc: 'Rule the sink kingdom' },
    // shirts
    { id: 'tee_red',     slot: 'shirt',     name: 'Red Tee',      price: 60,  desc: 'A classic. Ketchup-proof.' },
    { id: 'tee_stripes', slot: 'shirt',     name: 'Striped Tee',  price: 120, desc: 'Stripes make you brush faster' },
    { id: 'shirt_star',  slot: 'shirt',     name: 'Star Shirt',   price: 200, desc: 'You ARE the star' },
    // jackets
    { id: 'hoodie',       slot: 'jacket',   name: 'Cozy Hoodie',  price: 180, desc: 'Maximum snug' },
    { id: 'jacket_denim', slot: 'jacket',   name: 'Denim Jacket', price: 300, desc: 'Timelessly cool' },
    { id: 'robe_royal',   slot: 'jacket',   name: 'Royal Robe',   price: 550, desc: 'For fancy occasions only' },
    // pants
    { id: 'shorts',       slot: 'pants',    name: 'Comfy Shorts', price: 50,  desc: 'Breezy knees' },
    { id: 'jeans',        slot: 'pants',    name: 'Blue Jeans',   price: 130, desc: 'Denim for your roots' },
    { id: 'pants_gold',   slot: 'pants',    name: 'Golden Pants', price: 350, desc: 'Shiny. Very shiny.' },
    // shoes
    { id: 'sneakers',     slot: 'shoes',    name: 'Sneakers',     price: 80,  desc: 'Squeaky clean kicks' },
    { id: 'boots',        slot: 'shoes',    name: 'Red Boots',    price: 160, desc: 'Puddle-stomping approved' },
    { id: 'shoes_gold',   slot: 'shoes',    name: 'Golden Kicks', price: 400, desc: 'Walk like a champion' },
  ];

  const FURNITURE_SHOP = [
    { id: 'plant',     name: 'Happy Plant', price: 40,  desc: 'Waters itself. Probably.' },
    { id: 'rug',       name: 'Comfy Rug',   price: 55,  desc: 'Ties the room together' },
    { id: 'lamp',      name: 'Tall Lamp',   price: 65,  desc: 'Mood lighting unlocked' },
    { id: 'chair',     name: 'Wood Chair',  price: 70,  desc: 'For sitting. Revolutionary.' },
    { id: 'table',     name: 'Wood Table',  price: 95,  desc: 'Holds up to 3 snacks' },
    { id: 'sofa',      name: 'Plush Sofa',  price: 140, desc: 'Nap-certified' },
    { id: 'bookshelf', name: 'Bookshelf',   price: 160, desc: 'Full of dental journals' },
    { id: 'tv',        name: 'Retro TV',    price: 200, desc: 'Plays toothpaste ads' },
    { id: 'bed',       name: 'Cozy Bed',    price: 240, desc: 'Brush before you use it!' },
    { id: 'fishtank',  name: 'Fish Tank',   price: 320, desc: 'Fish have great teeth' },
    { id: 'piano',     name: 'Grand Piano', price: 450, desc: 'Plays victory jingles' },
    { id: 'trophy',    name: 'Gold Trophy', price: 600, desc: 'Champion of clean' },
  ];

  const HOUSE_LEVELS = [
    { id: 0, name: 'Starter Room', price: 0,    cols: 8,  rows: 5, wall: '#7a6a9e', wallDark: '#655687', floor: '#c9a06a', floorDark: '#b58c58' },
    { id: 1, name: 'Cozy House',   price: 800,  cols: 11, rows: 6, wall: '#6a8ea8', wallDark: '#577a93', floor: '#d4b078', floorDark: '#c09c64' },
    { id: 2, name: 'Grand Mansion', price: 2200, cols: 14, rows: 7, wall: '#9e6a8e', wallDark: '#875677', floor: '#e8d8a0', floorDark: '#d4c48c' },
  ];

  const ITEMS_SHOP = [
    { id: 'freeze', name: 'Streak Freeze', price: 100, desc: 'Protects your streak for one missed day (hold up to 3)', max: 3 },
  ];

  // Chores: camera-verified scrubbing sessions. Add a row here to add a chore.
  // Coins scale with length at the same coins/minute as brushing (~25/min base).
  const CHORES = [
    { id: 'counters', name: 'Scrub Counters', emoji: '🧽', minutes: 3 },
    { id: 'table',    name: 'Wipe the Table', emoji: '🧼', minutes: 3 },
    { id: 'dishes',   name: 'Wash Dishes',    emoji: '🍽️', minutes: 5 },
    { id: 'windows',  name: 'Wash Windows',   emoji: '🪟', minutes: 8 },
  ];
  const CHORES_PER_DAY = 3; // coin-earning chores per day

  // Daily challenges — 3 are picked per day, seeded by the date.
  const CHALLENGES = [
    { id: 'early_bird',  desc: 'Finish a session before 9am',   reward: 20, check: (s) => s.hour < 9 },
    { id: 'night_owl',   desc: 'Finish a session after 7pm',    reward: 20, check: (s) => s.hour >= 19 },
    { id: 'combo_max',   desc: 'Hit the MAX combo',             reward: 25, check: (s) => s.maxComboTier >= 4 },
    { id: 'tongue_hero', desc: 'Complete the tongue bonus',     reward: 15, check: (s) => s.tongueDone },
    { id: 'no_pause',    desc: 'Finish with zero pauses',       reward: 30, check: (s) => s.completed && s.pauses === 0 },
    { id: 'full_send',   desc: 'Complete a full session',       reward: 10, check: (s) => s.completed },
    { id: 'double_up',   desc: 'Brush twice today',             reward: 25, check: (s) => s.sessionsToday >= 2 },
    { id: 'combo_50',    desc: 'Reach combo x1.5 or higher',    reward: 15, check: (s) => s.maxComboTier >= 3 },
    { id: 'chore_champ', desc: 'Complete a chore quest',        reward: 20, check: (s) => s.choreDone },
  ];

  function todayKey(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  // Deterministic 3 challenges for a given date string.
  function challengesFor(dateKey) {
    let seed = 0;
    for (const ch of dateKey) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const pool = CHALLENGES.map((c, i) => i);
    const picked = [];
    for (let n = 0; n < 3; n++) {
      seed = (seed * 1103515245 + 12345) >>> 0;
      picked.push(pool.splice(seed % pool.length, 1)[0]);
    }
    return picked.map(i => CHALLENGES[i]);
  }

  return { CHARACTER_SHOP, OUTFIT_SHOP, SLOT_ORDER, OUTFIT_SLOTS, FURNITURE_SHOP, HOUSE_LEVELS, ITEMS_SHOP, CHORES, CHORES_PER_DAY, CHALLENGES, challengesFor, todayKey };
})();
