// House decorator: pixel room, drag-and-drop furniture grid, walking character.
const House = (() => {
  const $ = (id) => document.getElementById(id);
  const TILE = 40;
  const WALL_H = 100;

  let uidCounter = 1;
  let charEl = null, charCanvas = null;
  let charX = 100, charY = 0, targetX = 100, targetY = 0, idleUntil = 0, facingLeft = false;
  let walkRaf = null, lastWalk = 0, lastCharDraw = 0, charBob = 0;

  function level() { return Data.HOUSE_LEVELS[State.data.owned.houseLevel]; }
  function roomW() { return level().cols * TILE; }
  function roomH() { return WALL_H + level().rows * TILE; }

  // ---------- render ----------
  function render() {
    const lvl = level();
    $('house-title').textContent = `🛋️ ${lvl.name}`;
    const room = $('house-room');
    room.innerHTML = '';
    room.style.width = roomW() + 'px';
    room.style.height = roomH() + 'px';

    // pixel background
    const bg = document.createElement('canvas');
    bg.width = roomW(); bg.height = roomH();
    bg.style.cssText = 'position:absolute;inset:0;z-index:0;';
    drawRoomBg(bg, lvl);
    room.appendChild(bg);

    // placed furniture
    for (const p of State.data.housePlaced) addPlacedEl(p);

    // walking character
    charEl = document.createElement('div');
    charEl.className = 'house-char';
    charCanvas = document.createElement('canvas');
    charCanvas.width = 64; charCanvas.height = 64;
    charCanvas.style.cssText = 'width:56px;height:56px;display:block;';
    charEl.appendChild(charCanvas);
    room.appendChild(charEl);
    if (charX > roomW() - 30 || charY > roomH()) { charX = roomW() / 2; charY = WALL_H + 40; }
    pickNewTarget(true);
    drawChar(true);

    renderShelf();
  }

  function drawRoomBg(canvas, lvl) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    // wall with subtle panel stripes
    ctx.fillStyle = lvl.wall;
    ctx.fillRect(0, 0, canvas.width, WALL_H);
    ctx.fillStyle = lvl.wallDark;
    for (let x = 0; x < canvas.width; x += TILE * 2) ctx.fillRect(x, 0, 3, WALL_H);
    ctx.fillRect(0, WALL_H - 8, canvas.width, 8); // baseboard shadow
    // window on the wall
    const winX = canvas.width / 2 - 36;
    ctx.fillStyle = '#1a1230'; ctx.fillRect(winX - 4, 16, 80, 56);
    ctx.fillStyle = '#8adfff'; ctx.fillRect(winX, 20, 72, 48);
    ctx.fillStyle = '#5cc9ff'; ctx.fillRect(winX, 44, 72, 4);
    ctx.fillRect(winX + 34, 20, 4, 48);
    // checkerboard floor
    for (let r = 0; r < lvl.rows; r++) {
      for (let c = 0; c < lvl.cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? lvl.floor : lvl.floorDark;
        ctx.fillRect(c * TILE, WALL_H + r * TILE, TILE, TILE);
      }
    }
  }

  function addPlacedEl(p) {
    const art = Sprites.FURNITURE_ART[p.item];
    const el = document.createElement('div');
    el.className = 'placed-item';
    el.dataset.uid = p.uid;
    el.style.left = p.x * TILE + 'px';
    el.style.top = WALL_H + p.y * TILE + 'px';
    el.style.width = art.w * TILE + 'px';
    el.style.height = art.h * TILE + 'px';
    const c = document.createElement('canvas');
    c.width = art.w * TILE; c.height = art.h * TILE;
    Sprites.drawFurniture(c, p.item);
    el.appendChild(c);
    el.addEventListener('pointerdown', (e) => startDrag(e, p.item, p.uid));
    $('house-room').appendChild(el);
  }

  function renderShelf() {
    const shelf = $('furniture-shelf');
    shelf.innerHTML = '';
    let any = false;
    for (const item of Data.FURNITURE_SHOP) {
      const n = State.shelfCount(item.id);
      if (n <= 0) continue;
      any = true;
      const chip = document.createElement('div');
      chip.className = 'shelf-item';
      chip.title = item.name;
      const c = document.createElement('canvas');
      c.width = 64; c.height = 64;
      Sprites.drawFurniture(c, item.id);
      chip.appendChild(c);
      if (n > 1) {
        const badge = document.createElement('div');
        badge.className = 'count';
        badge.textContent = 'x' + n;
        chip.appendChild(badge);
      }
      chip.addEventListener('pointerdown', (e) => startDrag(e, item.id, null));
      shelf.appendChild(chip);
    }
    if (!any) {
      const msg = document.createElement('div');
      msg.className = 'shelf-empty';
      msg.textContent = State.data.housePlaced.length
        ? 'Shelf empty — everything is placed!'
        : 'No furniture yet — visit the Shop! 🛒';
      shelf.appendChild(msg);
    }
  }

  // ---------- drag & drop ----------
  function occupied(gx, gy, w, h, ignoreUid) {
    const lvl = level();
    if (gx < 0 || gy < 0 || gx + w > lvl.cols || gy + h > lvl.rows) return true;
    for (const p of State.data.housePlaced) {
      if (p.uid === ignoreUid) continue;
      const a = Sprites.FURNITURE_ART[p.item];
      if (gx < p.x + a.w && gx + w > p.x && gy < p.y + a.h && gy + h > p.y) return true;
    }
    return false;
  }

  function startDrag(e, itemId, fromUid) {
    e.preventDefault();
    Sound.pickup();
    const art = Sprites.FURNITURE_ART[itemId];
    const room = $('house-room');

    // floating sprite following the pointer
    const float = document.createElement('div');
    float.style.cssText = `position:fixed;z-index:400;pointer-events:none;width:${art.w * TILE}px;height:${art.h * TILE}px;opacity:0.85;`;
    const fc = document.createElement('canvas');
    fc.width = art.w * TILE; fc.height = art.h * TILE;
    fc.style.cssText = 'width:100%;height:100%;';
    Sprites.drawFurniture(fc, itemId);
    float.appendChild(fc);
    document.body.appendChild(float);

    // snap ghost inside the room
    const ghost = document.createElement('div');
    ghost.className = 'drop-ghost';
    ghost.style.width = art.w * TILE + 'px';
    ghost.style.height = art.h * TILE + 'px';
    ghost.style.display = 'none';
    room.appendChild(ghost);

    const origEl = fromUid ? room.querySelector(`[data-uid="${fromUid}"]`) : null;
    if (origEl) origEl.classList.add('dragging');

    let lastValid = null;

    function toGrid(ev) {
      const r = room.getBoundingClientRect();
      const px = ev.clientX - r.left - (art.w * TILE) / 2;
      const py = ev.clientY - r.top - WALL_H - (art.h * TILE) / 2;
      return {
        gx: Math.round(px / TILE),
        gy: Math.round(py / TILE),
        inside: ev.clientX >= r.left - 30 && ev.clientX <= r.right + 30 &&
                ev.clientY >= r.top - 30 && ev.clientY <= r.bottom + 30,
      };
    }

    function onMove(ev) {
      float.style.left = ev.clientX - (art.w * TILE) / 2 + 'px';
      float.style.top = ev.clientY - (art.h * TILE) / 2 + 'px';
      const g = toGrid(ev);
      if (g.inside) {
        const bad = occupied(g.gx, g.gy, art.w, art.h, fromUid);
        ghost.style.display = '';
        ghost.style.left = g.gx * TILE + 'px';
        ghost.style.top = WALL_H + g.gy * TILE + 'px';
        ghost.classList.toggle('bad', bad);
        lastValid = bad ? null : g;
      } else {
        ghost.style.display = 'none';
        lastValid = null;
      }
    }

    function onUp(ev) {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      float.remove();
      ghost.remove();
      const g = toGrid(ev);

      if (lastValid && g.inside) {
        if (fromUid) {
          const p = State.data.housePlaced.find(q => q.uid === fromUid);
          p.x = lastValid.gx; p.y = lastValid.gy;
        } else {
          State.data.housePlaced.push({ uid: uidCounter++, item: itemId, x: lastValid.gx, y: lastValid.gy });
        }
        Sound.place();
        State.save();
        render();
      } else if (fromUid && !g.inside) {
        // dragged out of the room -> back to shelf
        State.data.housePlaced = State.data.housePlaced.filter(q => q.uid !== fromUid);
        Sound.pickup();
        State.save();
        render();
      } else {
        if (origEl) origEl.classList.remove('dragging');
        if (fromUid) render(); // snap back
      }
    }

    onMove(e);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  // ---------- walking character ----------
  function pickNewTarget(immediate) {
    const lvl = level();
    targetX = 20 + Math.random() * (roomW() - 70);
    targetY = WALL_H + 10 + Math.random() * (lvl.rows * TILE - 70);
    if (immediate) idleUntil = 0;
  }

  function drawChar(force) {
    const now = performance.now();
    if (!force && now - lastCharDraw < 160) return;
    lastCharDraw = now;
    charBob = charBob ? 0 : 1;
    Sprites.drawCharacter(charCanvas, State.data.equipped.character, {
      outfits: State.equippedList(State.data.equipped.character),
      bob: charBob,
      blink: Math.random() < 0.06,
      flip: facingLeft,
    });
  }

  function walkTick(now) {
    walkRaf = requestAnimationFrame(walkTick);
    const dt = Math.min(0.05, (now - lastWalk) / 1000);
    lastWalk = now;
    if (now < idleUntil) { drawChar(); positionChar(); return; }
    const dx = targetX - charX, dy = targetY - charY;
    const d = Math.hypot(dx, dy);
    if (d < 4) {
      idleUntil = now + 1000 + Math.random() * 2500;
      pickNewTarget();
    } else {
      const speed = 55;
      charX += (dx / d) * speed * dt;
      charY += (dy / d) * speed * dt;
      facingLeft = dx < 0;
    }
    drawChar();
    positionChar();
  }

  function positionChar() {
    if (!charEl) return;
    charEl.style.left = charX + 'px';
    charEl.style.top = charY - 40 + 'px'; // feet on the floor point
  }

  function start() {
    render();
    if (!walkRaf) { lastWalk = performance.now(); walkRaf = requestAnimationFrame(walkTick); }
  }

  function stop() {
    if (walkRaf) { cancelAnimationFrame(walkRaf); walkRaf = null; }
  }

  function init() {
    // restore uid counter past any saved placements
    for (const p of State.data.housePlaced) uidCounter = Math.max(uidCounter, p.uid + 1);
  }

  return { render, init, start, stop };
})();
