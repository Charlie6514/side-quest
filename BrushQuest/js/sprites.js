// All pixel art lives here as character-map grids. '.' = transparent.
// Each sprite has its own palette; 'E' is the eye letter (swapped to blink color when blinking).
const Sprites = (() => {

  // ---------- characters (16x16) ----------
  const CHARACTERS = {
    tooth: {
      name: 'Timmy',
      pal: { K: '#1a1230', W: '#ffffff', w: '#d8e2f0', E: '#1a1230', P: '#ff9db8' },
      blink: 'W',
      grid: [
        '...KKKKKKKKKK...',
        '..KWWWWWWWWWWK..',
        '.KWWWWWWWWWWWWK.',
        '.KWWWWWWWWWWWWK.',
        'KWWWWWWWWWWWWWWK',
        'KWWEEWWWWWWEEWWK',
        'KWWEEWWWWWWEEWWK',
        'KWWWWWWWWWWWWWWK',
        'KWPPWKWWWWKWPPWK',
        '.KWWWWKKKKWWWWK.',
        '.KWWWWWWWWWWWWK.',
        '.KWWWWWWWWWWWWK.',
        '..KWWWWKKWWWWK..',
        '..KWWWK..KWWWK..',
        '...KWWK..KWWK...',
        '...KKKK..KKKK...',
      ],
    },
    cat: {
      name: 'Whisker',
      pal: { K: '#1a1230', O: '#ff9d5c', o: '#e0824a', E: '#1a1230', P: '#ff9db8', W: '#ffffff' },
      blink: 'O',
      grid: [
        '..KK........KK..',
        '.KooK......KooK.',
        '.KOOOKKKKKKOOOK.',
        '.KOOOOOOOOOOOOK.',
        'KOOOOOOOOOOOOOOK',
        'KOOEEOOOOOOEEOOK',
        'KOOEEOOOOOOEEOOK',
        'KOOOOOOPPOOOOOOK',
        'KOPPOKOOOOKOPPOK',
        '.KOOOOKKKKOOOOK.',
        '.KOOOOOOOOOOOOK.',
        '.KOOOWWWWWWOOOK.',
        '..KOOWWWWWWOOK..',
        '...KWWOOOOWWK...',
        '...KWWKOOKWWK...',
        '....KKK..KKK....',
      ],
    },
    robot: {
      name: 'Brushbot',
      pal: { K: '#1a1230', G: '#aab2c8', g: '#7d8498', E: '#5cc9ff', Y: '#ffcc33', W: '#ffffff' },
      blink: 'g',
      grid: [
        '.......KK.......',
        '......KYYK......',
        '.......KK.......',
        '..KKKKKKKKKKKK..',
        '.KGGGGGGGGGGGGK.',
        '.KGEEGGGGGGEEGK.',
        '.KGEEGGGGGGEEGK.',
        '.KGGGGGGGGGGGGK.',
        '.KGKKKKKKKKKKGK.',
        '.KGKWKWKWKWKKGK.',
        '.KGGGGGGGGGGGGK.',
        '..KKKKKKKKKKKK..',
        '...KGGgGGgGGK...',
        '...KGGGGGGGGK...',
        '....KGGKKGGK....',
        '....KKK..KKK....',
      ],
    },
    wizard: {
      name: 'Merlin Molar',
      pal: { K: '#1a1230', W: '#ffffff', V: '#8a5cf0', v: '#6a3fd0', Y: '#ffcc33', E: '#1a1230', P: '#ff9db8' },
      blink: 'W',
      grid: [
        '.......KK.......',
        '......KVVK......',
        '.....KVVVVK.....',
        '....KVVYVVVK....',
        '...KVvVVVVvVK...',
        '.KKKKKKKKKKKKKK.',
        'KWWEEWWWWWWEEWWK',
        'KWWEEWWWWWWEEWWK',
        'KWWWWWWWWWWWWWWK',
        'KWPPWKWWWWKWPPWK',
        '.KWWWWKKKKWWWWK.',
        '.KWWWWWWWWWWWWK.',
        '.KWWWWWWWWWWWWK.',
        '..KWWWWKKWWWWK..',
        '..KWWWK..KWWWK..',
        '...KKKK..KKKK...',
      ],
    },
  };

  // ---------- accessories (16x16 overlays) ----------
  const OUTFITS = {
    bow: {
      name: 'Pink Bow',
      pal: { K: '#1a1230', R: '#ff6b9d', r: '#d94f80' },
      grid: [
        '..KK.....KK.....',
        '.KRRK.K.KRRK....',
        '.KRRRKRKRRRK....',
        '.KRRKrrrKRRK....',
        '..KK.KKK.KK.....',
        '................',
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................', '................',
      ],
    },
    cap: {
      name: 'Red Cap',
      pal: { K: '#1a1230', R: '#ff5c5c', r: '#d13f3f', W: '#ffffff' },
      grid: [
        '....KKKKKKK.....',
        '..KKRRRRRRRKK...',
        '.KRRRRWWRRRRRK..',
        '.KRRRRWWRRRRRKK.',
        '.KrrrrrrrrrrrrrK',
        '..KKKKKKKKKKKKK.',
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................', '................',
      ],
    },
    sunglasses: {
      name: 'Cool Shades',
      pal: { K: '#1a1230', D: '#232338', S: '#4a4a6a' },
      grid: [
        '................', '................', '................', '................',
        'KKKKKKKKKKKKKKKK',
        '.KDDSK.KK.KDDSK.',
        '.KDDDK....KDDDK.',
        '..KKK......KKK..',
        '................', '................',
        '................', '................', '................', '................',
        '................', '................',
      ],
    },
    scarf: {
      name: 'Cozy Scarf',
      pal: { K: '#1a1230', R: '#ff5c5c', Y: '#ffcc33' },
      grid: [
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................', '................',
        '.KRRYRRYRRYRRK..',
        '.KRRRRRRRRRRRK..',
        '....KRRK........',
        '....KRYK........',
        '....KKKK........',
        '................',
      ],
    },
    headphones: {
      name: 'Headphones',
      pal: { K: '#1a1230', B: '#5cc9ff', b: '#3a9fd4' },
      grid: [
        '...KKKKKKKKKK...',
        '..KBBKKKKKKBBK..',
        '..KBK......KBK..',
        '..KBK......KBK..',
        '.KKBKK....KKBKK.',
        '.KBBBK....KBBBK.',
        '.KBbBK....KBbBK.',
        '.KKKKK....KKKKK.',
        '................', '................',
        '................', '................', '................', '................',
        '................', '................',
      ],
    },
    crown: {
      name: 'Royal Crown',
      pal: { K: '#1a1230', Y: '#ffcc33', y: '#d4a017', R: '#ff5c5c' },
      grid: [
        '..K...KK...K....',
        '..KK.KYYK.KK....',
        '..KYKYRRYKYK....',
        '..KYYYYYYYYK....',
        '..KyyyyyyyyK....',
        '...KKKKKKKK.....',
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................', '................',
      ],
    },

    // ---- shirts (torso rows 10-13, below every character's mouth) ----
    tee_red: {
      name: 'Red Tee',
      pal: { K: '#1a1230', R: '#ff5c5c', r: '#d13f3f' },
      grid: [
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................', '................',
        '.KRRRRRRRRRRRRK.',
        'KRrKRRRRRRRRKrRK',
        'KKKKRRRRRRRRKKKK',
        '...KKKKKKKKKK...',
        '................',
        '................',
      ],
    },
    tee_stripes: {
      name: 'Striped Tee',
      pal: { K: '#1a1230', R: '#ff6b9d', W: '#ffffff' },
      grid: [
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................', '................',
        '.KRRRRRRRRRRRRK.',
        'KWWKWWWWWWWWKWWK',
        'KKKKRRRRRRRRKKKK',
        '...KKKKKKKKKK...',
        '................',
        '................',
      ],
    },
    shirt_star: {
      name: 'Star Shirt',
      pal: { K: '#1a1230', B: '#5cc9ff', Y: '#ffcc33' },
      grid: [
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................', '................',
        '.KBBBBYYBBBBBBK.',
        'KBBKBYYYYBBBKBBK',
        'KKKKBBYYBBBBKKKK',
        '...KKKKKKKKKK...',
        '................',
        '................',
      ],
    },

    // ---- jackets (over shirts, rows 9-14, a size bigger) ----
    hoodie: {
      name: 'Cozy Hoodie',
      pal: { K: '#1a1230', L: '#5df086', l: '#38b85f' },
      grid: [
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................',
        '..KLLLLLLLLLLK..',
        '.KLLLLLLLLLLLLK.',
        'KLLKLLKKKKLLKLLK',
        'KKKKLLKllKLLKKKK',
        '...KLLLLLLLLK...',
        '...KKKKKKKKKK...',
        '................',
      ],
    },
    jacket_denim: {
      name: 'Denim Jacket',
      pal: { K: '#1a1230', B: '#4a7fd4', b: '#3a66ad', W: '#ffffff' },
      grid: [
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................', '................',
        '.KBBBBBBBBBBBBK.',
        'KBbKBBBWWBBBKbBK',
        'KKKKBBBWWBBBKKKK',
        '..KBBBBWWBBBBK..',
        '..KKKKKKKKKKKK..',
        '................',
      ],
    },
    robe_royal: {
      name: 'Royal Robe',
      pal: { K: '#1a1230', V: '#8a5cf0', v: '#6a3fd0', Y: '#ffcc33' },
      grid: [
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................', '................',
        '.KVVVVVVVVVVVVK.',
        'KVvKVVVYYVVVKvVK',
        'KKKKVVVYYVVVKKKK',
        '..KVVVVYYVVVVK..',
        '..KVVVVYYVVVVK..',
        '..KKKKKKKKKKKK..',
      ],
    },

    // ---- pants (rows 12-15) ----
    shorts: {
      name: 'Comfy Shorts',
      pal: { K: '#1a1230', C: '#d8b06a', c: '#b8925a' },
      grid: [
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '..KCCCCCCCCCCK..',
        '..KCCCK..KCCCK..',
        '..KKKKK..KKKKK..',
        '................',
      ],
    },
    jeans: {
      name: 'Blue Jeans',
      pal: { K: '#1a1230', B: '#4a7fd4', b: '#3a66ad' },
      grid: [
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '..KBBBBBBBBBBK..',
        '..KBBBK..KBBBK..',
        '..KBbBK..KBbBK..',
        '..KKKKK..KKKKK..',
      ],
    },
    pants_gold: {
      name: 'Golden Pants',
      pal: { K: '#1a1230', Y: '#ffcc33', y: '#d4a017' },
      grid: [
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '..KYYYYYYYYYYK..',
        '..KYYYK..KYYYK..',
        '..KYyYK..KYyYK..',
        '..KKKKK..KKKKK..',
      ],
    },

    // ---- shoes (rows 13-15) ----
    sneakers: {
      name: 'Sneakers',
      pal: { K: '#1a1230', W: '#ffffff', B: '#5cc9ff' },
      grid: [
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................', '................',
        '.KWWWBK..KBWWWK.',
        '.KKKKKK..KKKKKK.',
      ],
    },
    boots: {
      name: 'Red Boots',
      pal: { K: '#1a1230', R: '#ff5c5c', r: '#d13f3f' },
      grid: [
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................',
        '..KRRRK..KRRRK..',
        '.KRRRrK..KrRRRK.',
        '.KKKKKK..KKKKKK.',
      ],
    },
    shoes_gold: {
      name: 'Golden Kicks',
      pal: { K: '#1a1230', Y: '#ffcc33', y: '#d4a017' },
      grid: [
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................', '................', '................', '................',
        '................', '................',
        '.KYYYyK..KyYYYK.',
        '.KKKKKK..KKKKKK.',
      ],
    },
  };

  // ---------- furniture (8px per tile) ----------
  const FURNITURE_ART = {
    rug: {
      w: 2, h: 1,
      pal: { K: '#1a1230', R: '#c95c8a', r: '#a34470', Y: '#ffcc33' },
      grid: [
        'KKKKKKKKKKKKKKKK',
        'KRRRRRRRRRRRRRRK',
        'KRYrrrrrrrrrrYRK',
        'KRrRRRRRRRRRRrRK',
        'KRrRRRRRRRRRRrRK',
        'KRYrrrrrrrrrrYRK',
        'KRRRRRRRRRRRRRRK',
        'KKKKKKKKKKKKKKKK',
      ],
    },
    plant: {
      w: 1, h: 1,
      pal: { K: '#1a1230', L: '#5df086', l: '#38b85f', N: '#b06a3a', n: '#8a5230' },
      grid: [
        '..KLLK..',
        '.KLlLLK.',
        'KLLKLlLK',
        '.KKLLKK.',
        '..KLLK..',
        '.KNNNNK.',
        '.KnNNnK.',
        '..KKKK..',
      ],
    },
    lamp: {
      w: 1, h: 2,
      pal: { K: '#1a1230', Y: '#ffcc33', y: '#ffe28a', G: '#7d8498' },
      grid: [
        '.KKKKKK.',
        'KYyyyyYK',
        'KYyyyyYK',
        '.KYYYYK.',
        '..KKKK..',
        '...KG...',
        '...KG...',
        '...KG...',
        '...KG...',
        '...KG...',
        '...KG...',
        '...KG...',
        '...KG...',
        '..KGGK..',
        '.KGGGGK.',
        '.KKKKKK.',
      ],
    },
    chair: {
      w: 1, h: 1,
      pal: { K: '#1a1230', N: '#b06a3a', n: '#8a5230' },
      grid: [
        'KNK.....',
        'KNK.....',
        'KNNNNNNK',
        'KnnnnnnK',
        'KNK..KNK',
        'KNK..KNK',
        'KNK..KNK',
        'KKK..KKK',
      ],
    },
    table: {
      w: 2, h: 1,
      pal: { K: '#1a1230', N: '#b06a3a', n: '#8a5230' },
      grid: [
        'KKKKKKKKKKKKKKKK',
        'KNNNNNNNNNNNNNNK',
        'KnnnnnnnnnnnnnnK',
        '.KNK.......KNK..',
        '.KNK.......KNK..',
        '.KNK.......KNK..',
        '.KNK.......KNK..',
        '.KKK.......KKK..',
      ],
    },
    bookshelf: {
      w: 2, h: 2,
      pal: { K: '#1a1230', N: '#b06a3a', n: '#8a5230', R: '#ff5c5c', B: '#5cc9ff', L: '#5df086', Y: '#ffcc33', V: '#8a5cf0' },
      grid: [
        'KKKKKKKKKKKKKKKK',
        'KNNNNNNNNNNNNNNK',
        'KNKRKBKLKKYKVKNK',
        'KNKRKBKLKKYKVKNK',
        'KNKRKBKLKKYKVKNK',
        'KNnnnnnnnnnnnnNK',
        'KNKVKYKKRKBKLKNK',
        'KNKVKYKKRKBKLKNK',
        'KNKVKYKKRKBKLKNK',
        'KNnnnnnnnnnnnnNK',
        'KNKBKLKYKKVKRKNK',
        'KNKBKLKYKKVKRKNK',
        'KNKBKLKYKKVKRKNK',
        'KNNNNNNNNNNNNNNK',
        'KKKKKKKKKKKKKKKK',
        '.KK..........KK.',
      ],
    },
    bed: {
      w: 2, h: 2,
      pal: { K: '#1a1230', B: '#5cc9ff', b: '#3a9fd4', W: '#ffffff', w: '#d8e2f0', N: '#b06a3a' },
      grid: [
        'KKKK............',
        'KNNK............',
        'KNNKKKKKKKKKKKK.',
        'KNKWWWWKBBBBBBK.',
        'KNKWwwWKBBBBBBKK',
        'KNKWWWWKBbBbBbKN',
        'KNKKKKKKBBBBBBKN',
        'KNKBBBBBBBBBBBKN',
        'KNKBbBbBbBbBbBKN',
        'KNKBBBBBBBBBBBKN',
        'KNKbbbbbbbbbbbKN',
        'KNKKKKKKKKKKKKKN',
        'KNNNNNNNNNNNNNNK',
        'KKKKKKKKKKKKKKKK',
        '.KNK........KNK.',
        '.KKK........KKK.',
      ],
    },
    sofa: {
      w: 3, h: 1,
      pal: { K: '#1a1230', V: '#8a5cf0', v: '#6a3fd0' },
      grid: [
        'KKK..................KKK',
        'KVVK.KKKKKKKKKKKKKK.KVVK',
        'KVVKKVVVVVVVVVVVVVVKKVVK',
        'KVVKVvVVVVVvVVVVVvVKKVVK',
        'KVVVVVVVVVVVVVVVVVVVVVVK',
        'KVvvvvvvvvvvvvvvvvvvvvVK',
        'KVVVVVVVVVVVVVVVVVVVVVVK',
        'KKKKKKKKKKKKKKKKKKKKKKKK',
      ],
    },
    tv: {
      w: 2, h: 1,
      pal: { K: '#1a1230', D: '#232338', B: '#5cc9ff', G: '#7d8498', L: '#5df086' },
      grid: [
        'KKKKKKKKKKKKKKKK',
        'KDDDDDDDDDDDDDDK',
        'KDBBBBBLBBBBBBDK',
        'KDBBBLLLLLBBBBDK',
        'KDBBBBBLBBBBBBDK',
        'KDDDDDDDDDDDDDDK',
        'KKKKKKKKKKKKKKKK',
        '....KGK..KGK....',
      ],
    },
    fishtank: {
      w: 2, h: 2,
      pal: { K: '#1a1230', B: '#5cc9ff', b: '#8adfff', O: '#ff9d5c', L: '#5df086', N: '#b06a3a', S: '#e8d8a0' },
      grid: [
        'KKKKKKKKKKKKKKKK',
        'KbbbbbbbbbbbbbbK',
        'KbBBBBBBBBBBBBbK',
        'KbBBBbBBBBBBBBbK',
        'KbBBBBBBKOOBBBbK',
        'KbBBBBBBOOOKBBbK',
        'KbBBBBBBKOOBBBbK',
        'KbBBbBBBBBBBBBbK',
        'KbBBBBBBBBBLBBbK',
        'KbBLBBBBBBBLBBbK',
        'KbBLBBBBbBBLBBbK',
        'KbBLBBBBBBBLBBbK',
        'KbSSSSSSSSSSSSbK',
        'KKKKKKKKKKKKKKKK',
        '.KNK........KNK.',
        '.KKK........KKK.',
      ],
    },
    piano: {
      w: 2, h: 2,
      pal: { K: '#1a1230', D: '#232338', d: '#3a3a55', W: '#ffffff', Y: '#ffcc33' },
      grid: [
        'KKKKKKKKKKKKKKKK',
        'KDDDDDDDDDDDDDDK',
        'KDddddddddddddDK',
        'KDDDDDDDDDDDDDDK',
        'KDDYDDDDDDDDYDDK',
        'KDDDDDDDDDDDDDDK',
        'KKKKKKKKKKKKKKKK',
        'KWKWKWWKWKWKWKWK',
        'KWWWWWWWWWWWWWWK',
        'KKKKKKKKKKKKKKKK',
        'KDDDDDDDDDDDDDDK',
        '.KDK........KDK.',
        '.KDK........KDK.',
        '.KDK........KDK.',
        '.KDK........KDK.',
        '.KKK........KKK.',
      ],
    },
    trophy: {
      w: 1, h: 1,
      pal: { K: '#1a1230', Y: '#ffcc33', y: '#d4a017', N: '#b06a3a' },
      grid: [
        'KKKKKKKK',
        'KYYYYYYK',
        '.KYyyYK.',
        '..KYYK..',
        '...KY...',
        '..KYYK..',
        '.KyyyyK.',
        '.KKKKKK.',
      ],
    },
  };

  // ---------- render helpers ----------
  function drawGrid(ctx, grid, pal, scale, ox = 0, oy = 0, blinkFrom = null, blinkTo = null) {
    for (let y = 0; y < grid.length; y++) {
      const row = grid[y];
      for (let x = 0; x < row.length; x++) {
        let ch = row[x];
        if (ch === '.') continue;
        if (blinkFrom && ch === blinkFrom) ch = blinkTo;
        const color = pal[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(ox + x * scale, oy + y * scale, scale, scale);
      }
    }
  }

  // Draw a character (with optional accessories) centered in its canvas.
  // opts: { outfits: [], blink: bool, bob: 0|1, flip: bool }
  function drawCharacter(canvas, charId, opts = {}) {
    const def = CHARACTERS[charId] || CHARACTERS.tooth;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const scale = Math.floor(Math.min(canvas.width, canvas.height) / 18);
    const ox = Math.floor((canvas.width - 16 * scale) / 2);
    const oy = Math.floor((canvas.height - 16 * scale) / 2) + (opts.bob ? scale : 0);
    ctx.save();
    if (opts.flip) { ctx.translate(canvas.width, 0); ctx.scale(-1, 1); }
    drawGrid(ctx, def.grid, def.pal, scale, ox, oy,
      opts.blink ? 'E' : null, opts.blink ? def.blink : null);
    for (const oid of (opts.outfits || [])) {
      const o = OUTFITS[oid];
      if (o) drawGrid(ctx, o.grid, o.pal, scale, ox, oy);
    }
    ctx.restore();
  }

  function drawOutfitChip(canvas, outfitId) {
    const o = OUTFITS[outfitId];
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // find bounding box of the overlay so the chip shows the accessory big
    let minX = 16, minY = 16, maxX = 0, maxY = 0;
    o.grid.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] !== '.') { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }
      }
    });
    const w = maxX - minX + 1, h = maxY - minY + 1;
    const scale = Math.max(1, Math.floor(Math.min(canvas.width / w, canvas.height / h)));
    const ox = Math.floor((canvas.width - w * scale) / 2) - minX * scale;
    const oy = Math.floor((canvas.height - h * scale) / 2) - minY * scale;
    drawGrid(ctx, o.grid, o.pal, scale, ox, oy);
  }

  function drawFurniture(canvas, itemId) {
    const f = FURNITURE_ART[itemId];
    if (!f) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const gw = f.grid[0].length, gh = f.grid.length;
    const scale = Math.max(1, Math.floor(Math.min(canvas.width / gw, canvas.height / gh)));
    const ox = Math.floor((canvas.width - gw * scale) / 2);
    const oy = Math.floor((canvas.height - gh * scale) / 2);
    drawGrid(ctx, f.grid, f.pal, scale, ox, oy);
  }

  // 12x12 coin for icons/particles
  const COIN = {
    pal: { K: '#8a6200', Y: '#ffcc33', y: '#ffe28a', d: '#d4a017' },
    grid: [
      '...KKKKKK...',
      '..KYYYYYYK..',
      '.KYyYYYYYYK.',
      'KYyYYKKYYYdK',
      'KYyYKYYKYYdK',
      'KYYYKYYKYYdK',
      'KYYYKYYKYYdK',
      'KYYYKYYKYYdK',
      'KYYYYKKYYYdK',
      '.KYYYYYYYdK.',
      '..KYYYYddK..',
      '...KKKKKK...',
    ],
  };
  function drawCoin(ctx) { drawGrid(ctx, COIN.grid, COIN.pal, 1); }

  return { CHARACTERS, OUTFITS, FURNITURE_ART, drawGrid, drawCharacter, drawOutfitChip, drawFurniture, drawCoin };
})();
