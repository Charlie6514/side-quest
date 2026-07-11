// Boot + screen routing + idle animation loop.
const Main = (() => {
  const $ = (id) => document.getElementById(id);
  let current = 'home';

  function updateCoins() {
    const c = State.data.coins;
    for (const id of ['home-coins', 'shop-coins', 'house-coins', 'closet-coins']) {
      const el = $(id);
      if (el) el.textContent = c;
    }
  }

  function showScreen(name) {
    if (current === 'house' && name !== 'house') House.stop();
    current = name;
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    $('screen-' + name).classList.add('active');
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.screen === name));
    updateCoins();
    if (name === 'home') { State.rollDay(); Home.render(); Home.randomSpeech(); }
    if (name === 'shop') Shop.render();
    if (name === 'house') House.start();
    if (name === 'closet') Closet.render();
  }

  // Idle animation for the big character canvases (home + closet).
  function idleLoop() {
    const t = performance.now();
    const bob = Math.floor(t / 550) % 2;
    const blink = (t % 3700) < 160;
    const opts = { outfits: State.equippedList(State.data.equipped.character), bob, blink };
    if (current === 'home') Sprites.drawCharacter($('home-character'), State.data.equipped.character, opts);
    if (current === 'closet') Sprites.drawCharacter($('closet-character'), State.data.equipped.character, opts);
    requestAnimationFrame(idleLoop);
  }

  function init() {
    State.load();
    Home.init();
    Shop.init();
    House.init();

    // coin pill icons
    document.querySelectorAll('.coin-icon').forEach(c => Sprites.drawCoin(c.getContext('2d')));

    // navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => { Sound.click(); showScreen(btn.dataset.screen); });
    });

    // session buttons
    $('btn-brush-now').addEventListener('click', () => { Sound.click(); Session.begin(); });
    $('btn-honor-mode').addEventListener('click', () => { Sound.click(); Session.startLive('honor'); });
    $('btn-retry-camera').addEventListener('click', () => { Sound.click(); Session.tryCamera(); });
    $('btn-cancel-setup').addEventListener('click', () => { Sound.click(); Detection.stop(); showScreen('home'); });
    $('btn-quit-session').addEventListener('click', () => { Sound.click(); Session.quit(); });
    $('btn-results-done').addEventListener('click', () => Session.collectResults());

    // WebAudio needs a user gesture before it can play
    document.addEventListener('pointerdown', () => Sound.unlock(), { once: true });

    showScreen('home');
    requestAnimationFrame(idleLoop);
  }

  document.addEventListener('DOMContentLoaded', init);
  return { showScreen, updateCoins };
})();
