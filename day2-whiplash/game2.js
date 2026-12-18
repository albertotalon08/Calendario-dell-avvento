/* Minigioco "Not quite my tempo" – autonomo. Espone window.WhiplashGame.open()/close() */
(() => {
  'use strict';
  const DIR = 'day2-whiplash/';
  const FILES = { tempo: DIR + 'not-quite-my-tempo.mp3', rush: DIR + 'rushing-or-dragging.mp3', wrong: DIR + 'wrong.mp3', out: DIR + 'out.mp3' };
  const FACES = ['prof1', 'prof2', 'prof3', 'prof4', 'prof5'];   // Whiplash/prof1.jpg ... prof5.jpg (calmo -> furioso)
  const EXTS = ['jpg', 'png', 'jpeg', 'webp'];
  const EMOJI = ['🧐', '😒', '😠', '😡', '🤬'];                  // se manca l'immagine
  const BPMS = [92, 100, 110, 120];
  const PADS = [
    { id: 'crash', cls: 'cym', label: 'CRASH' }, { id: 'hat', cls: 'cym', label: 'HI-HAT' },
    { id: 'tom1', cls: 'drum', label: 'TOM' }, { id: 'tom2', cls: 'drum', label: 'TOM' },
    { id: 'snare', cls: 'drum', label: 'SNARE' }, { id: 'floor', cls: 'drum', label: 'FLOOR' },
    { id: 'kick', cls: 'kick', label: 'KICK' }
  ];
  const PATS = [
    ['kick', 'snare', 'kick', 'snare', 'hat', 'hat', 'snare', 'crash'],
    ['kick', 'hat', 'snare', 'hat', 'kick', 'tom1', 'tom2', 'crash'],
    ['snare', 'snare', 'tom1', 'tom2', 'floor', 'kick', 'snare', 'crash'],
    ['kick', 'snare', 'hat', 'tom1', 'tom2', 'floor', 'snare', 'crash']
  ];
  let root, R = {}, pads = {}, ctx, noiseBuf, voice, cue = null, locked = true, run = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const sleep = async ms => { const id = run; await wait(ms); return id === run; };

  /* ---------- audio sintetizzato ---------- */
  function initAudio() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume();
  }
  const env = (g, t, peak, dur) => { g.gain.setValueAtTime(peak, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); };
  function tone(type, f0, f1, dur, vol) {
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, vol, dur); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
  }
  function noise(ftype, freq, dur, vol) {
    const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = ftype; f.frequency.value = freq;
    env(g, t, vol, dur); s.connect(f).connect(g).connect(ctx.destination); s.start(t); s.stop(t + dur);
  }
  const SOUND = {
    kick: () => tone('sine', 150, 40, .3, 1.1),
    snare: () => { noise('highpass', 1500, .2, .8); tone('triangle', 220, 120, .12, .5); },
    hat: () => noise('highpass', 7500, .06, .5),
    tom1: () => tone('sine', 220, 110, .3, .9),
    tom2: () => tone('sine', 165, 85, .35, .9),
    floor: () => tone('sine', 110, 60, .45, 1),
    crash: () => noise('highpass', 3500, 1.3, .6)
  };
  const click = accent => tone('square', accent ? 1500 : 1000, accent ? 1400 : 900, .04, .06);
  function trombone() {
    [233, 220, 208, 196].forEach((f, i) => setTimeout(() => {
      const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.value = f; l.frequency.value = 6; lg.gain.value = i === 3 ? 6 : 1.5;
      l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(.18, t); g.gain.linearRampToValueAtTime(0, t + (i === 3 ? 1.4 : .45));
      o.connect(g).connect(ctx.destination); o.start(t); l.start(t); o.stop(t + 1.5); l.stop(t + 1.5);
    }, i * 480));
  }

  /* ---------- voce del professore (mp3, altrimenti voce sintetica) ---------- */
  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.pitch = .5; u.rate = .85;
    speechSynthesis.speak(u);
  }
  function say(key, text) {
    let fell = false; const fb = () => { if (!fell) { fell = true; speak(text); } };
    voice.onerror = fb; voice.src = FILES[key];
    const p = voice.play(); if (p) p.catch(fb);
  }

  /* ---------- interfaccia ---------- */
  function build() {
    root = document.createElement('div'); root.id = 'wl-game';
    root.innerHTML = `
      <div class="wl-bar">
        <button class="wl-ib" data-r="x" aria-label="Close game">✕</button>
        <div class="wl-hud"><span data-r="rl">ROUND 1/4</span><div class="wl-dots" data-r="dots"></div></div>
        <button class="wl-ib" data-r="fs" aria-label="Full screen">⛶</button>
      </div>
      <div class="wl-top"><div class="wl-prof" data-r="prof"><img data-r="pimg" alt=""><span data-r="pemo"></span></div><div class="wl-bubble" data-r="bubble"></div></div>
      <div class="wl-kit" data-r="kit"></div>
      <div class="wl-poll" data-r="poll"><button data-a="rushing">RUSHING</button><button data-a="dragging">DRAGGING</button></div>
      <div class="wl-fb" data-r="fb"></div><div class="wl-chair" data-r="chair">🪑</div>
      <div class="wl-count" data-r="count"></div><div class="wl-spot" data-r="spot"></div>
      <div class="wl-ov" data-r="start"><div style="font-size:64px">🥁</div><h1>NOT QUITE<br>MY TEMPO</h1>
        <p>Follow the glowing drums on the beat. Turn off silent mode and turn the volume up.</p>
        <button class="wl-btn" data-r="go" style="flex:none;width:240px">START AUDITION</button></div>
      <div class="wl-ov wl-out" data-r="out"><div class="wl-door l"></div><div class="wl-door r"></div>
        <div class="wl-c"><div style="font-size:70px">🚪</div><h2 data-r="otxt"></h2>
          <button class="wl-btn" data-r="again" style="flex:none;width:230px">TRY AGAIN</button>
          <button class="wl-btn wl-ghost" data-r="back" style="flex:none">BACK TO THE CALENDAR</button></div></div>`;
    document.body.appendChild(root);
    root.querySelectorAll('[data-r]').forEach(e => R[e.dataset.r] = e);
    PADS.forEach(p => {
      const b = document.createElement('button');
      b.className = 'wl-pad ' + p.cls; b.innerHTML = '<span>' + p.label + '</span>';
      b.addEventListener('pointerdown', e => { e.preventDefault(); tap(p.id); });
      R.kit.appendChild(b); pads[p.id] = b;
    });
    for (let i = 0; i < 8; i++) R.dots.appendChild(document.createElement('i'));
    R.x.onclick = close; R.back.onclick = close; R.fs.onclick = toggleFS;
    R.go.onclick = start; R.again.onclick = () => { run++; resetUI(); R.start.style.display = 'none'; playRound(0); };
    R.poll.onclick = answer;
    root.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    if (!(root.requestFullscreen || root.webkitRequestFullscreen)) R.fs.hidden = true;  // iPhone: niente Fullscreen API, l'overlay è già a tutto schermo
    voice = new Audio();
  }
  function toggleFS() {
    const d = document;
    if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else { const rq = root.requestFullscreen || root.webkitRequestFullscreen; try { const p = rq.call(root); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  }
  function setFace(n) {
    n = Math.min(n, 4);
    const img = R.pimg, emo = R.pemo; emo.textContent = EMOJI[n]; let k = 0;
    img.onload = () => { img.style.display = 'block'; emo.style.display = 'none'; };
    img.onerror = () => { if (++k < EXTS.length) img.src = DIR + FACES[n] + '.' + EXTS[k]; else { img.style.display = 'none'; emo.style.display = ''; } };
    img.src = DIR + FACES[n] + '.' + EXTS[0];
    R.prof.classList.remove('zoom'); void R.prof.offsetWidth; R.prof.classList.add('zoom');
  }
  function setBubble(txt, sub) {
    R.bubble.innerHTML = txt + (sub ? '<small>' + sub + '</small>' : '');
    R.bubble.classList.remove('pop'); void R.bubble.offsetWidth; R.bubble.classList.add('pop');
  }
  function flash(t, c) { R.fb.textContent = t; R.fb.style.color = c; R.fb.classList.remove('go'); void R.fb.offsetWidth; R.fb.classList.add('go'); }
  function clearCues() { PADS.forEach(p => pads[p.id].classList.remove('cue')); [...R.dots.children].forEach(d => d.classList.remove('on')); }
  function sweat() {
    for (let i = 0; i < 4; i++) {
      const s = document.createElement('div'); s.className = 'wl-sweat'; s.textContent = '💦';
      s.style.left = (30 + Math.random() * 40) + '%'; s.style.top = (35 + Math.random() * 20) + '%';
      root.appendChild(s); setTimeout(() => s.remove(), 1000);
    }
  }
  function resetUI() {
    R.start.style.display = 'flex'; R.out.style.display = 'none'; R.out.classList.remove('in'); R.spot.classList.remove('on');
    R.prof.classList.remove('leave', 'rage'); R.poll.style.display = 'none'; R.count.textContent = '';
    clearCues(); R.rl.textContent = 'ROUND 1/4'; setFace(0); setBubble('Hit the glowing pads on the beat.', 'Count it out!');
    locked = true; cue = null;
  }

  /* ---------- gioco ---------- */
  function tap(id) {
    if (!ctx) return;
    SOUND[id](); const b = pads[id];
    b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 90);
    if (locked) return;
    if (cue && !cue.done && cue.pad === id) { cue.done = true; b.classList.remove('cue'); flash('✔', '#8fe38f'); }
    else if (cue && !cue.done) { b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 260); }
  }
  async function countIn(ms) {
    for (let n = 1; n <= 4; n++) {
      R.count.textContent = n; R.count.classList.remove('boom'); void R.count.offsetWidth; R.count.classList.add('boom');
      click(true); tone('sine', n === 4 ? 900 : 700, 600, .08, .2);
      if (!(await sleep(ms * .8))) return false;
    }
    R.count.textContent = ''; return true;
  }
  async function playRound(r) {
    locked = true; R.rl.textContent = 'ROUND ' + (r + 1) + '/4'; setFace(r);
    setBubble(r ? 'Again.' : 'Hit the glowing pads on the beat.', 'Count it out!');
    const ms = 60000 / BPMS[r], pat = PATS[r];
    if (!(await countIn(ms))) return;
    locked = false;
    for (let i = 0; i < 8; i++) {
      clearCues(); cue = { pad: pat[i], done: false };
      pads[pat[i]].classList.add('cue'); R.dots.children[i].classList.add('on');
      click(i % 4 === 0); if (i % 4 === 0) tone('sine', 55, 50, .35, .5);
      if (!(await sleep(ms))) return;
    }
    clearCues(); cue = null; locked = true;
    if (!(await sleep(ms * .7))) return;
    fletcher(r);
  }
  async function fletcher(r) {
    setFace(r + 1); R.prof.classList.add('rage'); setTimeout(() => R.prof.classList.remove('rage'), 700);
    root.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], { duration: 200, iterations: 3 });
    setBubble('Not quite my <b>tempo</b>.', ['Tsk.', 'Again.', '(a chair flies by)', 'Again. From the top.'][r]);
    say('tempo', 'Not quite my tempo'); sweat();
    if (r === 2) { R.chair.classList.remove('fly'); void R.chair.offsetWidth; R.chair.classList.add('fly'); }
    if (!(await sleep(2800))) return;
    if (r < 3) playRound(r + 1); else poll();
  }
  async function poll() {
    clearCues(); R.rl.textContent = 'VERDICT'; setFace(3);
    setBubble('Are you <b>rushing</b> or are you <b>dragging</b>?'); say('rush', 'Are you rushing or are you dragging?');
    if (!(await sleep(300))) return;
    R.poll.style.display = 'flex';
  }
  async function answer(e) {
    if (!e.target.dataset.a) return;
    R.poll.style.display = 'none'; setFace(4); R.prof.classList.add('rage');
    setBubble('<b>WRONG.</b>', 'Not quite my tempo.'); say('wrong', 'Wrong. Not quite my tempo.'); sweat();
    if (!(await sleep(2600))) return;
    R.prof.classList.remove('rage'); out();
  }
  async function out() {
    R.spot.classList.add('on'); R.prof.classList.add('leave');
    if (!(await sleep(2600))) return;
    R.otxt.innerHTML = '';
    'YOU ARE OUT FROM THE ORCHESTRA'.split(' ').forEach((w, wi) => {
      w.split('').forEach((ch, ci) => { const s = document.createElement('span'); s.textContent = ch; s.style.animationDelay = (1.2 + wi * .25 + ci * .04) + 's'; R.otxt.appendChild(s); });
      R.otxt.appendChild(document.createTextNode(' '));
    });
    R.out.style.display = 'flex'; void R.out.offsetWidth; R.out.classList.add('in');
    if (!(await sleep(1300))) return;
    trombone(); say('out', 'You are out of the orchestra.');
  }
  function start() {
    initAudio();
    voice.src = FILES.tempo; const p = voice.play(); if (p) p.then(() => voice.pause()).catch(() => {});   // sblocca l'audio su iOS
    if ('speechSynthesis' in window) speechSynthesis.speak(new SpeechSynthesisUtterance(''));
    R.start.style.display = 'none'; playRound(0);
  }
  function open() { if (!root) build(); run++; resetUI(); root.style.display = 'flex'; }
  function close() {
    run++;
    if (voice) voice.pause();
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    const d = document;
    if (d.fullscreenElement || d.webkitFullscreenElement) { try { (d.exitFullscreen || d.webkitExitFullscreen).call(d); } catch (e) {} }
    if (root) root.style.display = 'none';
  }
  window.WhiplashGame = { open, close };
})();
