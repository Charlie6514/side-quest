// Shop: characters, outfits, furniture, house upgrades, items.
const Shop = (() => {
  const $ = (id) => document.getElementById(id);
  let activeTab = 'characters';

  function card({ preview, name, desc, priceLabel, buyState, onBuy }) {
    const div = document.createElement('div');
    div.className = 'shop-card';
    div.appendChild(preview);
    const nameEl = document.createElement('div');
    nameEl.className = 'item-name';
    nameEl.textContent = name;
    div.appendChild(nameEl);
    const descEl = document.createElement('div');
    descEl.className = 'item-desc';
    descEl.textContent = desc;
    div.appendChild(descEl);
    const btn = document.createElement('button');
    btn.className = 'buy-btn';
    if (buyState === 'owned') { btn.classList.add('owned'); btn.textContent = 'OWNED ✓'; btn.disabled = true; }
    else if (buyState === 'locked') { btn.disabled = true; btn.textContent = priceLabel; }
    else if (buyState === 'poor') { btn.disabled = true; btn.textContent = priceLabel; }
    else { btn.textContent = priceLabel; btn.addEventListener('click', () => onBuy(btn)); }
    div.appendChild(btn);
    return div;
  }

  function charPreview(id) {
    const c = document.createElement('canvas');
    c.width = 96; c.height = 96;
    Sprites.drawCharacter(c, id, {});
    return c;
  }

  function render() {
    const grid = $('shop-grid');
    grid.innerHTML = '';
    const s = State.data;

    const buyFlow = (kind, id, price, btn) => {
      if (State.buy(kind, id, price)) {
        Sound.buy();
        FX.coinBurstAt(btn, 8);
        Main.updateCoins();
        render();
      } else {
        Sound.denied();
        FX.toast('Not enough coins! Go brush! 🪥');
      }
    };

    if (activeTab === 'characters') {
      for (const item of Data.CHARACTER_SHOP) {
        const owned = s.owned.characters.includes(item.id);
        grid.appendChild(card({
          preview: charPreview(item.id),
          name: item.name, desc: item.desc,
          priceLabel: `${item.price} 🪙`,
          buyState: owned ? 'owned' : (State.canAfford(item.price) ? 'buy' : 'poor'),
          onBuy: (btn) => buyFlow('character', item.id, item.price, btn),
        }));
      }
    } else if (activeTab === 'outfits') {
      for (const item of Data.OUTFIT_SHOP) {
        const c = document.createElement('canvas');
        c.width = 96; c.height = 96;
        Sprites.drawOutfitChip(c, item.id);
        const owned = s.owned.outfits.includes(item.id);
        grid.appendChild(card({
          preview: c, name: item.name, desc: `[${item.slot}] ${item.desc}`,
          priceLabel: `${item.price} 🪙`,
          buyState: owned ? 'owned' : (State.canAfford(item.price) ? 'buy' : 'poor'),
          onBuy: (btn) => buyFlow('outfit', item.id, item.price, btn),
        }));
      }
    } else if (activeTab === 'furniture') {
      for (const item of Data.FURNITURE_SHOP) {
        const c = document.createElement('canvas');
        c.width = 96; c.height = 96;
        Sprites.drawFurniture(c, item.id);
        const count = s.owned.furniture[item.id] || 0;
        grid.appendChild(card({
          preview: c,
          name: item.name + (count ? ` (x${count})` : ''),
          desc: item.desc,
          priceLabel: `${item.price} 🪙`,
          buyState: State.canAfford(item.price) ? 'buy' : 'poor',
          onBuy: (btn) => buyFlow('furniture', item.id, item.price, btn),
        }));
      }
    } else if (activeTab === 'house') {
      for (const lvl of Data.HOUSE_LEVELS) {
        const c = document.createElement('canvas');
        c.width = 96; c.height = 96;
        drawHousePreview(c, lvl);
        let buyState, priceLabel;
        if (s.owned.houseLevel >= lvl.id) { buyState = 'owned'; priceLabel = ''; }
        else if (lvl.id === s.owned.houseLevel + 1) {
          buyState = State.canAfford(lvl.price) ? 'buy' : 'poor';
          priceLabel = `${lvl.price} 🪙`;
        } else { buyState = 'locked'; priceLabel = '🔒 locked'; }
        grid.appendChild(card({
          preview: c, name: lvl.name,
          desc: `${lvl.cols}x${lvl.rows} floor space`,
          priceLabel, buyState,
          onBuy: (btn) => {
            if (State.buy('house', lvl.id, lvl.price)) {
              Sound.fanfare();
              FX.coinBurstAt(btn, 12);
              FX.toast(`🎉 Welcome to your ${lvl.name}!`);
              Main.updateCoins();
              render();
            }
          },
        }));
      }
    } else if (activeTab === 'items') {
      for (const item of Data.ITEMS_SHOP) {
        const c = document.createElement('canvas');
        c.width = 96; c.height = 96;
        const ctx = c.getContext('2d');
        ctx.font = '56px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('❄️', 48, 52);
        const have = State.data.streak.freezes;
        const maxed = have >= item.max;
        grid.appendChild(card({
          preview: c,
          name: `${item.name} (${have}/${item.max})`,
          desc: item.desc,
          priceLabel: maxed ? 'MAX' : `${item.price} 🪙`,
          buyState: maxed ? 'owned' : (State.canAfford(item.price) ? 'buy' : 'poor'),
          onBuy: (btn) => buyFlow('freeze', item.id, item.price, btn),
        }));
      }
    }
  }

  function drawHousePreview(canvas, lvl) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, 96, 96);
    ctx.fillStyle = lvl.wall;
    ctx.fillRect(8, 14, 80, 40);
    ctx.fillStyle = lvl.wallDark;
    for (let x = 8; x < 88; x += 16) ctx.fillRect(x, 14, 2, 40);
    ctx.fillStyle = lvl.floor;
    ctx.fillRect(8, 54, 80, 28);
    ctx.fillStyle = lvl.floorDark;
    for (let x = 8; x < 88; x += 12) ctx.fillRect(x, 54, 6, 28);
    ctx.strokeStyle = '#1a1230';
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 14, 80, 68);
  }

  function init() {
    document.querySelectorAll('#shop-tabs .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        Sound.click();
        activeTab = btn.dataset.tab;
        document.querySelectorAll('#shop-tabs .tab-btn').forEach(b => b.classList.toggle('active', b === btn));
        render();
      });
    });
  }

  return { render, init };
})();
