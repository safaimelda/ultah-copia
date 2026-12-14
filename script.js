/* ==========================================================================
   A Little Surprise — Birthday Wishes
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Config
     ------------------------------------------------------------------------ */

  const CONFIG = {
    password: 'sayang',
    name: 'Sayang'
  };

  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));

  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  /* Deterministic pseudo-random generator so the jewel layout stays pretty */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ------------------------------------------------------------------------
     Elements
     ------------------------------------------------------------------------ */

  const gate = $('#gate');
  const gateCard = $('#gateCard');
  const gateForm = $('#gateForm');
  const passwordInput = $('#password');
  const eyeButton = $('#eyeButton');
  const openButton = $('#openButton');
  const errorText = $('#passwordError');
  const hintRow = $('#hintRow');
  const celebration = $('#celebration');
  const todayDate = $('#todayDate');
  const cakeScene = $('#cakeScene');
  const cakeSvg = $('.cake-svg');
  const blowButton = $('#blowButton');
  const birthdayTitle = $('#birthdayTitle');
  const hugButton = $('#hugButton');
  const replayButton = $('#replayButton');
  const musicButton = $('#musicButton');
  const fxLayer = $('#fxLayer');
  const toast = $('#toast');
  const transition = $('#transition');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     Decorative background: scattered rhinestones & twinkles
     ------------------------------------------------------------------------ */

  const JEWEL_SYMBOLS = [
    'jewel-heart', 'jewel-star', 'jewel-flower', 'jewel-oval',
    'jewel-teardrop', 'jewel-diamond', 'jewel-square', 'jewel-round'
  ];

  const JEWEL_COLORS = [
    '#ff2e93', '#e6197f', '#ff77b7', '#ffb3d9', '#e1144f', '#9b30e8', '#b56cff',
    '#2b8cff', '#6ec8ff', '#19c8c8', '#0fae9a', '#1fbf5a', '#9be02f', '#ffcc17', '#ff9d00', '#f4f0ff'
  ];

  function createJewelElement(tag, className, attrs, symbol, color) {
    const el = document.createElement(tag);
    el.className = className;
    if (attrs) {
      Object.keys(attrs).forEach((key) => el.style.setProperty(key, attrs[key]));
    }
    if (tag === 'svg') {
      el.setAttribute('viewBox', '0 0 100 100');
      el.setAttribute('aria-hidden', 'true');
      const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', '#' + symbol);
      el.appendChild(use);
    } else {
      el.style.color = color;
      el.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#' + symbol + '"></use></svg>';
    }
    return el;
  }

  function buildJewelField() {
    const field = $('#jewelField');
    if (!field) return;
    const rnd = mulberry32(20261214);
    const frag = document.createDocumentFragment();

    const slots = [];

    // Columns of crystals down both sides
    for (let i = 0; i < 9; i++) {
      slots.push({ x: 0.8 + rnd() * 8, y: 3 + i * 10.6 + rnd() * 4, size: 34 + rnd() * 30 });
      slots.push({ x: 86.8 + rnd() * 8, y: 3 + i * 10.6 + rnd() * 4, size: 34 + rnd() * 30 });
    }
    // Top edge (kept away from the centered headings)
    slots.push({ x: 11 + rnd() * 6, y: 1 + rnd() * 3, size: 28 + rnd() * 14 });
    slots.push({ x: 76 + rnd() * 6, y: 1 + rnd() * 3, size: 28 + rnd() * 14 });
    // Bottom edge
    slots.push({ x: 10 + rnd() * 8, y: 90.5 + rnd() * 3, size: 26 + rnd() * 14 });
    slots.push({ x: 76 + rnd() * 8, y: 90.5 + rnd() * 3, size: 26 + rnd() * 14 });
    // Small round rhinestones for extra sparkle
    for (let i = 0; i < 14; i++) {
      const leftSide = i % 2 === 0;
      slots.push({
        x: leftSide ? 2 + rnd() * 14 : 82 + rnd() * 14,
        y: 2 + rnd() * 94,
        size: 11 + rnd() * 11,
        symbol: 'jewel-round',
        plain: true
      });
    }

    slots.forEach((slot) => {
      const symbol = slot.symbol || JEWEL_SYMBOLS[Math.floor(rnd() * JEWEL_SYMBOLS.length)];
      const color = JEWEL_COLORS[Math.floor(rnd() * JEWEL_COLORS.length)];
      const blurry = !slot.plain && rnd() < 0.18;
      const el = createJewelElement('div', 'bg-jewel' + (rnd() < 0.3 ? ' is-glint' : ''), {
        '--x': slot.x.toFixed(2) + '%',
        '--y': slot.y.toFixed(2) + '%',
        '--size': (blurry ? slot.size * 1.2 : slot.size).toFixed(1) + 'px',
        '--rot': (blurry ? rnd() * 60 - 30 : rnd() * 50 - 25).toFixed(0) + 'deg',
        '--op': slot.plain ? (0.74 + rnd() * 0.2).toFixed(2) : blurry ? (0.46 + rnd() * 0.14).toFixed(2) : (0.88 + rnd() * 0.1).toFixed(2),
        '--blur': blurry ? (1.2 + rnd() * 1.4).toFixed(1) + 'px' : '0px',
        '--dur': (5.5 + rnd() * 4.5).toFixed(2) + 's',
        '--delay': (-rnd() * 6).toFixed(2) + 's'
      }, symbol, color);
      frag.appendChild(el);
    });

    field.appendChild(frag);
  }

  function buildSparkleField() {
    const field = $('#sparkleField');
    if (!field) return;
    const rnd = mulberry32(77123);
    const frag = document.createDocumentFragment();
    const glyphs = ['✦', '✧', '✶', '✦', '·'];
    const colors = ['#fff7e6', '#ffe2ee', '#ffeab8', '#ffffff'];

    for (let i = 0; i < 20; i++) {
      const span = document.createElement('span');
      span.className = 'twinkle';
      span.textContent = glyphs[Math.floor(rnd() * glyphs.length)];
      span.setAttribute('aria-hidden', 'true');
      span.style.setProperty('--x', (rnd() * 96 + 2).toFixed(2) + '%');
      span.style.setProperty('--y', (rnd() * 94 + 3).toFixed(2) + '%');
      span.style.setProperty('--size', (9 + rnd() * 11).toFixed(0) + 'px');
      span.style.setProperty('--color', colors[Math.floor(rnd() * colors.length)]);
      span.style.setProperty('--dur', (2.6 + rnd() * 2.6).toFixed(2) + 's');
      span.style.setProperty('--delay', (-rnd() * 4).toFixed(2) + 's');
      span.style.setProperty('--max-op', (0.55 + rnd() * 0.4).toFixed(2));
      frag.appendChild(span);
    }

    field.appendChild(frag);
  }

  /* ------------------------------------------------------------------------
     Audio: a gentle music-box rendition of "Happy Birthday"
     ------------------------------------------------------------------------ */

  const audio = {
    ctx: null,
    master: null,
    music: null,
    sfx: null,
    noise: null,
    supported: !!(window.AudioContext || window.webkitAudioContext),
    musicOn: true,
    timer: null,
    nextTime: 0,
    index: 0,
    unlocked: false
  };

  const NOTE_OFFSETS = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };

  function noteToFreq(note) {
    const match = /^([A-G]#?)(-?\d)$/.exec(note);
    if (!match) return 440;
    const midi = (parseInt(match[2], 10) + 1) * 12 + NOTE_OFFSETS[match[1]];
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  // Duration is measured in beats (1 beat = 0.52s)
  const MELODY = [
    ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
    ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
    ['G4', 0.75], ['G4', 0.25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
    ['F5', 0.75], ['F5', 0.25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 2],
    ['REST', 2]
  ];
  const BEAT = 0.52;

  function buildAudio() {
    if (audio.ctx || !audio.supported) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      audio.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = 0.55;
      master.connect(ctx.destination);
      audio.master = master;

      // Music bus with a soft echo for a music-box charm
      const music = ctx.createGain();
      music.gain.value = 0.62;
      music.connect(master);
      audio.music = music;

      const delay = ctx.createDelay(1);
      delay.delayTime.value = 0.27;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.26;
      const wet = ctx.createGain();
      wet.gain.value = 0.24;
      const tone = ctx.createBiquadFilter();
      tone.type = 'lowpass';
      tone.frequency.value = 2300;
      music.connect(delay);
      delay.connect(tone);
      tone.connect(feedback);
      feedback.connect(delay);
      tone.connect(wet);
      wet.connect(master);

      // SFX bus (blow, sparkle)
      const sfx = ctx.createGain();
      sfx.gain.value = 0.8;
      sfx.connect(master);
      audio.sfx = sfx;

      // Reusable noise buffer
      const seconds = 1.2;
      const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      audio.noise = buffer;
    } catch (err) {
      audio.supported = false;
      audio.ctx = null;
    }
  }

  function playBell(freq, time, dur, vol, destination) {
    if (!audio.ctx) return;
    const ctx = audio.ctx;
    const dest = destination || audio.music;
    const end = time + Math.max(1.1, dur * 2.3);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(vol, time + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, end);
    env.connect(dest);

    const fundamental = ctx.createOscillator();
    fundamental.type = 'sine';
    fundamental.frequency.value = freq;

    const shimmer = ctx.createOscillator();
    shimmer.type = 'triangle';
    shimmer.frequency.value = freq * 2.002;
    const shimmerGain = ctx.createGain();
    shimmerGain.gain.value = 0.2;

    const body = ctx.createOscillator();
    body.type = 'sine';
    body.frequency.value = freq / 2;
    const bodyGain = ctx.createGain();
    bodyGain.gain.value = 0.16;

    fundamental.connect(env);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(env);
    body.connect(bodyGain);
    bodyGain.connect(env);

    const stopAt = end + 0.08;
    [fundamental, shimmer, body].forEach((osc) => {
      osc.start(time);
      osc.stop(stopAt);
    });
  }

  function scheduleMusic() {
    if (!audio.ctx || !audio.musicOn) return;
    const lookahead = audio.ctx.currentTime + 0.9;
    let guard = 0;
    while (audio.nextTime < lookahead && guard < 12) {
      const [note, beats] = MELODY[audio.index];
      const dur = beats * BEAT;
      if (note !== 'REST') {
        const freq = noteToFreq(note);
        playBell(freq, audio.nextTime, dur, 0.42);
        // soft sparkle an octave above on longer notes
        if (beats >= 2) playBell(freq * 2, audio.nextTime + 0.02, dur * 0.6, 0.08);
      }
      audio.nextTime += dur;
      audio.index = (audio.index + 1) % MELODY.length;
      guard++;
    }
  }

  function startMusic() {
    if (!audio.ctx || !audio.musicOn) return;
    if (audio.timer) return;
    audio.nextTime = audio.ctx.currentTime + 0.25;
    audio.index = 0;
    audio.music.gain.cancelScheduledValues(audio.ctx.currentTime);
    audio.music.gain.setValueAtTime(0.62, audio.ctx.currentTime);
    scheduleMusic();
    audio.timer = window.setInterval(scheduleMusic, 140);
  }

  function stopMusic() {
    if (audio.timer) {
      window.clearInterval(audio.timer);
      audio.timer = null;
    }
    if (audio.ctx && audio.music) {
      audio.music.gain.cancelScheduledValues(audio.ctx.currentTime);
      audio.music.gain.setTargetAtTime(0.0001, audio.ctx.currentTime, 0.08);
    }
  }

  function unlockAudio() {
    if (!audio.supported) return;
    buildAudio();
    if (!audio.ctx) return;
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    audio.unlocked = true;
    if (audio.musicOn) {
      audio.music.gain.cancelScheduledValues(audio.ctx.currentTime);
      audio.music.gain.setValueAtTime(0.62, audio.ctx.currentTime);
      startMusic();
    }
  }

  function playNoiseBurst(startFreq, endFreq, duration, peak, when) {
    if (!audio.ctx || !audio.sfx || !audio.noise || !audio.musicOn) return;
    const ctx = audio.ctx;
    const t = when || ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = audio.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.9;
    filter.frequency.setValueAtTime(startFreq, t);
    filter.frequency.exponentialRampToValueAtTime(endFreq, t + duration);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(peak, t + 0.06);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.connect(filter);
    filter.connect(env);
    env.connect(audio.sfx);
    src.start(t);
    src.stop(t + duration + 0.05);
  }

  function playBlowSound() {
    playNoiseBurst(1200, 300, 0.75, 0.42);
  }

  function playChime() {
    if (!audio.ctx || !audio.musicOn) return;
    const t = audio.ctx.currentTime + 0.02;
    [['C6', 0], ['E6', 0.08], ['G6', 0.16], ['C7', 0.24], ['E6', 0.42], ['G6', 0.5]].forEach(([note, offset]) => {
      playBell(noteToFreq(note), t + offset, 0.9, 0.3, audio.sfx);
    });
    playNoiseBurst(5200, 3000, 0.5, 0.1, t + 0.05);
  }

  function playHugSound() {
    if (!audio.ctx || !audio.musicOn) return;
    const t = audio.ctx.currentTime + 0.01;
    [['E6', 0], ['A6', 0.09], ['C7', 0.18]].forEach(([note, offset]) => {
      playBell(noteToFreq(note), t + offset, 0.7, 0.22, audio.sfx);
    });
  }

  function toggleMusic() {
    if (!audio.supported) {
      showToast('This browser doesn\u2019t support background music.');
      return;
    }
    buildAudio();
    audio.musicOn = !audio.musicOn;
    musicButton.setAttribute('aria-pressed', String(audio.musicOn));
    musicButton.setAttribute('aria-label', audio.musicOn ? 'Turn off music' : 'Turn on music');

    if (audio.musicOn) {
      unlockAudio();
      showToast('Music on.');
    } else {
      stopMusic();
      showToast('Music off.');
    }
  }

  /* ------------------------------------------------------------------------
     Gate logic
     ------------------------------------------------------------------------ */

  const WRONG_MESSAGES = [
    'That doesn\u2019t seem right. Try again.',
    'Incorrect password. Take a look at the hint below.',
    'Still not quite right. You\u2019re close \u2014 try once more.'
  ];
  let wrongCount = 0;
  let isUnlocking = false;

  function showError(message) {
    errorText.textContent = message;
    errorText.classList.add('is-visible');
    const field = passwordInput.closest('.password-field');
    if (field) field.classList.add('has-error');
  }

  function clearError() {
    errorText.textContent = '';
    errorText.classList.remove('is-visible');
    const field = passwordInput.closest('.password-field');
    if (field) field.classList.remove('has-error');
  }

  function shakeCard() {
    gateCard.classList.remove('is-shaking');
    void gateCard.offsetWidth;
    gateCard.classList.add('is-shaking');
    window.setTimeout(() => gateCard.classList.remove('is-shaking'), 560);
  }

  function pulseHint() {
    hintRow.classList.remove('is-pulsing');
    void hintRow.offsetWidth;
    hintRow.classList.add('is-pulsing');
    window.setTimeout(() => hintRow.classList.remove('is-pulsing'), 650);
  }

  function normalisePassword(value) {
    return value.trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (isUnlocking) return;

    const value = normalisePassword(passwordInput.value);

    if (!value) {
      showError('Please enter the password first.');
      shakeCard();
      passwordInput.focus({ preventScroll: true });
      return;
    }

    if (value !== CONFIG.password) {
      showError(WRONG_MESSAGES[wrongCount % WRONG_MESSAGES.length]);
      wrongCount++;
      shakeCard();
      pulseHint();
      passwordInput.focus({ preventScroll: true });
      passwordInput.select();
      return;
    }

    unlock();
  }

  function unlock() {
    isUnlocking = true;
    clearError();
    openButton.classList.add('is-loading');
    openButton.setAttribute('aria-busy', 'true');
    passwordInput.setAttribute('readonly', 'readonly');

    // Must be triggered from the user gesture for audio to start
    unlockAudio();
    if (audio.ctx && audio.ctx.state === 'suspended') {
      audio.ctx.resume().catch(() => {});
    }

    transition.classList.add('is-active');

    window.setTimeout(() => {
      gate.hidden = true;
      celebration.hidden = false;
      window.scrollTo(0, 0);
      startCelebration();
      window.setTimeout(() => transition.classList.remove('is-active'), 520);
      isUnlocking = false;
      openButton.classList.remove('is-loading');
      openButton.removeAttribute('aria-busy');
      passwordInput.removeAttribute('readonly');
    }, 880);
  }

  function togglePasswordVisibility() {
    const showing = eyeButton.getAttribute('aria-pressed') === 'true';
    const next = !showing;
    eyeButton.setAttribute('aria-pressed', String(next));
    eyeButton.setAttribute('aria-label', next ? 'Hide password' : 'Show password');
    passwordInput.type = next ? 'text' : 'password';
    passwordInput.focus({ preventScroll: true });
    const length = passwordInput.value.length;
    try {
      passwordInput.setSelectionRange(length, length);
    } catch (err) { /* ignore */ }
  }

  /* ------------------------------------------------------------------------
     Celebration flow
     ------------------------------------------------------------------------ */

  let celebrationStarted = false;

  function formatDate(date) {
    try {
      return new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(date);
    } catch (err) {
      return date.toLocaleDateString();
    }
  }

  function restartCakeIntro() {
    if (!cakeSvg) return;
    cakeSvg.style.animation = 'none';
    void cakeSvg.offsetWidth;
    cakeSvg.style.animation = '';
  }

  function startCelebration() {
    celebration.classList.remove('is-blown', 'is-revealed');
    restartCakeIntro();
    if (audio.supported) {
      musicButton.hidden = false;
      musicButton.setAttribute('aria-pressed', String(audio.musicOn));
      musicButton.setAttribute('aria-label', audio.musicOn ? 'Turn off music' : 'Turn on music');
    }
    if (!celebrationStarted) {
      celebrationStarted = true;
      window.setTimeout(() => {
        if (!celebration.classList.contains('is-blown')) {
          blowButton.focus({ preventScroll: true });
        }
      }, 1350);
    }
  }

  function blowCandles() {
    if (celebration.hidden || celebration.classList.contains('is-blown')) return;
    celebration.classList.add('is-blown');
    playBlowSound();

    window.setTimeout(() => {
      celebration.classList.add('is-revealed');
      playChime();

      if (!reducedMotion) {
        const rect = cakeScene.getBoundingClientRect();
        launchBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.38, 18);
        launchConfetti(84);
      }
    }, 680);
  }

  function replayCandles() {
    if (celebration.hidden || !celebration.classList.contains('is-blown')) return;
    celebration.classList.remove('is-blown', 'is-revealed');
    restartCakeIntro();
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    window.setTimeout(() => blowButton.focus({ preventScroll: true }), 420);
    showToast('Candles are lit again. Make another wish.');
  }

  let hugCount = 0;
  const HUG_MESSAGES = [
    'Hug sent. May your year be warm and bright.',
    'Another hug \u2014 just because.',
    'Consider yourself hugged.',
    'Hug delivered. Don\u2019t forget to smile today.'
  ];

  function sendHug() {
    hugCount++;
    const rect = hugButton.getBoundingClientRect();
    if (!reducedMotion) {
      launchHearts(16);
      launchBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 12, ['jewel-heart', 'jewel-sparkle', 'jewel-star', 'jewel-diamond']);
    }
    playHugSound();
    showToast(HUG_MESSAGES[(hugCount - 1) % HUG_MESSAGES.length]);
    hugButton.classList.remove('is-sent');
    void hugButton.offsetWidth;
    hugButton.classList.add('is-sent');
  }

  /* ------------------------------------------------------------------------
     FX: confetti, jewel bursts, floating hearts
     ------------------------------------------------------------------------ */

  const FX_COLORS = ['#ff5cb0', '#ffd23f', '#6ec8ff', '#b56cff', '#9be02f', '#ff9d5c', '#ffffff', '#ff2e93', '#19c8c8', '#ffb3d9'];
  const FX_GEMS = ['jewel-heart', 'jewel-star', 'jewel-flower', 'jewel-diamond', 'jewel-square', 'jewel-teardrop', 'jewel-round'];
  const FX_RESET_COLORS = ['#ff2e93', '#ffd23f', '#6ec8ff', '#9b30e8', '#1fbf5a', '#fff3f8', '#ff9d00', '#19c8c8', '#f4f0ff'];

  function svgUseMarkup(symbol) {
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#' + symbol + '"></use></svg>';
  }

  function launchConfetti(count) {
    if (!fxLayer) return;
    const total = window.innerWidth < 600 ? Math.round(count * 0.62) : count;
    const frag = document.createDocumentFragment();

    for (let i = 0; i < total; i++) {
      const el = document.createElement('span');
      el.className = 'confetti';
      const delay = rand(0, 1.3);
      const dur = rand(3.2, 5.4);
      const color = pick(FX_COLORS);

      el.style.setProperty('--x', rand(-2, 100).toFixed(2) + 'vw');
      el.style.setProperty('--delay', delay.toFixed(2) + 's');
      el.style.setProperty('--dur', dur.toFixed(2) + 's');
      el.style.setProperty('--drift', rand(-150, 150).toFixed(0) + 'px');
      el.style.setProperty('--rot', ((Math.random() < 0.5 ? -1 : 1) * rand(420, 1260)).toFixed(0) + 'deg');
      el.style.setProperty('--color', color);

      if (Math.random() < 0.2) {
        el.classList.add('is-gem');
        el.style.setProperty('--w', rand(16, 34).toFixed(0) + 'px');
        el.innerHTML = svgUseMarkup(pick(FX_GEMS));
      } else {
        const w = rand(6, 12);
        const ribbon = Math.random() < 0.45;
        el.style.setProperty('--w', w.toFixed(1) + 'px');
        el.style.setProperty('--h', (ribbon ? rand(16, 26) : w * rand(0.85, 1.25)).toFixed(1) + 'px');
        el.style.setProperty('--radius', Math.random() < 0.4 && !ribbon ? '50%' : '2px');
      }

      frag.appendChild(el);
      window.setTimeout(() => el.remove(), (delay + dur + 0.4) * 1000);
    }

    fxLayer.appendChild(frag);
  }

  function launchBurst(cx, cy, count, glyphs) {
    if (!fxLayer) return;
    const shapes = glyphs || ['jewel-sparkle', 'jewel-star', 'jewel-diamond', 'jewel-heart'];
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'burst';
      const angle = (i / count) * Math.PI * 2 + rand(-0.3, 0.3);
      const distance = rand(70, 230);
      const delay = rand(0, 0.12);

      el.style.setProperty('--x', cx.toFixed(0) + 'px');
      el.style.setProperty('--y', cy.toFixed(0) + 'px');
      el.style.setProperty('--dx', (Math.cos(angle) * distance).toFixed(0) + 'px');
      el.style.setProperty('--dy', (Math.sin(angle) * distance - 30).toFixed(0) + 'px');
      el.style.setProperty('--size', rand(9, 22).toFixed(0) + 'px');
      el.style.setProperty('--color', pick(FX_RESET_COLORS));
      el.style.setProperty('--rot', rand(-200, 200).toFixed(0) + 'deg');
      el.style.setProperty('--scale', rand(0.7, 1.3).toFixed(2));
      el.style.setProperty('--dur', rand(0.75, 1.15).toFixed(2) + 's');
      el.style.setProperty('--delay', delay.toFixed(2) + 's');
      el.innerHTML = svgUseMarkup(pick(shapes));

      frag.appendChild(el);
      window.setTimeout(() => el.remove(), 1500);
    }

    fxLayer.appendChild(frag);
  }

  function launchHearts(count) {
    if (!fxLayer) return;
    const total = window.innerWidth < 600 ? Math.round(count * 0.72) : count;
    const colors = ['#ff2e93', '#ff77b7', '#ffb3d9', '#fff3f8', '#e6197f', '#ffcc17'];
    const frag = document.createDocumentFragment();

    for (let i = 0; i < total; i++) {
      const el = document.createElement('span');
      el.className = 'fly-heart';
      el.textContent = Math.random() < 0.82 ? '♥' : '✦';
      const delay = rand(0, 0.5);
      const dur = rand(3.8, 5.8);

      el.style.setProperty('--x', rand(4, 96).toFixed(1) + 'vw');
      el.style.setProperty('--y', rand(-8, 4).toFixed(1) + 'vh');
      el.style.setProperty('--size', rand(16, 34).toFixed(0) + 'px');
      el.style.setProperty('--color', pick(colors));
      el.style.setProperty('--dx', rand(-140, 140).toFixed(0) + 'px');
      el.style.setProperty('--rr', rand(-32, 32).toFixed(0) + 'deg');
      el.style.setProperty('--scale', rand(0.9, 1.5).toFixed(2));
      el.style.setProperty('--dur', dur.toFixed(2) + 's');
      el.style.setProperty('--delay', delay.toFixed(2) + 's');

      frag.appendChild(el);
      window.setTimeout(() => el.remove(), (delay + dur + 0.4) * 1000);
    }

    fxLayer.appendChild(frag);
  }

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */

  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3400);
  }

  /* ------------------------------------------------------------------------
     Wiring
     ------------------------------------------------------------------------ */

  function init() {
    buildJewelField();
    buildSparkleField();

    if (todayDate) todayDate.textContent = formatDate(new Date()) + ' • For you';

    const nameText = $('#nameText');
    if (nameText) nameText.textContent = CONFIG.name;

    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    gateForm.addEventListener('submit', handleSubmit);

    passwordInput.addEventListener('input', () => {
      if (errorText.classList.contains('is-visible')) clearError();
    });

    eyeButton.addEventListener('click', togglePasswordVisibility);

    blowButton.addEventListener('click', blowCandles);
    replayButton.addEventListener('click', replayCandles);
    hugButton.addEventListener('click', sendHug);
    musicButton.addEventListener('click', toggleMusic);

    document.addEventListener('visibilitychange', () => {
      if (!audio.ctx) return;
      if (document.hidden) {
        if (audio.ctx.state === 'running') audio.ctx.suspend().catch(() => {});
      } else if (audio.musicOn && audio.unlocked) {
        audio.ctx.resume().catch(() => {});
      }
    });

    // First user interaction primes audio in browsers that need it
    const prime = () => {
      if (audio.unlocked) return;
      buildAudio();
      if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume().catch(() => {});
    };
    window.addEventListener('pointerdown', prime, { once: true, passive: true });
    window.addEventListener('keydown', prime, { once: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
