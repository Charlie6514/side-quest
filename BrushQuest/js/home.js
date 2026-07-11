// Home screen: character, streak, today's sessions, daily challenges.
const Home = (() => {
  const $ = (id) => document.getElementById(id);

  const PHRASES = [
    "Let's brush!", 'Sparkle time!', 'Plaque beware!', 'Minty fresh vibes',
    'You got this!', 'Brush brush brush!', 'My hero! 🦷', 'Two minutes of glory!',
    'Scrub-a-dub!', 'Cavities fear you',
  ];

  function render() {
    const s = State.data;
    $('home-streak').textContent = s.streak.count;
    $('home-freezes').textContent = `❄️ ${s.streak.freezes}`;

    const n = State.sessionsToday();
    document.querySelectorAll('#home-today-sessions .session-dot').forEach((dot) => {
      dot.classList.toggle('done', n >= Number(dot.dataset.n));
    });

    // challenges
    const wrap = $('home-challenges');
    wrap.innerHTML = '';
    const today = Data.todayKey();
    for (const ch of Data.challengesFor(today)) {
      const done = s.challenges.done.includes(ch.id);
      const div = document.createElement('div');
      div.className = 'challenge-row' + (done ? ' done' : '');
      div.innerHTML = `<span class="check">${done ? '✅' : '⬜'}</span><span class="desc">${ch.desc}</span><span class="reward">+${ch.reward} 🪙</span>`;
      wrap.appendChild(div);
    }

    renderChores();
  }

  // Chore quests: camera-verified scrubbing sessions, a few coin runs per day.
  function renderChores() {
    const left = State.choresLeft();
    $('chores-left').textContent = `${left}/${Data.CHORES_PER_DAY} left today`;
    const wrap = $('home-chores');
    wrap.innerHTML = '';
    for (const chore of Data.CHORES) {
      const row = document.createElement('div');
      row.className = 'challenge-row chore-row';
      const info = document.createElement('span');
      info.className = 'desc';
      info.innerHTML = `${chore.emoji} ${chore.name}<br><small>${chore.minutes} min · up to ${chore.minutes * 50} 🪙</small>`;
      row.appendChild(info);
      const btn = document.createElement('button');
      btn.className = 'chore-start';
      if (left > 0) {
        btn.textContent = 'GO!';
        btn.addEventListener('click', () => { Sound.click(); Session.begin({ kind: 'chore', chore }); });
      } else {
        btn.textContent = 'zzz';
        btn.disabled = true;
        btn.title = 'Come back tomorrow!';
      }
      row.appendChild(btn);
      wrap.appendChild(row);
    }
  }

  function randomSpeech() {
    $('home-speech').textContent = PHRASES[(Math.random() * PHRASES.length) | 0];
    const b = $('home-speech');
    b.style.animation = 'none';
    void b.offsetWidth; // restart pop animation
    b.style.animation = '';
  }

  function init() {
    $('home-character').addEventListener('pointerdown', () => {
      Sound.click();
      randomSpeech();
    });
  }

  return { render, init, randomSpeech };
})();
