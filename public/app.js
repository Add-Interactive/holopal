// HoloPal dashboard — no dependencies.

/* ---------- view switching (the dashboard core) ---------- */
(function () {
  const btns = document.querySelectorAll('[data-view-target]');
  const views = document.querySelectorAll('.view');
  if (!btns.length || !views.length) return;
  const content = document.querySelector('.content');
  function show(name) {
    if (!document.getElementById('view-' + name)) name = 'overview';
    views.forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
    btns.forEach(b => b.classList.toggle('on', b.dataset.viewTarget === name));
    if (content) content.scrollTop = 0;
    if (window.location.hash !== '#' + name) {
      history.replaceState(null, '', '#' + name);
    }
  }
  btns.forEach(b => b.addEventListener('click', () => show(b.dataset.viewTarget)));
  document.querySelectorAll('[data-goto]').forEach(el => {
    el.addEventListener('click', () => show(el.dataset.goto));
  });
  window.HoloPalShow = show;
  const initial = (window.location.hash || '').replace('#', '');
  if (initial && document.getElementById('view-' + initial)) show(initial);
})();

/* ---------- parents / kids mode toggle ---------- */
(function () {
  const btnP = document.getElementById('modeParents');
  const btnK = document.getElementById('modeKids');
  if (!btnP || !btnK) return;
  const swappable = document.querySelectorAll('[data-parent]');
  function setMode(mode) {
    document.body.dataset.mode = mode;
    btnP.classList.toggle('on', mode === 'parents');
    btnK.classList.toggle('on', mode === 'kids');
    swappable.forEach(el => {
      const txt = mode === 'kids' ? el.dataset.kid : el.dataset.parent;
      if (txt) el.textContent = txt;
    });
  }
  btnP.addEventListener('click', () => setMode('parents'));
  btnK.addEventListener('click', () => setMode('kids'));
})();

/* ---------- hero starfield (drifting particle canvas) ---------- */
(function () {
  const cv = document.getElementById('starCanvas');
  if (!cv) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, stars = [];
  function size() {
    const host = cv.parentElement;
    if (!host || !host.offsetWidth) return;
    W = cv.width = host.offsetWidth;
    H = cv.height = host.offsetHeight;
    const n = Math.min(110, Math.floor(W * H / 18000));
    stars = [];
    for (let i = 0; i < n; i++) {
      stars.push({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 1.4 + 0.4,
        vx: (Math.random() - 0.5) * 0.06, vy: Math.random() * 0.04 + 0.012,
        ph: Math.random() * Math.PI * 2, sp: Math.random() * 0.01 + 0.003
      });
    }
  }
  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      s.ph += s.sp;
      s.x += s.vx; s.y += s.vy;
      if (s.y > H + 4) { s.y = -4; s.x = Math.random() * W; }
      if (s.x < -4) s.x = W + 4; if (s.x > W + 4) s.x = -4;
      const a = 0.2 + 0.55 * (0.5 + 0.5 * Math.sin(s.ph));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#bfeaff';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!reduced) requestAnimationFrame(frame);
  }
  size();
  window.addEventListener('resize', size);
  frame();
})();

/* ---------- live clock in the rail uplink ---------- */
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

/* ---------- scene viewport: world switcher ---------- */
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

/* ---------- the mascot: wave + rotating lines ---------- */
(function () {
  const mascot = document.getElementById('mascot');
  const bubble = document.getElementById('mascotBubble');
  if (!mascot || !bubble) return;
  const lines = [
    "Hi! I'm Gizmo — I live here. Click me, I wave back!",
    "This morning I woke up on the Moon. Tomorrow? A surprise.",
    "Psst — there's a beast under the fishing beach. Don't tell him.",
    "I know 100+ facts about volcanoes. The Expeditions view has my favorites.",
    "Birthdays are my favorite. I NEVER forget a birthday.",
    "Every night a new world. Every morning: where am I?!",
    "Go on — press Play on the Expedition day. It's my favorite part."
  ];
  let li = 0;
  function nextLine() {
    li = (li + 1) % lines.length;
    bubble.textContent = lines[li];
    bubble.classList.remove('pop');
    void bubble.offsetWidth;
    bubble.classList.add('pop');
  }
  mascot.addEventListener('click', () => {
    mascot.classList.remove('waving');
    void mascot.offsetWidth;
    mascot.classList.add('waving');
    nextLine();
  });
  setInterval(() => { if (!document.hidden) nextLine(); }, 9000);
})();

