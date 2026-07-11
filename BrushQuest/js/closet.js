// Closet: pick your pal, toggle accessories, live animated preview.
const Closet = (() => {
  const $ = (id) => document.getElementById(id);

  function render() {
    const s = State.data;
    $('closet-name').textContent = Sprites.CHARACTERS[s.equipped.character].name;

    // characters row
    const chars = $('closet-characters');
    chars.innerHTML = '';
    for (const item of Data.CHARACTER_SHOP) {
      if (!s.owned.characters.includes(item.id)) continue;
      const chip = document.createElement('div');
      chip.className = 'closet-chip' + (s.equipped.character === item.id ? ' equipped' : '');
      const c = document.createElement('canvas');
      c.width = 64; c.height = 64;
      Sprites.drawCharacter(c, item.id, {});
      chip.appendChild(c);
      const label = document.createElement('div');
      label.className = 'chip-label';
      label.textContent = item.name;
      chip.appendChild(label);
      chip.addEventListener('click', () => {
        s.equipped.character = item.id;
        State.save();
        Sound.equip();
        render();
      });
      chars.appendChild(chip);
    }

    // outfit slots: one section per slot, one equipped item per slot
    const container = $('closet-slots');
    container.innerHTML = '';
    const charId = s.equipped.character;
    const slots = State.outfitSlots(charId);
    let anyOutfit = false;

    for (const slot of Data.OUTFIT_SLOTS) {
      const items = Data.OUTFIT_SHOP.filter(o => o.slot === slot.id && s.owned.outfits.includes(o.id));
      if (!items.length) continue;
      anyOutfit = true;

      const title = document.createElement('div');
      title.className = 'panel-title closet-sub';
      title.textContent = slot.label;
      container.appendChild(title);

      const row = document.createElement('div');
      row.className = 'closet-row';
      for (const item of items) {
        const on = slots[slot.id] === item.id;
        const chip = document.createElement('div');
        chip.className = 'closet-chip' + (on ? ' equipped' : '');
        const c = document.createElement('canvas');
        c.width = 64; c.height = 64;
        Sprites.drawOutfitChip(c, item.id);
        chip.appendChild(c);
        const label = document.createElement('div');
        label.className = 'chip-label';
        label.textContent = on ? 'ON' : item.name;
        chip.appendChild(label);
        chip.addEventListener('click', () => {
          if (on) delete slots[slot.id];
          else slots[slot.id] = item.id;
          State.save();
          Sound.equip();
          render();
        });
        row.appendChild(chip);
      }
      container.appendChild(row);
    }

    if (!anyOutfit) {
      const title = document.createElement('div');
      title.className = 'panel-title closet-sub';
      title.textContent = 'OUTFITS';
      container.appendChild(title);
      const msg = document.createElement('div');
      msg.className = 'shelf-empty';
      msg.style.textAlign = 'center';
      msg.textContent = 'No outfits yet — check the Shop!';
      container.appendChild(msg);
    }
  }

  return { render };
})();
