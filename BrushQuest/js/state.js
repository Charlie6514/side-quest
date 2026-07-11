// Save data + economy rules (coins, streak, challenges). localStorage-backed.
const State = (() => {
  const KEY = 'brushquest_save_v1';

  const DEFAULTS = () => ({
    coins: 0,
    owned: {
      characters: ['tooth'],
      outfits: [],
      furniture: {},        // id -> count owned (placed or not)
      houseLevel: 0,
    },
    equipped: { character: 'tooth', outfitsByChar: {} }, // charId -> { slot: outfitId }
    housePlaced: [],        // [{ uid, item, x, y }]
    streak: { count: 0, freezes: 0, lastCountedDay: null },
    days: {},               // 'YYYY-MM-DD' -> brushing sessions completed that day
    chores: { date: null, used: 0 },
    challenges: { date: null, done: [] },
    stats: { totalSessions: 0, totalCoinsEarned: 0, bestComboTier: 0 },
  });

  let s = DEFAULTS();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        s = Object.assign(DEFAULTS(), parsed);
        // deep-merge the nested objects a fresh default would have
        for (const k of ['owned', 'equipped', 'streak', 'chores', 'challenges', 'stats']) {
          s[k] = Object.assign(DEFAULTS()[k], parsed[k] || {});
        }
        migrate(parsed);
      }
    } catch (e) { console.warn('Save corrupted, starting fresh', e); s = DEFAULTS(); }
    rollDay();
    save();
  }

  function save() { localStorage.setItem(KEY, JSON.stringify(s)); }

  // Old saves had equipped.outfits as a flat array shared by every character.
  // Fold those into per-character slot maps so nothing is lost.
  function migrate(parsed) {
    if (parsed.equipped && Array.isArray(parsed.equipped.outfits)) {
      if (!s.equipped.outfitsByChar) s.equipped.outfitsByChar = {};
      for (const charId of s.owned.characters) {
        const slots = s.equipped.outfitsByChar[charId] = s.equipped.outfitsByChar[charId] || {};
        for (const oid of parsed.equipped.outfits) {
          const item = Data.OUTFIT_SHOP.find(o => o.id === oid);
          if (item && !slots[item.slot]) slots[item.slot] = oid;
        }
      }
      delete s.equipped.outfits;
    }
  }

  // ---- outfit slots ----
  function outfitSlots(charId) {
    if (!s.equipped.outfitsByChar[charId]) s.equipped.outfitsByChar[charId] = {};
    return s.equipped.outfitsByChar[charId];
  }

  // Equipped outfit ids for a character, in draw order (pants first, hat last).
  function equippedList(charId) {
    const m = s.equipped.outfitsByChar[charId] || {};
    return Data.SLOT_ORDER.map(k => m[k]).filter(Boolean);
  }

  // ---- daily rollover: challenges reset + streak maintenance ----
  function rollDay() {
    const today = Data.todayKey();
    if (s.challenges.date !== today) {
      s.challenges = { date: today, done: [] };
    }
    if (s.chores.date !== today) {
      s.chores = { date: today, used: 0 };
    }
    // Walk days between lastCountedDay and yesterday; each incomplete day
    // eats a freeze or resets the streak.
    if (s.streak.lastCountedDay && s.streak.count > 0) {
      const d = new Date(s.streak.lastCountedDay + 'T12:00:00');
      d.setDate(d.getDate() + 1);
      while (Data.todayKey(d) < today && s.streak.count > 0) {
        const key = Data.todayKey(d);
        const dayOk = s.days[key] === 'frozen' || (s.days[key] || 0) >= 2;
        if (!dayOk) {
          if (s.streak.freezes > 0) { s.streak.freezes--; s.days[key] = 'frozen'; }
          else { s.streak.count = 0; s.streak.lastCountedDay = null; }
        }
        d.setDate(d.getDate() + 1);
      }
      if (s.streak.count > 0) {
        // advance the marker to yesterday so frozen days aren't charged twice
        const y = new Date(); y.setDate(y.getDate() - 1);
        const yk = Data.todayKey(y);
        if (yk > s.streak.lastCountedDay) s.streak.lastCountedDay = yk;
      }
    }
    save();
  }

  function sessionsToday() {
    const n = s.days[Data.todayKey()];
    return typeof n === 'number' ? n : 0;
  }

  // ---- chores ----
  function choresLeft() {
    rollDay();
    return Math.max(0, Data.CHORES_PER_DAY - s.chores.used);
  }

  function useChore() {
    rollDay();
    s.chores.used++;
    save();
  }

  // Record a finished session (brushing or chore). Returns info for results.
  function recordSession(result) {
    const today = Data.todayKey();
    const isChore = result.kind === 'chore';
    s.stats.totalSessions++;

    let streakUp = false;
    if (!isChore) {
      // only brushing counts toward the 2x/day streak
      s.days[today] = sessionsToday() + 1;
      if (s.days[today] === 2 && s.streak.lastCountedDay !== today) {
        s.streak.count++;
        s.streak.lastCountedDay = today;
        streakUp = true;
      }
    }

    // challenges (chores count toward these too)
    const ctx = {
      hour: new Date().getHours(),
      maxComboTier: result.maxComboTier,
      tongueDone: result.tongueDone,
      completed: result.completed,
      pauses: result.pauses,
      sessionsToday: sessionsToday(),
      choreDone: isChore && result.completed,
    };
    const newlyDone = [];
    for (const ch of Data.challengesFor(today)) {
      if (!s.challenges.done.includes(ch.id) && ch.check(ctx)) {
        s.challenges.done.push(ch.id);
        newlyDone.push(ch);
      }
    }
    const challengeCoins = newlyDone.reduce((a, c) => a + c.reward, 0);
    const total = result.coins + challengeCoins;
    s.coins += total;
    s.stats.totalCoinsEarned += total;
    s.stats.bestComboTier = Math.max(s.stats.bestComboTier, result.maxComboTier);
    save();
    return { newlyDone, challengeCoins, streakUp, total };
  }

  // ---- purchases ----
  function canAfford(price) { return s.coins >= price; }

  function buy(kind, id, price) {
    if (!canAfford(price)) return false;
    if (kind === 'character') {
      if (s.owned.characters.includes(id)) return false;
      s.owned.characters.push(id);
    } else if (kind === 'outfit') {
      if (s.owned.outfits.includes(id)) return false;
      s.owned.outfits.push(id);
    } else if (kind === 'furniture') {
      s.owned.furniture[id] = (s.owned.furniture[id] || 0) + 1;
    } else if (kind === 'house') {
      if (id !== s.owned.houseLevel + 1) return false;
      s.owned.houseLevel = id;
    } else if (kind === 'freeze') {
      if (s.streak.freezes >= 3) return false;
      s.streak.freezes++;
    } else return false;
    s.coins -= price;
    save();
    return true;
  }

  // How many of a furniture item are still on the shelf (owned minus placed)?
  function shelfCount(itemId) {
    const owned = s.owned.furniture[itemId] || 0;
    const placed = s.housePlaced.filter(p => p.item === itemId).length;
    return owned - placed;
  }

  return {
    get data() { return s; },
    load, save, rollDay, sessionsToday, recordSession, canAfford, buy, shelfCount,
    outfitSlots, equippedList, choresLeft, useChore,
  };
})();