/* ---------- a day of an expedition: interactive player ---------- */
(function () {
  const stage = document.getElementById('dpStage');
  const caption = document.getElementById('dpCaption');
  const playBtn = document.getElementById('dpPlay');
  const bar = document.getElementById('dpBar');
  const dotsWrap = document.getElementById('dpDots');
  if (!stage || !playBtn) return;

  const artPostcard = '<svg viewBox="0 0 300 130"><rect x="55" y="14" width="190" height="104" rx="8" fill="rgba(0,229,255,.07)" stroke="#00e5ff" stroke-width="2"/><rect x="196" y="24" width="38" height="30" fill="none" stroke="#ffb84d" stroke-dasharray="4 3"/><text x="215" y="44" text-anchor="middle" font-size="14">✈</text><path d="M70 96 Q120 60 160 84 T232 70" stroke="#8ff4ff" stroke-width="2" fill="none"/><circle cx="92" cy="42" r="11" fill="#ffb84d" opacity=".8"/><text x="150" y="112" text-anchor="middle" font-family="monospace" font-size="10" fill="#7fb2c2">WHERE AM I?</text></svg>';
  const artFacts = '<svg viewBox="0 0 300 130"><g font-family="monospace"><rect x="30" y="16" width="180" height="30" rx="14" fill="rgba(0,229,255,.10)" stroke="rgba(0,229,255,.4)"/><text x="44" y="35" font-size="11" fill="#d8f9ff">💡 The river here is 777 km long…</text><rect x="70" y="54" width="200" height="30" rx="14" fill="rgba(0,229,255,.10)" stroke="rgba(0,229,255,.4)"/><text x="84" y="73" font-size="11" fill="#d8f9ff">💡 …and pigeons outnumber tourists!</text><rect x="44" y="92" width="168" height="30" rx="14" fill="rgba(255,184,77,.10)" stroke="rgba(255,184,77,.5)"/><text x="58" y="111" font-size="11" fill="#ffe1a8">💡 One drip at a time. No firehose.</text></g></svg>';
  const artClue = '<svg viewBox="0 0 300 130"><rect x="55" y="14" width="190" height="104" rx="8" fill="rgba(255,184,77,.06)" stroke="#ffb84d" stroke-width="2"/><path d="M150 100 L166 34 L172 100 Z" fill="none" stroke="#ffb84d" stroke-width="2.4"/><path d="M138 66 h36 M142 80 h28" stroke="#ffb84d" stroke-width="2"/><text x="150" y="112" text-anchor="middle" font-family="monospace" font-size="10" fill="#7fb2c2">CLUE № 2 · BOLDER…</text></svg>';
  const artTeach = '<svg viewBox="0 0 300 130"><g font-family="monospace"><rect x="18" y="18" width="150" height="32" rx="15" fill="rgba(77,255,166,.10)" stroke="rgba(77,255,166,.5)"/><text x="32" y="39" font-size="11.5" fill="#d8ffe9">🧒 “The tower sparkles!”</text><rect x="120" y="62" width="164" height="32" rx="15" fill="rgba(0,229,255,.10)" stroke="rgba(0,229,255,.45)"/><text x="134" y="83" font-size="11.5" fill="#d8f9ff">🤖 “You taught me!”</text><text x="150" y="118" text-anchor="middle" font-size="12" fill="#ffb84d">★ ★ ★</text></g></svg>';
  const artRecap = '<svg viewBox="0 0 300 130"><rect x="70" y="10" width="160" height="110" rx="8" fill="rgba(0,229,255,.06)" stroke="#00e5ff" stroke-width="2"/><text x="150" y="34" text-anchor="middle" font-family="monospace" font-size="11" fill="#8ff4ff">WHAT WE EXPLORED</text><g font-family="monospace" font-size="11" fill="#d8f9ff"><text x="88" y="58">✓ Guessed it on clue 2</text><text x="88" y="78">✓ 6 facts discovered</text><text x="88" y="98">✓ Teach-back complete</text></g><circle cx="216" cy="102" r="13" fill="rgba(255,184,77,.2)" stroke="#ffb84d"/><text x="216" y="107" text-anchor="middle" font-size="13">🏅</text></svg>';

  const steps = [
    { time: '07:00 · MORNING', title: 'Postcard № 1 lands', art: artPostcard,
      text: 'A new world fades in and the first postcard arrives with a single clue. Where is he today? The mystery is on.',
      cap: 'Morning: the world lands, the first clue drops. Curiosity first — answers later.' },
    { time: 'THROUGH THE DAY', title: 'Fact drips', art: artFacts,
      text: 'Bubble-sized facts and history, tied to the scene, following the kid\u2019s curiosity — never a firehose.',
      cap: 'Fact drips: small, true, and timed to wonder — not to a lesson plan.' },
    { time: '13:00 · MIDDAY', title: 'A bolder clue', art: artClue,
      text: 'Postcard № 2 narrows it down. Wrong guesses are part of the fun — every one teaches something.',
      cap: 'Midday: the clues get bolder. The detective work gets serious.' },
    { time: '15:00 · GUESSING TIME', title: 'Where is he?', art: '',
      text: 'Iron tower. Croissants. A famous river. Three choices — one explorer.',
      cap: 'Guessing time! Pick a city — the day waits for the detective\u2019s answer.', guess: true },
    { time: '16:30 · TEACH-BACK', title: 'Now teach him back', art: artTeach,
      text: 'The kid tells the buddy what they learned. He reacts, he celebrates — a co-learner, not a lecturer.',
      cap: 'Teach-back: kids remember what they teach. He\u2019s all ears.' },
    { time: '19:00 · EVENING', title: 'Parent recap + a badge', art: artRecap,
      text: '“What we explored,” delivered to parents — and a new Journey Badge for the shelf.',
      cap: 'Evening: parents get the recap, explorers get the badge. Day complete. 🏅' }
  ];

  let idx = -1, timer = null, playing = false;

  const dots = steps.map((s, i) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', 'Step ' + (i + 1) + ': ' + s.title);
    d.addEventListener('click', () => { stop(); go(i); });
    dotsWrap.appendChild(d);
    return d;
  });

  function paintDots() {
    dots.forEach((d, i) => {
      d.classList.toggle('on', i === idx);
      d.classList.toggle('done', i < idx);
    });
    bar.style.width = idx < 0 ? '0%' : (idx / (steps.length - 1)) * 100 + '%';
  }

  function go(i) {
    idx = i;
    const s = steps[i];
    let html = '<div class="dp-scene" id="dpScene"><div class="dp-time">' + s.time + '</div>' +
      (s.art ? s.art : '') + '<h4>' + s.title + '</h4><p>' + s.text + '</p>';
    if (s.guess) {
      html += '<div class="dp-guess" id="dpGuess">' +
        ['Paris', 'London', 'Rome'].map(c => '<button type="button" data-city="' + c + '">' + c + '</button>').join('') +
        '</div>';
    }
    html += '</div>';
    stage.innerHTML = html;
    caption.textContent = s.cap;
    paintDots();
    if (s.guess) {
      const row = document.getElementById('dpGuess');
      row.querySelectorAll('button').forEach(b => {
        b.addEventListener('click', () => {
          if (b.dataset.city === 'Paris') {
            b.classList.add('right');
            caption.textContent = '🎉 PARIS! Nailed it — and that\u2019s the real demo destination below, too. Onward to teach-back…';
            setTimeout(() => { if (playing) next(); }, 1900);
          } else {
            b.classList.add('wrong');
            b.disabled = true;
            const sc = document.getElementById('dpScene');
            sc.classList.remove('shake'); void sc.offsetWidth; sc.classList.add('shake');
            caption.textContent = 'Not ' + b.dataset.city + ' — think iron towers and croissants…';
          }
        });
      });
    }
  }

  function next() {
    if (idx >= steps.length - 1) { stop(); playBtn.textContent = '↻ Replay the day'; return; }
    go(idx + 1);
    if (steps[idx].guess) { clearInterval(timer); timer = null; return; }
    if (playing && !timer) timer = setInterval(next, 3000);
  }
  function stop() {
    playing = false;
    if (timer) { clearInterval(timer); timer = null; }
    playBtn.textContent = idx >= steps.length - 1 ? '↻ Replay the day' : '▶ Play the day';
  }
  playBtn.addEventListener('click', () => {
    if (playing) { stop(); return; }
    if (idx >= steps.length - 1) idx = -1;
    playing = true;
    playBtn.textContent = '⏸ Pause';
    next();
    if (!timer && !steps[idx].guess) timer = setInterval(next, 3000);
  });
  paintDots();
})();

