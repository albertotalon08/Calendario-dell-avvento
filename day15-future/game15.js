(() => {
  'use strict';

  // =====================================================================
  //  EDIT HERE
  //  id   = photo file name (without extension) in  day15-future/photos/
  //  note = your dedication for that place (empty = a sweet default line)
  //  photo = optional: force a specific file/URL instead of photos/<id>.<ext>
  // =====================================================================
  const TITLE = 'Map of our future';
  const SUBTITLE = 'Where next';
  const DEFAULT_NOTE = 'You and me, here. One day soon ♥';
  const PHOTO_EXT = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG', 'WEBP'];
  const PLACES = [
    { id: 'new-york',     n: 'New York',       e: '🗽',  lo: -74,    la: 40.7,  note: 'A dream everyone has: a place where we can gaze at fentanyl addicts and share lots of aesthetic little kisses.', photo: '' },
    { id: 'londra',       n: 'London',         e: '💂',  lo: -0.1,   la: 51.5,  note: 'A city I visited when I was just a little kid—but with you, it’ll have a whole different vibe; it would be absolutely out of this world.', photo: '' },
    { id: 'parigi',       n: 'Paris',          e: '🗼',  lo: 2.3,    la: 48.9,  note: 'The city of love, where we’ll be able to admire the Mona Lisa—even though it was stolen—along with many Enlightenment-era paintings and a whole lot of shitty French people.', photo: '' },
    { id: 'roma',         n: 'Rome',           e: '🏛️', lo: 12.5,   la: 41.9,  note: 'Rome is a must; you simply have to see the capital of the world at least once in your life—truly, no other city will ever be like Rome; it is an infinite city.', photo: '' },
    { id: 'firenze',      n: 'Florence',       e: '⛪',  lo: 11.25,  la: 43.8,  note: 'Florence is as small as it is graceful; within its compact center lie some of Italy’s greatest works of art—a true artistic hub where all the most famous Italian artists were born. It is beauty, quintessentially Italian.', photo: '' },
    { id: 'cracovia',     n: 'Krakow',         e: '🥟',  lo: 19.9,   la: 50.06, note: 'Krakow is a city you’ve told me about so many times; even though you know it very well, it would surely be a different experience if we were there together—I hope I’ll have the chance to visit it with you.', photo: '' },
    { id: 'tokyo',        n: 'Tokyo',          e: '⛩️', lo: 139.7,  la: 35.7,  note: 'Within the world of the *hikikomori*, one might find many people suffering from depression, but also a culture that is diametrically opposed to our own. You could end up confronting a passerby, listing all the terrible things that were done during the Second World War.', photo: '' },
    { id: 'rio',          n: 'Rio de Janeiro', e: '🏖️', lo: -43.2,  la: -22.9, note: 'Brazil has a vibe all its own—that massive, humongous Christ statue is definitely fire—plus there are beaches and nature. I’m super hyped about going somewhere so exotic, though I do hope we don’t end up getting gunned down by a gang.', photo: '' },
    { id: 'cina',         n: 'China',          e: '🐼',  lo: 116.4,  la: 39.9,  note: 'The future of the world—those shitty Chinese will invade us, and we’ll invade them. I know, it’s a brilliant idea, so yeah, we’ll go check out the flying cars and those yellow runts.', photo: '' },
    { id: 'dubai',        n: 'Dubai',          e: '🏙️', lo: 55.3,   la: 25.2,  note: 'Ever since I was little, I’ve wanted to go to Dubai—it might be overrated now, but I’d really love to take a private helicopter ride with a billionaire sheikh, and you, of course.', photo: '' },
    { id: 'vienna',       n: 'Vienna',         e: '🎻',  lo: 16.4,   la: 48.2,  note: 'Vienna inspires me a great deal; I think it’s a truly beautiful city, and we should visit it together one day.', photo: '' },
    { id: 'los-angeles',  n: 'Los Angeles',    e: '🌴',  lo: -118.2, la: 34,    note: 'Los Angeles is absolutely awesome—it has such unique vibes—and it would be out of this world to go there together; just imagine swimming with sharks!', photo: '' },
    { id: 'sudafrica',    n: 'South Africa',   e: '🦁',  lo: 18.4,   la: -33.9, note: 'Can you imagine going out into the middle of the savanna and seeing giraffes? Giraffes are so cool—they’re just unreal, they’re incredibly tall! I want them at the CLS Training Villaputzu basketball club.', photo: '' },
    { id: 'tailandia',    n: 'Thailand',       e: '🐘',  lo: 100.5,  la: 13.75, note: 'Did you know that in Thailand they’re really good at basketball—well, not exactly, but they’re decent—and also, I want to eat fried grasshoppers.', photo: '' },
    { id: 'islanda',      n: 'Iceland',        e: '🌋',  lo: -21.9,  la: 64.1,  note: 'An absolute dream—otherworldly, mind-blowing, incredibly cool nature: waterfalls, geysers, volcanoes, and the northern lights. It’s just fucking awesome.', photo: '' },
    { id: 'amsterdam',    n: 'Amsterdam',      e: '🌷',  lo: 4.9,    la: 52.4,  note: 'How about trying some magic mushrooms there? I think they’re awesome—not sure if you feel the same way, but either way, there’s plenty else to do in Amsterdam.', photo: '' }
  ];
  // =====================================================================

  const THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  const STORE = 'd15-opened';
  const N = PLACES.length;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  let threeP = null;
  const loadThree = () => {
    if (window.THREE) return Promise.resolve();
    if (!threeP) {
      threeP = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = THREE_URL;
        s.onload = resolve;
        s.onerror = () => { threeP = null; reject(new Error('three.js')); };
        document.head.appendChild(s);
      });
    }
    return threeP;
  };

  function mount(container, opts) {
    opts = opts || {};
    const dir = opts.dir || 'day15-future/';
    const TEX = dir + 'earth.jpg';
    const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    let ov = null;
    let ovOff = [];
    let disposers = [];
    let raf = 0;
    let gone = false;
    let prevOverflow = '';

    let seen = new Set();
    try { seen = new Set(JSON.parse(localStorage.getItem(STORE) || '[]')); } catch (e) { /* ignore */ }
    const saveSeen = () => {
      try { localStorage.setItem(STORE, JSON.stringify(Array.from(seen))); } catch (e) { /* ignore */ }
    };

    container.innerHTML = `
      <div class="d15-launch">
        <div class="d15-orb" aria-hidden="true">🌍</div>
        <h3>${TITLE}</h3>
        <p>${SUBTITLE}</p>
        <button type="button" class="d15-play">▶ Play</button>
        <small>${N} little dreams are waiting for you</small>
      </div>`;
    container.querySelector('.d15-play').addEventListener('click', openGame);

    function openGame() {
      if (ov || gone) return;
      const mine = document.createElement('div');
      ov = mine;
      mine.className = 'd15-ov';
      mine.setAttribute('role', 'dialog');
      mine.setAttribute('aria-label', TITLE);
      mine.innerHTML = `
        <div class="d15-boot">Loading our world…</div>
        <button type="button" class="d15-back" aria-label="Back to the calendar">←</button>`;
      document.body.appendChild(mine);
      prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      mine.querySelector('.d15-back').addEventListener('click', closeGame);

      loadThree().then(() => {
        if (ov === mine && !gone) build();
      }).catch(() => {
        const b = mine.querySelector('.d15-boot');
        if (ov === mine && b) b.textContent = 'The globe could not load. Check the connection and try again.';
      });
    }

    function closeGame() {
      if (!ov) return;
      cancelAnimationFrame(raf);
      ovOff.forEach(f => f());
      disposers.forEach(f => { try { f(); } catch (e) { /* ignore */ } });
      ovOff = [];
      disposers = [];
      ov.remove();
      ov = null;
      document.body.style.overflow = prevOverflow;
    }

    function build() {
      const root = ov;
      root.innerHTML = `
        <div class="d15-stage">
          <canvas class="d15-gl"></canvas>
          <div class="d15-gm"></div>
          <div class="d15-flat"><div class="d15-world"><img class="d15-wi" alt="Satellite map of the world" draggable="false"></div></div>
        </div>
        <canvas class="d15-fx"></canvas>
        <header class="d15-hd">
          <h2>${TITLE} ♥</h2>
          <div class="d15-sub">${SUBTITLE}</div>
          <div class="d15-cnt"></div>
        </header>
        <button type="button" class="d15-back" aria-label="Back to the calendar">←</button>
        <div class="d15-hint">Drag to explore, pinch or scroll to zoom, tap a dream</div>
        <nav class="d15-dock">
          <div class="d15-seg"><button type="button" class="d15-bg on">🌍 Globe</button><button type="button" class="d15-bm">🗺️ Map</button></div>
          <div class="d15-zc"><button type="button" class="d15-zi" aria-label="Zoom in">＋</button><button type="button" class="d15-zo" aria-label="Zoom out">－</button><button type="button" class="d15-zr" aria-label="Reset view">⟲</button></div>
        </nav>
        <div class="d15-card" role="region" aria-live="polite">
          <button type="button" class="d15-cx" aria-label="Close">×</button>
          <div class="d15-cno"></div><h3 class="d15-ct"></h3><div class="d15-cp"></div><p class="d15-cn"></p>
        </div>`;

      const q = s => root.querySelector(s);
      const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); ovOff.push(() => t.removeEventListener(ev, fn, o)); };

      const stage = q('.d15-stage');
      const cv = q('.d15-gl');
      const gm = q('.d15-gm');
      const flat = q('.d15-flat');
      const world = q('.d15-world');
      const wi = q('.d15-wi');
      const fc = q('.d15-fx');
      const f2 = fc.getContext('2d');
      const card = q('.d15-card');
      const hint = q('.d15-hint');

      let mode = 'globe';
      let W = 1, H = 1, ww = 1, wh = 1;
      let moved = 0, auto = true, cardOpen = false, cur = -1;
      let zf = 1, dFit = 3.5, camZ = 3.5, k = 1, tx = 0, ty = 0;

      on(q('.d15-back'), 'click', closeGame);

      // ---------- markers ----------
      const makeMarker = (p, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'd15-mk' + (seen.has(p.id) ? ' seen' : '');
        b.setAttribute('aria-label', p.n);
        b.innerHTML = '<span class="d15-em">' + p.e + '</span><span class="d15-lb">' + p.n + '</span>';
        b.addEventListener('click', () => { if (moved < 6) show(i); });
        return b;
      };
      PLACES.forEach((p, i) => {
        p.g = makeMarker(p, i);
        gm.appendChild(p.g);
        p.f = makeMarker(p, i);
        p.f.classList.add('d15-fm');
        p.f.style.left = (p.lo + 180) / 3.6 + '%';
        p.f.style.top = (90 - p.la) / 1.8 + '%';
        world.appendChild(p.f);
        const ph = (90 - p.la) * Math.PI / 180;
        const th = (p.lo + 180) * Math.PI / 180;
        p.v = new THREE.Vector3(-Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
      });

      const updateCount = () => {
        q('.d15-cnt').textContent = seen.size >= N
          ? '♥ All ' + N + ' dreams found. Now we only have to go.'
          : '♥ ' + seen.size + ' of ' + N + ' opened';
      };
      updateCount();

      // ---------- 3D globe ----------
      const rd = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
      const sc = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
      const tilt = new THREE.Group();
      const geo = new THREE.SphereGeometry(1, 96, 64);
      const globe = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x1a1736 }));
      tilt.add(globe);
      sc.add(tilt);
      tilt.rotation.x = 0.5;
      globe.rotation.y = (-90 - 12) * Math.PI / 180;

      const atmGeo = new THREE.SphereGeometry(1.12, 64, 48);
      const atmMat = new THREE.ShaderMaterial({
        transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false,
        vertexShader: 'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec3 n;void main(){float i=clamp(pow(max(.0,.62-dot(n,vec3(0.,0.,1.))),3.),0.,1.);gl_FragColor=vec4(1.,.78,.72,1.)*i*.9;}'
      });
      sc.add(new THREE.Mesh(atmGeo, atmMat));

      let texture = null;
      new THREE.TextureLoader().load(TEX, t => {
        if (ov !== root) { t.dispose(); return; }
        t.anisotropy = Math.min(8, rd.capabilities.getMaxAnisotropy());
        globe.material.dispose();
        globe.material = new THREE.MeshBasicMaterial({ map: t });
        texture = t;
      }, undefined, () => {
        hint.textContent = 'Earth image not found: put earth.jpg inside ' + dir;
      });
      wi.onerror = () => { wi.style.visibility = 'hidden'; };
      wi.src = TEX;

      disposers.push(() => {
        if (texture) texture.dispose();
        globe.material.dispose();
        geo.dispose();
        atmGeo.dispose();
        atmMat.dispose();
        rd.dispose();
        if (rd.forceContextLoss) rd.forceContextLoss();
      });

      // ---------- background: stars, snow, hearts ----------
      const flakes = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2.2, v: 0.05 + Math.random() * 0.25, h: Math.random() < 0.15, p: Math.random() * 6 }));
      const stars = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), p: Math.random() * 6 }));
      function drawFx(t) {
        f2.clearRect(0, 0, W, H);
        if (reduce) return;
        f2.fillStyle = '#f6d98e';
        stars.forEach(s => {
          f2.globalAlpha = 0.15 + 0.5 * Math.abs(Math.sin(t / 1100 + s.p));
          f2.fillRect(s.x * W, s.y * H, 1.6, 1.6);
        });
        flakes.forEach(s => {
          s.y += s.v / 300;
          s.x += Math.sin(t / 2000 + s.p) / 2500;
          if (s.y > 1.02) { s.y = -0.02; s.x = Math.random(); }
          f2.globalAlpha = 0.4 + 0.4 * Math.abs(Math.sin(t / 900 + s.p));
          if (s.h) {
            f2.fillStyle = '#f2b0bd';
            f2.font = (8 + s.r * 4) + 'px serif';
            f2.fillText('♥', s.x * W, s.y * H);
          } else {
            f2.fillStyle = '#fff9f2';
            f2.beginPath();
            f2.arc(s.x * W, s.y * H, s.r, 0, 7);
            f2.fill();
          }
        });
        f2.globalAlpha = 1;
      }

      // ---------- layout ----------
      function applyFlat() {
        const w = ww * k, h = wh * k;
        tx = w <= W ? (W - w) / 2 : clamp(tx, W - w, 0);
        ty = h <= H ? (H - h) / 2 : clamp(ty, H - h, 0);
        world.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + k + ')';
        world.style.setProperty('--d15-inv', String((ww < 700 ? 0.75 : 1) / k));
        root.classList.toggle('zl', mode === 'flat' ? k > 2.2 : zf > 1.6);
      }
      function fit() {
        W = root.clientWidth || window.innerWidth;
        H = root.clientHeight || window.innerHeight;
        const d = Math.min(window.devicePixelRatio || 1, 2);
        rd.setPixelRatio(d);
        rd.setSize(W, H, false);
        cam.aspect = W / H;
        dFit = 1 / (0.74 * Math.tan(20 * Math.PI / 180) * Math.min(1, W / H));
        cam.updateProjectionMatrix();
        zf = clamp(zf, 1, dFit / 1.35);
        camZ = dFit / zf;
        fc.width = W * d;
        fc.height = H * d;
        f2.setTransform(d, 0, 0, d, 0, 0);
        ww = Math.min(W * 0.97, H * 1.7);
        wh = ww / 2;
        world.style.width = ww + 'px';
        world.style.height = wh + 'px';
        applyFlat();
      }
      on(window, 'resize', fit);
      fit();

      // ---------- render loop ----------
      const v3 = new THREE.Vector3();
      function loop(t) {
        raf = requestAnimationFrame(loop);
        drawFx(t);
        if (mode !== 'globe') return;
        if (auto && !cardOpen && !reduce) globe.rotation.y += 0.0014;
        cam.position.z = camZ;
        rd.render(sc, cam);
        PLACES.forEach(p => {
          v3.copy(p.v);
          globe.localToWorld(v3);
          const fz = v3.z - 1 / camZ;
          if (fz < 0.03) { p.g.style.display = 'none'; return; }
          v3.project(cam);
          p.g.style.display = '';
          p.g.style.opacity = String(Math.min(1, fz * 7));
          p.g.style.transform = 'translate(' + ((v3.x * 0.5 + 0.5) * W) + 'px,' + ((-v3.y * 0.5 + 0.5) * H) + 'px) translate(-50%,-50%)';
        });
      }
      raf = requestAnimationFrame(loop);

      // ---------- interaction ----------
      const ptrs = new Map();
      function zoom(f, cx, cy) {
        if (mode === 'globe') {
          zf = clamp(zf * f, 1, dFit / 1.35);
          camZ = dFit / zf;
        } else {
          const k2 = clamp(k * f, 1, 14);
          tx = cx - (cx - tx) * k2 / k;
          ty = cy - (cy - ty) * k2 / k;
          k = k2;
        }
        applyFlat();
      }
      function pan(dx, dy) {
        if (mode === 'globe') {
          globe.rotation.y += dx * 0.005 / zf;
          tilt.rotation.x = clamp(tilt.rotation.x + dy * 0.005 / zf, -1.2, 1.2);
        } else {
          tx += dx;
          ty += dy;
          applyFlat();
        }
      }
      on(stage, 'pointerdown', e => {
        ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
        moved = 0;
        auto = false;
        hint.style.opacity = '0';
      });
      on(window, 'pointermove', e => {
        const o = ptrs.get(e.pointerId);
        if (!o) return;
        if (ptrs.size === 2) {
          const pts = Array.from(ptrs.values());
          const a = pts[0], b = pts[1];
          const d0 = Math.hypot(a.x - b.x, a.y - b.y) || 1;
          o.x = e.clientX;
          o.y = e.clientY;
          moved = 99;
          zoom(Math.hypot(a.x - b.x, a.y - b.y) / d0, (a.x + b.x) / 2, (a.y + b.y) / 2);
        } else {
          const dx = e.clientX - o.x, dy = e.clientY - o.y;
          moved += Math.abs(dx) + Math.abs(dy);
          o.x = e.clientX;
          o.y = e.clientY;
          pan(dx, dy);
        }
      });
      const endPtr = e => { ptrs.delete(e.pointerId); };
      on(window, 'pointerup', endPtr);
      on(window, 'pointercancel', endPtr);
      on(stage, 'wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY); }, { passive: false });
      on(stage, 'click', e => { if (moved < 6 && !e.target.closest('.d15-mk')) closeCard(); });

      function setMode(m) {
        mode = m;
        q('.d15-bg').classList.toggle('on', m === 'globe');
        q('.d15-bm').classList.toggle('on', m === 'flat');
        cv.style.display = gm.style.display = m === 'globe' ? '' : 'none';
        flat.style.display = m === 'flat' ? 'block' : 'none';
        q('.d15-zc').style.display = m === 'flat' ? 'flex' : 'none';
        applyFlat();
      }
      on(q('.d15-bg'), 'click', () => setMode('globe'));
      on(q('.d15-bm'), 'click', () => setMode('flat'));
      on(q('.d15-zi'), 'click', () => zoom(1.6, W / 2, H / 2));
      on(q('.d15-zo'), 'click', () => zoom(1 / 1.6, W / 2, H / 2));
      on(q('.d15-zr'), 'click', () => { k = 1; applyFlat(); });

      // ---------- card with photo + dedication ----------
      function findPhoto(p, cb) {
        if (p.photo) return cb(p.photo);
        if (p._ph !== undefined) return cb(p._ph);
        let i = 0;
        const next = () => {
          if (i >= PHOTO_EXT.length) { p._ph = null; return cb(null); }
          const url = dir + 'photos/' + p.id + '.' + PHOTO_EXT[i++];
          const im = new Image();
          im.onload = () => { p._ph = url; cb(url); };
          im.onerror = next;
          im.src = url;
        };
        next();
      }
      function show(i) {
        const p = PLACES[i];
        cur = i;
        q('.d15-cno').textContent = 'Dream ' + (i + 1) + ' of ' + N;
        q('.d15-ct').textContent = p.n + ' ♥';
        q('.d15-cn').textContent = p.note || DEFAULT_NOTE;
        const box = q('.d15-cp');
        const placeholder = () => { box.innerHTML = '<div class="d15-ph">📷 Our photo will be here</div>'; };
        placeholder();
        findPhoto(p, url => {
          if (ov !== root || cur !== i || !url) return;
          const im = new Image();
          im.alt = p.n;
          im.onload = () => { if (ov === root && cur === i) { box.innerHTML = ''; box.appendChild(im); } };
          im.src = url;
        });
        if (!seen.has(p.id)) {
          seen.add(p.id);
          saveSeen();
          p.g.classList.add('seen');
          p.f.classList.add('seen');
          updateCount();
        }
        card.classList.add('on');
        cardOpen = true;
      }
      function closeCard() {
        card.classList.remove('on');
        cardOpen = false;
        cur = -1;
      }
      on(q('.d15-cx'), 'click', closeCard);
      on(window, 'keydown', e => {
        if (e.key !== 'Escape') return;
        if (cardOpen) closeCard();
        else closeGame();
      });
    }

    return {
      destroy() {
        gone = true;
        closeGame();
        container.innerHTML = '';
      }
    };
  }

  window.Day15Game = { mount };
})();
