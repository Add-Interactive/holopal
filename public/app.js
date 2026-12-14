// NexPal — no dependencies. View switching, copy-tone toggle, rail status,
// film tiles, and the Expedition guessing-game demo.

/* ---------- view switching ---------- */
(function () {
  const btns = document.querySelectorAll('[data-view-target]');
  const views = document.querySelectorAll('.view');
  const content = document.querySelector('.content');
  function show(name) {
    let found = false;
    views.forEach(v => {
      const on = v.id === 'view-' + name;
      v.classList.toggle('active', on);
      if (on) found = true;
    });
    if (!found) name = 'overview';
    btns.forEach(b => b.classList.toggle('on', b.dataset.viewTarget === name));
    if (content) content.scrollTop = 0;
    if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
  }
  btns.forEach(b => b.addEventListener('click', () => show(b.dataset.viewTarget)));
  document.querySelectorAll('[data-goto]').forEach(b =>
    b.addEventListener('click', () => show(b.dataset.goto)));
  window.addEventListener('hashchange', () => show(location.hash.slice(1) || 'overview'));
  show(location.hash.slice(1) || 'overview');
})();

/* ---------- Parents / Kids copy-tone toggle ---------- */
(function () {
  const bp = document.getElementById('modeParents');
  const bk = document.getElementById('modeKids');
  if (!bp || !bk) return;
  function setMode(mode) {
    document.body.dataset.mode = mode;
    bp.classList.toggle('on', mode === 'parents');
    bk.classList.toggle('on', mode === 'kids');
    document.querySelectorAll('[data-parent]').forEach(el => {
      el.textContent = mode === 'kids' ? el.dataset.kid : el.dataset.parent;
    });
  }
  bp.addEventListener('click', () => setMode('parents'));
  bk.addEventListener('click', () => setMode('kids'));
})();

/* ---------- rail status: clock + uplink cycler ---------- */
(function () {
  const clock = document.getElementById('uClock');
  function tick() {
    if (!clock) return;
    const d = new Date();
    clock.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  tick(); setInterval(tick, 20000);

  const led = document.getElementById('uLed');
  const state = document.getElementById('uState');
  const msg = document.getElementById('uMsg');
  if (!led || !state || !msg) return;
  const feed = [
    ['IDLE', '', 'The Moon set is still up. Fishing at ten, as planned.'],
    ['WORKING', 'work', 'Rendering tonight’s world — buddy and background as one scene.'],
    ['DONE', 'done', 'New world installed. Exactly one buddy, as always.'],
    ['IDLE', '', 'Task-Manager is quiet. Two services green, heat nominal.'],
    ['WORKING', 'work', 'Icon Space reflowed around a new window. He noticed. He always notices.'],
    ['IDLE', '', 'Standing by — feet planted, bubble up, world turning slowly.']
  ];
  let i = 0;
  setInterval(() => {
    i = (i + 1) % feed.length;
    state.textContent = feed[i][0];
    led.className = 'led' + (feed[i][1] ? ' ' + feed[i][1] : '');
    msg.textContent = feed[i][2];
  }, 6000);
})();

/* ---------- film tiles ---------- */
(function () {
  function wire(frameId, videoId, overlayId) {
    const frame = document.getElementById(frameId);
    const video = document.getElementById(videoId);
    const overlay = document.getElementById(overlayId);
    if (!frame || !video || !overlay) return;
    overlay.addEventListener('click', () => {
      frame.classList.add('playing');
      video.setAttribute('controls', '');
      const p = video.play();
      if (p && p.catch) p.catch(() => { /* missing file: controls stay available */ });
    });
    video.addEventListener('ended', () => {
      frame.classList.remove('playing');
      video.removeAttribute('controls');
    });
  }
  wire('videoFrame', 'explainer', 'vOverlay');
  wire('videoFrame2', 'featuresVideo', 'vOverlay2');
})();

/* ---------- Expedition guessing-game demo ---------- */
(function () {
  const label = document.getElementById('clueLabel');
  const clue = document.getElementById('clueText');
  const row = document.getElementById('guessRow');
  const verdict = document.getElementById('verdict');
  const next = document.getElementById('nextClue');
  if (!label || !clue || !row || !verdict || !next) return;

  const cards = [
    { tag: 'POSTCARD № 1 · MORNING',
      text: '“I woke up somewhere with a river through the middle and more bridges than I can count. The bread here smells incredible.”',
      fact: 'Fact drip: the river is the Seine — it splits the city into the Left Bank and the Right Bank.' },
    { tag: 'POSTCARD № 2 · AFTERNOON',
      text: '“Climbed a tower made of iron today. The whole city sparkled below me. It was finished in 1889 — for a world’s fair.”',
      fact: 'Fact drip: the tower was the tallest building on Earth for 41 years.' },
    { tag: 'POSTCARD № 3 · EVENING',
      text: '“Tonight the tower sparkles on the hour, every hour. Tomorrow, explorer, we go home. Where am I?”',
      fact: 'Teach-back time: tell me one thing you learned today, explorer.' }
  ];
  const answer = 'Paris';
  const choices = ['Paris', 'London', 'Rome'];
  let idx = 0, solved = false;

  function render() {
    label.textContent = cards[idx].tag;
    clue.textContent = cards[idx].text;
    verdict.innerHTML = '';
    next.disabled = true;
    next.textContent = idx < cards.length - 1 ? 'Next postcard' : 'Start again';
    row.innerHTML = '';
    choices.forEach(city => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'guess';
      b.textContent = city;
      b.addEventListener('click', () => guess(b, city));
      row.appendChild(b);
    });
  }
  function guess(btn, city) {
    if (solved) return;
    if (city === answer) {
      solved = true;
      btn.classList.add('right');
      verdict.innerHTML = '<b>That’s it — ' + answer + '.</b> ' + cards[idx].fact;
      next.disabled = false;
    } else {
      btn.classList.add('wrong');
      verdict.innerHTML = 'Not ' + city + ' — but look at the gates again. ' + cards[idx].fact;
    }
  }
  next.addEventListener('click', () => {
    solved = false;
    idx = (idx + 1) % cards.length;
    render();
  });
  render();
})();