/* ---------- fact-drip ticker (lives in the Fact Drips card) ---------- */
(function () {
  const stack = document.getElementById('tkStack');
  if (!stack) return;
  const facts = [
    ['FACT DRIP', 'A blue whale\u2019s heart is the size of a small car — and its beat can be heard 3 km away.'],
    ['FACT DRIP', 'The Moon drifts about 3.8 cm away from Earth every year. Wave a little harder.'],
    ['FACT DRIP', 'Octopuses have three hearts and blue blood. The deep is stranger than fiction.'],
    ['FACT DRIP', 'The Eiffel Tower grows about 15 cm taller in summer, when the iron warms up.'],
    ['FACT DRIP', 'Sea otters hold hands while they sleep so they don\u2019t drift apart.'],
    ['FACT DRIP', 'Some volcanoes erupt ice instead of lava. They\u2019re called cryovolcanoes.']
  ];
  let fi = 0;
  function drip() {
    const f = facts[fi % facts.length]; fi++;
    const b = document.createElement('div');
    b.className = 'fact-bubble';
    b.innerHTML = '<small>' + f[0] + '</small>' + f[1];
    stack.querySelectorAll('.fact-bubble').forEach(x => x.classList.add('old'));
    stack.appendChild(b);
    while (stack.children.length > 3) stack.removeChild(stack.firstChild);
  }
  drip(); drip();
  setInterval(() => { if (!document.hidden) drip(); }, 3400);
})();

