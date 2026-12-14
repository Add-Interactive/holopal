// HoloPal site interactions — no dependencies.

/* ---------- live clock in the uplink bubble ---------- */
(function () {
  const el = document.getElementById('uClock');
  if (!el) return;
  function tick() {
    const d = new Date();
    el.textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  tick();
  setInterval(tick, 15000);
})();

/* ---------- uplink status cycler (a day in his life) ---------- */
(function () {
  const led = document.getElementById('uLed');
  const state = document.getElementById('uState');
  const msg = document.getElementById('uMsg');
  const task = document.getElementById('uTask');
  const barWrap = document.getElementById('uBarWrap');
  const bar = document.getElementById('uBar');
  if (!led || !state || !msg) return;

  const scenes = [
    { s: 'IDLE', led: '', m: 'Morning. The Moon set is still up — fishing at ten, as planned.', t: '', p: 0 },
    { s: 'WORKING', led: 'working', m: 'Rendering your clip — GPU is warm but happy.', t: 'cine/clips/hero-wave.mp4', p: 62 },
    { s: 'WORKING', led: 'working', m: 'Almost there. Holding up the tablet when it lands.', t: 'cine/clips/hero-wave.mp4', p: 94 },
    { s: 'DONE', led: 'done', m: 'Done. ✓ It is on your desktop, in the Videos folder.', t: '', p: 0 },
    { s: 'IDLE', led: '', m: 'New world lands tomorrow at 10:05. I will be… somewhere with a view.', t: '', p: 0 }
  ];
  let i = 0;
  function show() {
    const sc = scenes[i % scenes.length];
    state.textContent = sc.s;
    led.className = 'led' + (sc.led ? ' ' + sc.led : '');
    msg.textContent = sc.m;
    task.textContent = sc.t ? '› ' + sc.t : '';
    if (sc.p > 0) {
      barWrap.style.display = 'block';
      bar.style.width = '0%';
      requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = sc.p + '%'; }));
    } else {
      barWrap.style.display = 'none';
    }
    i++;
  }
  show();
  setInterval(show, 4200);
})();

/* ---------- hero world switcher ---------- */
(function () {
  const btns = document.querySelectorAll('[data-world]');
  const scenes = document.querySelectorAll('#stage .scene');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.toggle('on', b === btn));
      scenes.forEach(s => s.classList.toggle('on', s.dataset.scene === btn.dataset.world));
    });
  });
})();

/* ---------- expedition guessing-game demo (destination: Paris) ---------- */
(function () {
  const clueText = document.getElementById('clueText');
  const clueLabel = document.getElementById('clueLabel');
  const guessRow = document.getElementById('guessRow');
  const verdict = document.getElementById('verdict');
  const nextBtn = document.getElementById('nextClue');
  if (!clueText || !guessRow) return;

  const clues = [
    { label: 'POSTCARD № 1 · MORNING', text: 'Bonjour from somewhere with a very famous river. I am having a croissant the size of my head. The pigeons here have seen everything.' },
    { label: 'POSTCARD № 2 · MIDDAY', text: 'There is an iron tower here that was supposed to be temporary — 130+ years ago. It sparkles on the hour after dark. I waved. It did not wave back.' },
    { label: 'POSTCARD № 3 · THE GIVEAWAY', text: 'I am standing under the Eiffel Tower eating my second croissant. Even the pigeons are impressed. Where am I?' }
  ];
  const options = ['Paris', 'London', 'Rome', 'New York'];
  const answer = 'Paris';
  let idx = 0;
  let solved = false;

  function renderClue() {
    clueLabel.textContent = clues[idx].label;
    clueText.textContent = clues[idx].text;
    nextBtn.disabled = idx >= clues.length - 1;
    nextBtn.textContent = idx >= clues.length - 1 ? 'No more postcards' : 'Next postcard →';
  }
  options.forEach(name => {
    const b = document.createElement('button');
    b.textContent = name;
    b.addEventListener('click', () => {
      if (solved) return;
      if (name === answer) {
        solved = true;
        b.classList.add('right');
        verdict.textContent = '🎉 Nailed it — Paris! Expedition complete. Badge earned: River Cities № 1. Now you tell HIM what you learned.';
      } else {
        b.classList.add('wrong');
        b.disabled = true;
        verdict.textContent = 'Not ' + name + ' — good guess though. ' + (idx < clues.length - 1 ? 'Wait for the next postcard…' : 'Look at the clues again — iron tower, croissants…');
      }
    });
    guessRow.appendChild(b);
  });
  nextBtn.addEventListener('click', () => {
    if (idx < clues.length - 1) {
      idx++;
      if (!solved) verdict.textContent = '';
      renderClue();
    }
  });
  renderClue();
})();

/* ---------- scroll reveal ---------- */
(function () {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach(e => e.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.08 });
  els.forEach(e => io.observe(e));
})();
