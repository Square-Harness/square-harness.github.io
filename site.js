// The page's motion. Everything it shows is already in index.html: without this script the page shows the
// miniature in its start state, the first example and a still square.
(() => {
  const $ = (id) => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // -- What you can ask: the examples follow one another, as on the app's start page --------------------------
  // A skill pointed at or focused shows its own example for as long as it is pointed at.
  const skills = [...document.querySelectorAll('#skill-list li')];
  let ask = $('eg-ask');
  let shown = 0;
  let pointed = -1;
  function showExample(i) {
    if (i === shown) return;
    shown = i;
    skills.forEach((li, j) => li.classList.toggle('on', j === i));
    const next = ask.cloneNode(false); // a new node replays the example's entrance
    next.textContent = `“${skills[i].dataset.example}”`;
    ask.replaceWith(next);
    ask = next;
  }
  skills.forEach((li, i) => {
    li.tabIndex = 0;
    const point = () => { pointed = i; showExample(i); };
    const leave = () => { pointed = -1; };
    li.addEventListener('pointerenter', point);
    li.addEventListener('focus', point);
    li.addEventListener('pointerleave', leave);
    li.addEventListener('blur', leave);
  });
  if (!reduced) {
    setInterval(() => {
      if (pointed < 0 && !document.hidden) showExample((shown + 1) % skills.length);
    }, 4800);
  }

  // -- The miniature: drawn at 1120 px and scaled to fit, or the conversation alone when narrow ----------------
  const fit = $('fit');
  const stage = $('stage');
  const startState = stage.innerHTML;
  let k = 1;
  function size() {
    // style.css decides when the miniature is narrow: it then hides the sidebar.
    const narrow = getComputedStyle(stage.querySelector('.side')).display === 'none';
    k = narrow ? 1 : Math.min(1, fit.clientWidth / 1120);
    fit.classList.toggle('scaled', !narrow);
    fit.style.setProperty('--k', k);
  }
  new ResizeObserver(size).observe(fit);
  size();

  // The state squares, as the app draws them.
  const BOX = 'x="2.75" y="2.75" width="10.5" height="10.5"';
  const square = (state) => `<svg class="sq ${state}" viewBox="0 0 16 16">`
    + (state === 'complete' ? `<rect ${BOX} class="fill"/>` : `<rect ${BOX} class="box"/>`)
    + (state === 'running' ? '<rect x="5" y="5" width="6" height="6" class="fill pulse"/>' : '')
    + (state === 'reviewed' ? '<path d="M13.25 2.75V13.25H2.75Z" class="fill"/>' : '')
    + (state === 'gap' ? '<path d="M5 5l6 6M11 5l-6 6" class="mk"/>' : '')
    + '</svg>';
  const squares = (done, running) => square('complete').repeat(done) + (running ? square('running') : '');
  function step(id, state) {
    const li = $(id);
    li.hidden = false;
    li.dataset.phase = state === 'running' ? 'Now' : 'Done';
    li.querySelector('[data-sq], .sq').outerHTML = square(state);
    $('st-next').hidden = state === 'reviewed';
    $('st-next').querySelector('small').textContent = id === 'st-2' || id === 'st-4'
      ? 'Keep the result and the review.' : 'Check the proof and keep the result.';
  }
  function status(label, state, attempt, done, running, time) {
    const html = `${square(state)}<span>${label}</span>`;
    $('card-status').innerHTML = html;
    $('row-new-status').innerHTML = html;
    $('nb-state').innerHTML = html;
    $('nb-attempt').textContent = attempt;
    $('nb-count').innerHTML = squares(done, running);
    $('nb-time').textContent = time;
  }
  function reset() {
    stage.className = 'stage s-start';
    stage.innerHTML = startState;
  }
  // The message box glides from the start page to the foot of the conversation.
  function send() {
    stage.classList.remove('typing');
    stage.classList.add('leaving');
    setTimeout(() => {
      const composer = $('composer');
      const before = composer.getBoundingClientRect();
      stage.classList.remove('s-start', 'leaving');
      stage.classList.add('s-chat', 'gliding');
      $('typed').textContent = '';
      $('caret').hidden = true;
      $('ph').hidden = false;
      $('m-you').hidden = false;
      const after = composer.getBoundingClientRect();
      composer.animate([
        { transform: `translate(${(before.left - after.left) / k}px, ${(before.top - after.top) / k}px)` },
        { transform: 'none' },
      ], { duration: 520, easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)' });
      setTimeout(() => stage.classList.remove('gliding'), 540);
    }, 170);
  }

  // The script of the conversation: [time in ms, what happens].
  const TYPE_FROM = 1300, SEND_AT = 3500, THINK_FROM = 4300, ANSWER_AT = 5900;
  const SCRIPT = [
    [TYPE_FROM, () => { stage.classList.add('typing'); $('ph').hidden = true; $('caret').hidden = false; }],
    [SEND_AT, send],
    [THINK_FROM, () => { $('m-1').hidden = false; $('m-1-mark').classList.add('walk'); }],
    [ANSWER_AT, () => { $('m-1-thinking').hidden = true; $('m-1-text').hidden = false; $('m-1-mark').classList.remove('walk'); }],
    [6700, () => {
      $('m-card').hidden = false; $('row-new').hidden = false; $('parallel').textContent = '1/10';
      status('Attempt 1, solving', 'running', 'Attempt 1 of 5', 0, true, 'Just started');
      step('st-1', 'running');
    }],
    [7700, () => stage.classList.add('s-nb')],
    [9300, () => {
      step('st-1', 'complete'); step('st-2', 'running');
      status('Attempt 1, in review', 'running', 'Attempt 1 of 5', 0, true, '2 min of work');
    }],
    [10900, () => {
      step('st-2', 'gap'); $('st-2-obj').hidden = false; $('nb-findings').textContent = '1';
      step('st-3', 'running'); $('seg-steps-n').textContent = '2';
      status('Revising the proof', 'running', 'Attempt 2 of 5', 1, true, '3 min of work');
    }],
    [12700, () => {
      step('st-3', 'complete'); step('st-4', 'running');
      status('Attempt 2, in review', 'running', 'Attempt 2 of 5', 1, true, '5 min of work');
    }],
    [14300, () => {
      step('st-4', 'reviewed'); $('st-4-text').textContent = 'No objection left.';
      status('A second reader found no gap.', 'reviewed', 'Attempt 2 of 5', 2, false, '6 min of work');
      $('parallel').textContent = '0/10';
    }],
    [15300, () => {
      $('seg-steps').classList.remove('on'); $('seg-result').classList.add('on');
      $('steps').hidden = true; $('proof').hidden = false; $('m-2').hidden = false;
    }],
  ];
  const FADE_AT = 22500, RESTART_AT = 23000;

  if (reduced) {
    // For a reader who asks for less motion: the finished conversation, still.
    stage.className = 'stage s-chat';
    $('m-you').hidden = false;
    SCRIPT.slice(2).forEach(([, run]) => run());
  } else {
    const message = $('m-you').textContent;
    const play = $('play');
    let t = 0, next = 0, last = 0, playing = true, seen = false;
    function tick(now) {
      const dt = Math.min(100, now - (last || now));
      last = now;
      if (playing && seen && !document.hidden) {
        t += dt;
        if (t > TYPE_FROM && t < SEND_AT) {
          $('typed').textContent = message.slice(0, Math.round(message.length * Math.min(1, (t - TYPE_FROM) / 1900)));
        }
        if (t > THINK_FROM && t < ANSWER_AT) $('m-1-time').textContent = `${Math.floor((t - THINK_FROM) / 500)} s`;
        while (next < SCRIPT.length && SCRIPT[next][0] <= t) SCRIPT[next++][1]();
        if (t >= RESTART_AT) { reset(); t = 0; next = 0; }
        else if (t >= FADE_AT) stage.classList.add('fade');
      }
      requestAnimationFrame(tick);
    }
    new IntersectionObserver((entries) => { seen = entries[0].isIntersecting; }, { threshold: 0.25 }).observe(stage);
    requestAnimationFrame(tick);
    play.addEventListener('click', () => {
      playing = !playing;
      play.textContent = playing ? 'Pause' : 'Play';
    });
    play.hidden = false;

    // -- The square off the edge turns as the page scrolls ------------------------------------------------------
    const turn = $('edge-turn');
    let queued = false;
    addEventListener('scroll', () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        turn.setAttribute('transform', `rotate(${(18 + scrollY * 0.012).toFixed(2)})`);
      });
    }, { passive: true });
  }
})();
