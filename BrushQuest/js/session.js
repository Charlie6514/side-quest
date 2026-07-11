// Guided sessions: brushing (4 quadrants + tongue bonus) and chores (single
// long scrubbing zone). Combo meter, pause-on-stop, coin accrual, results.
const Session = (() => {
  const BRUSH_ZONES = [
    { id: 'UL', label: 'UPPER LEFT',  dur: 30 },
    { id: 'UR', label: 'UPPER RIGHT', dur: 30 },
    { id: 'LL', label: 'LOWER LEFT',  dur: 30 },
    { id: 'LR', label: 'LOWER RIGHT', dur: 30 },
    { id: 'TONGUE', label: 'TONGUE TIME!', dur: 15, bonus: true },
  ];
  const GRACE_MS = 3000;          // activity may stop this long before pausing
  const BASE_RATE = 50 / 120;     // coins/sec at x1 (camera mode) — same for chores
  const HONOR_RATE = 25 / 120;    // honor mode: flat, no combo
  const TIERS = [ { at: 0, mult: 1 }, { at: 35, mult: 1.25 }, { at: 70, mult: 1.5 }, { at: 100, mult: 2 } ];

  let cfg = { kind: 'brush' };    // or { kind: 'chore', chore: {...} }
  let ZONES = BRUSH_ZONES;
  let mainSeconds = 120;          // countdown target (excludes brush bonus round)
  let mode = 'camera';
  let running = false;
  let rafId = null;
  let lastFrame = 0;

  let zoneIdx = 0, zoneElapsed = 0, totalElapsed = 0;
  let brushing = false, lastBrushMs = 0, paused = false, pauses = 0;
  let combo = 0, comboTier = 1, maxComboTier = 1;
  let coins = 0, tongueActive = 0;

  const $ = (id) => document.getElementById(id);

  // ---------- setup phase ----------
  async function begin(config) {
    cfg = config || { kind: 'brush' };
    if (cfg.kind === 'chore') {
      ZONES = [{ id: 'CHORE', label: `${cfg.chore.emoji} ${cfg.chore.name.toUpperCase()}`, dur: cfg.chore.minutes * 60 }];
      mainSeconds = cfg.chore.minutes * 60;
    } else {
      ZONES = BRUSH_ZONES;
      mainSeconds = 120;
    }
    Main.showScreen('session');
    $('session-setup').classList.remove('hidden');
    $('session-live').classList.add('hidden');
    $('setup-fallback').classList.add('hidden');
    tryCamera();
  }

  async function tryCamera() {
    const status = $('setup-status');
    $('setup-fallback').classList.add('hidden');
    try {
      await Detection.init($('cam-video'), $('cam-overlay'), (msg) => { status.textContent = msg; },
        { loose: cfg.kind === 'chore' });
      // user may have backed out while the camera prompt was open
      if (!$('screen-session').classList.contains('active')) { Detection.stop(); return; }
      startLive('camera');
    } catch (e) {
      console.warn('Camera unavailable:', e);
      status.textContent = 'Camera not available. 😢';
      $('setup-fallback').classList.remove('hidden');
    }
  }

  // ---------- live session ----------
  function startLive(m) {
    mode = m;
    zoneIdx = 0; zoneElapsed = 0; totalElapsed = 0;
    brushing = false; paused = false; pauses = 0;
    combo = 0; comboTier = 1; maxComboTier = 1;
    coins = 0; tongueActive = 0;

    $('session-setup').classList.add('hidden');
    $('session-live').classList.remove('hidden');
    $('pause-overlay').classList.add('hidden');
    $('cam-wrap').style.display = mode === 'camera' ? '' : 'none';
    const chore = cfg.kind === 'chore';
    $('pause-text').textContent = chore ? '⏸️ KEEP SCRUBBING!' : '⏸️ KEEP BRUSHING!';
    $('zone-timer').style.display = chore ? 'none' : '';
    if (chore) State.useChore(); // counted at start so quitting can't farm attempts
    updateZoneUI();
    updateComboUI();
    $('session-coins').textContent = '0';

    if (mode === 'camera') {
      Detection.start((res) => {
        brushing = res.brushing;
        if (res.brushing) lastBrushMs = performance.now();
        const st = $('cam-status');
        st.classList.toggle('brushing', res.brushing);
        if (chore) {
          if (res.brushing) st.textContent = '🧽 scrubbing! nice!';
          else if (res.handNear) st.textContent = '🤚 hand spotted — keep it moving!';
          else st.textContent = '🔍 show me those hands!';
        } else {
          if (res.brushing) st.textContent = '🪥 brushing! nice!';
          else if (res.handNear) st.textContent = '🤚 hand spotted — scrub scrub!';
          else if (res.faceSeen) st.textContent = '👀 bring the brush up!';
          else st.textContent = '🔍 where did you go?';
        }
      });
    }

    // 3..2..1..GO
    const overlay = $('countdown-overlay');
    const num = $('countdown-num');
    overlay.classList.remove('hidden');
    let n = 3;
    num.textContent = n;
    Sound.countdown();
    const iv = setInterval(() => {
      n--;
      if (n > 0) { num.textContent = n; Sound.countdown(); }
      else if (n === 0) { num.textContent = 'GO!'; Sound.go(); }
      else {
        clearInterval(iv);
        overlay.classList.add('hidden');
        lastBrushMs = performance.now();  // initial grace so the timer starts moving
        lastFrame = performance.now();
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    }, 800);
  }

  function currentTier(c) {
    let t = 1;
    for (let i = 0; i < TIERS.length; i++) if (c >= TIERS[i].at) t = i + 1;
    return t;
  }

  function tick(now) {
    if (!running) return;
    const dt = Math.min(0.1, (now - lastFrame) / 1000);
    lastFrame = now;

    const active = mode === 'honor' || brushing || (now - lastBrushMs < GRACE_MS);

    // pause state transitions
    if (!active && !paused) {
      paused = true;
      pauses++;
      $('pause-overlay').classList.remove('hidden');
      Sound.pauseWarn();
    } else if (active && paused) {
      paused = false;
      $('pause-overlay').classList.add('hidden');
      Sound.resume();
    }

    if (active) {
      zoneElapsed += dt;
      totalElapsed += dt;
      const zone = ZONES[zoneIdx];
      if (zone.bonus && (mode === 'honor' || brushing)) tongueActive += dt;

      // combo builds only while truly brushing (honor mode has no combo)
      if (mode === 'camera') {
        if (brushing) combo = Math.min(100, combo + 8 * dt);
      }
      const tier = mode === 'camera' ? currentTier(combo) : 1;
      if (tier > comboTier) { (tier === 4 ? Sound.comboMax : Sound.comboUp)(); }
      comboTier = tier;
      maxComboTier = Math.max(maxComboTier, comboTier);

      const rate = mode === 'camera' ? BASE_RATE * TIERS[tier - 1].mult : HONOR_RATE;
      coins += rate * dt;

      // zone complete?
      if (zoneElapsed >= zone.dur) {
        zoneElapsed = 0;
        zoneIdx++;
        if (zoneIdx >= ZONES.length) { finish(true); return; }
        (ZONES[zoneIdx].bonus ? Sound.tongue : Sound.zoneChange)();
        updateZoneUI();
      }
    } else {
      // combo drains while paused
      combo = Math.max(0, combo - 25 * dt);
      comboTier = currentTier(combo);
    }

    updateHud(now);
    rafId = requestAnimationFrame(tick);
  }

  function updateHud(now) {
    const zone = ZONES[zoneIdx];
    const mainRemaining = Math.max(0, mainSeconds - Math.min(totalElapsed, mainSeconds));
    if (zone && zone.bonus) {
      $('session-timer').textContent = 'BONUS!';
    } else {
      const total = Math.ceil(mainRemaining);
      $('session-timer').textContent = `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
    }
    if (zone && cfg.kind === 'brush') $('zone-timer').textContent = Math.ceil(zone.dur - zoneElapsed);
    $('session-coins').textContent = Math.floor(coins);
    updateComboUI();
    if (cfg.kind === 'chore') drawBubbles(now);
    else drawMouth(now);
  }

  function updateComboUI() {
    const fill = $('combo-fill');
    fill.style.width = combo + '%';
    const mults = ['x1', 'x1.25', 'x1.5', 'x2 MAX!'];
    $('combo-mult').textContent = mode === 'camera' ? mults[comboTier - 1] : 'x1';
    fill.parentElement.parentElement.classList.toggle('combo-max', comboTier === 4);
  }

  function updateZoneUI() {
    const zone = ZONES[zoneIdx];
    $('zone-banner').textContent = zone.label;
  }

  // ---------- pixel mouth diagram ----------
  function drawMouth(now) {
    const canvas = $('mouth-diagram');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const zone = ZONES[zoneIdx] || ZONES[0];
    const flash = Math.floor(now / 250) % 2 === 0;
    const hi = flash ? '#ffcc33' : '#ffe28a';

    // open mouth: lips + dark inside
    ctx.fillStyle = '#c9486a';
    ctx.fillRect(20, 20, W - 40, H - 40);
    ctx.fillStyle = '#5c1830';
    ctx.fillRect(30, 30, W - 60, H - 60);

    const midX = W / 2;
    const toothW = 16, toothH = 24, gap = 4;
    const topY = 34, botY = H - 34 - toothH;

    function toothRow(y, active, side) {
      const count = 4;
      for (let s = 0; s < 2; s++) { // 0 = left half, 1 = right half
        const isActive = active && ((side === 'L' && s === 0) || (side === 'R' && s === 1));
        for (let i = 0; i < count; i++) {
          const x = s === 0
            ? midX - 6 - (i + 1) * (toothW + gap) + gap
            : midX + 6 + i * (toothW + gap);
          ctx.fillStyle = isActive ? hi : '#f5f5ff';
          ctx.fillRect(x, y, toothW, toothH);
          ctx.strokeStyle = '#1a1230';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, toothW, toothH);
        }
      }
    }

    const isTop = zone.id === 'UL' || zone.id === 'UR';
    const isBot = zone.id === 'LL' || zone.id === 'LR';
    const side = zone.id.endsWith('L') && zone.id !== 'TONGUE' ? 'L' : 'R';
    toothRow(topY, isTop, side);
    toothRow(botY, isBot, side);

    // tongue
    const tongueActive = zone.id === 'TONGUE';
    ctx.fillStyle = tongueActive ? (flash ? '#ff6b9d' : '#ff9db8') : '#d4557a';
    const tx = midX - 34, ty = H / 2 - 8, tw = 68, th = 30;
    ctx.fillRect(tx, ty, tw, th);
    ctx.fillRect(tx + 8, ty + th, tw - 16, 8);
    ctx.strokeStyle = '#1a1230';
    ctx.lineWidth = 2;
    ctx.strokeRect(tx, ty, tw, th);

    // arrow hint pointing at the active area
    ctx.fillStyle = hi;
    if (isTop || isBot) {
      const ax = side === 'L' ? midX - 50 : midX + 50;
      const ay = isTop ? topY - 12 : botY + toothH + 12;
      ctx.beginPath();
      if (isTop) { ctx.moveTo(ax - 8, ay - 6); ctx.lineTo(ax + 8, ay - 6); ctx.lineTo(ax, ay + 6); }
      else { ctx.moveTo(ax - 8, ay + 6); ctx.lineTo(ax + 8, ay + 6); ctx.lineTo(ax, ay - 6); }
      ctx.fill();
    }
  }

  // ---------- soap bubbles diagram (chores) ----------
  function drawBubbles(now) {
    const canvas = $('mouth-diagram');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    // big sparkly scrub zone: rising bubbles, deterministic per index
    for (let i = 0; i < 14; i++) {
      const speed = 18 + (i % 5) * 7;
      const x = ((i * 61) % (W - 30)) + 15 + Math.sin(now / 600 + i) * 8;
      const y = H - (((now / 1000) * speed + i * 43) % (H + 30)) + 10;
      const r = 5 + (i % 4) * 3;
      ctx.strokeStyle = i % 3 ? 'rgba(138,223,255,0.8)' : 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(x - r * 0.4, y - r * 0.4, 2, 2);
    }
    const flash = Math.floor(now / 400) % 2 === 0;
    ctx.font = `${flash ? 46 : 42}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cfg.chore ? cfg.chore.emoji : '🧽', W / 2, H / 2);
  }

  // ---------- finishing ----------
  function stopEverything() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    Detection.stop();
  }

  function finish(completed) {
    stopEverything();
    const bonusZone = ZONES.find(z => z.bonus);
    const tongueDone = !!bonusZone && completed && tongueActive >= bonusZone.dur * 0.6;
    const result = {
      coins: Math.max(0, Math.floor(coins)) + (tongueDone ? 10 : 0),
      maxComboTier,
      tongueDone,
      completed,
      pauses,
      mode,
      kind: cfg.kind,
    };
    const record = State.recordSession(result);
    showResults(result, record);
  }

  function quit() {
    const mainDone = totalElapsed >= mainSeconds;
    if (mainDone) { finish(true); return; }
    stopEverything();
    if (totalElapsed >= 10) {
      // partial credit for a real attempt, but no challenge checks
      const partial = Math.floor(coins / 2);
      State.data.coins += partial;
      State.save();
      FX.toast(partial > 0 ? `Session ended early — +${partial} 🪙 partial credit` : 'Session ended early');
    }
    Main.showScreen('home');
  }

  // ---------- results ----------
  function showResults(result, record) {
    Main.showScreen('results');
    const titles = !result.completed ? ['GOOD EFFORT!']
      : result.kind === 'chore'
        ? ['CHORE CRUSHED!', 'SO SPARKLY!', 'SCRUB CHAMPION!', 'SQUEAKY CLEAN!']
        : ['SPARKLING CLEAN!', 'GREAT BRUSHING!', 'PLAQUE = DEFEATED!', 'DAZZLING!'];
    $('results-title').textContent = titles[(Math.random() * titles.length) | 0];

    Sprites.drawCharacter($('results-character'), State.data.equipped.character, {
      outfits: State.equippedList(State.data.equipped.character),
    });

    const rows = $('results-rows');
    rows.innerHTML = '';
    const addRow = (label, val, bonus) => {
      const div = document.createElement('div');
      div.className = 'results-row' + (bonus ? ' bonus' : '');
      div.innerHTML = `<span>${label}</span><span class="val">${val}</span>`;
      rows.appendChild(div);
    };
    const activity = result.kind === 'chore' ? cfg.chore.name : 'Brushing';
    addRow(`${activity} (${result.mode === 'honor' ? 'honor mode' : 'verified!'})`, `+${result.coins - (result.tongueDone ? 10 : 0)} 🪙`);
    if (result.tongueDone) addRow('Tongue bonus 👅', '+10 🪙', true);
    if (result.mode === 'camera') addRow('Best combo', ['x1', 'x1.25', 'x1.5', 'x2 MAX'][result.maxComboTier - 1]);
    for (const ch of record.newlyDone) addRow(`⭐ ${ch.desc}`, `+${ch.reward} 🪙`, true);

    $('results-total').textContent = record.total;
    const streakNote = $('results-streak-note');
    if (record.streakUp) {
      streakNote.textContent = `🔥 STREAK UP! ${State.data.streak.count} day${State.data.streak.count > 1 ? 's' : ''}!`;
      Sound.streak();
    } else if (result.kind === 'chore') {
      const left = State.choresLeft();
      streakNote.textContent = left > 0 ? `${left} coin chore${left > 1 ? 's' : ''} left today!` : 'Chore coins done for today!';
    } else {
      const n = State.sessionsToday();
      streakNote.textContent = n === 1 ? 'Brush once more today to grow your streak!' : '';
    }

    Sound.fanfare();
    FX.confetti($('confetti-canvas'), result.completed ? 4500 : 1500);
    if (record.newlyDone.length) setTimeout(() => Sound.challenge(), 1200);
  }

  function collectResults() {
    FX.stopConfetti();
    FX.coinBurstAt($('results-total'), 14);
    Sound.coin();
    setTimeout(() => Main.showScreen('home'), 350);
  }

  return { begin, tryCamera, startLive, quit, collectResults };
})();