/* ---------- life layer: birthday moment (Family view, this panel only) ---------- */
(function () {
  const btn = document.getElementById('bdayBtn');
  const box = document.getElementById('confettiBox');
  const line = document.getElementById('bdayLine');
  if (!btn || !box) return;
  const colors = ['#00e5ff', '#ffb84d', '#ff4d6d', '#4dffa6', '#b78cff', '#8ff4ff'];
  btn.addEventListener('click', () => {
    line.textContent = '🎉 “Happy Birthday, Maya!” — the desktop turned into a party at breakfast, because today is HER day.';
    for (let i = 0; i < 42; i++) {
      const s = document.createElement('span');
      s.style.left = (Math.random() * 100) + '%';
      s.style.background = colors[i % colors.length];
      s.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
      s.style.setProperty('--rot', (Math.random() * 620 + 200) + 'deg');
      s.style.animationDelay = (Math.random() * 0.35) + 's';
      box.appendChild(s);
      setTimeout(() => s.remove(), 3200);
    }
  });
})();

/* ---------- expedition guessing-game demo (destination: Paris) ---------- */
(function () {
  const clueText = document.getElementById('clueText');
  const clueLabel = document.getElementById('clueLabel');
  const guessRow = document.getElementById('guessRow');
  const verdict = document.getElementById('verdict');
  const nextBtn = document.getElementById('nextClue');
  const card = document.getElementById('postcard');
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
      if (card) { card.classList.remove('flip'); void card.offsetWidth; card.classList.add('flip'); }
      renderClue();
    }
  });
  renderClue();
})();

/* ---------- the films: poster overlays with graceful missing-file state ---------- */
(function () {
  function setupFilm(frameId, videoId, overlayId, noteId, waitingNote) {
    const frame = document.getElementById(frameId);
    const video = document.getElementById(videoId);
    const overlay = document.getElementById(overlayId);
    const note = document.getElementById(noteId);
    if (!frame || !video || !overlay) return;
    let tried = false;
    overlay.addEventListener('click', () => {
      const p = video.play();
      if (p && typeof p.then === 'function') {
        p.then(() => { frame.classList.add('playing'); })
         .catch(() => { if (note) note.textContent = waitingNote; });
      } else if (video.readyState >= 2) {
        frame.classList.add('playing');
      }
      tried = true;
    });
    video.addEventListener('error', () => {
      if (note && !tried) note.textContent = waitingNote;
    }, true);
    video.addEventListener('pause', () => {
      if (video.currentTime === 0) frame.classList.remove('playing');
    });
  }
  setupFilm('videoFrame', 'explainer', 'vOverlay', 'vNote',
    '▶ The film joins this page the moment it lands in the library.');
  setupFilm('videoFrame2', 'featuresVideo', 'vOverlay2', 'vNote2',
    '▶ The systems film joins this page the moment it lands in the library.');
})();
