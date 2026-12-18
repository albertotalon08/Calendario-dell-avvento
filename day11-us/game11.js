(() => {
  'use strict';

  /* ============================================================
     THE 10 PROMPTS — verbatim
     ============================================================ */
  const PROMPTS = [
    "What is something you\u2019ve noticed about how I think or react that I might not even realize I do\u2014and how does it make you feel when you see it?",
    "When things get quiet between us\u2014not awkward, just still\u2014what is usually going through your mind, and what do you wish I knew in those moments?",
    "What is a belief, habit, or expectation you brought into this relationship that you\u2019ve quietly had to unlearn or reshape over time?",
    "When do you feel the most emotionally safe with me, and is there any moment where you still hold back a little without quite knowing why?",
    "Looking at the versions of ourselves we were when we first met versus who we are becoming now, what change in me surprises you the most?",
    "What kind of difficulty or stress do you tend to hide behind humor, calm, or independence\u2014and how can I tell when you actually need me to lean in closer?",
    "What is a memory we share that felt ordinary or small at the time, but has stayed with you far longer than you expected?",
    "Where do you feel the biggest tension in your life right now\u2014between ambition and rest, belonging and freedom, or holding on and letting go\u2014and how does that touch us?",
    "What is something important you\u2019re still figuring out about yourself that you don\u2019t expect me to \u2018fix,\u2019 only to understand?",
    "As this year closes and a new stretch of time begins, what is one quiet hope you have for us that you haven\u2019t put into words yet?"
  ];

  const REFLECTIONS = [
    "Take your time \u2014 there\u2019s nowhere else to be.",
    "Let the answer come slowly, if it wants to.",
    "Pause. Breathe. Then speak.",
    "You don\u2019t have to be right \u2014 only honest.",
    "Notice what feels tender, and stay there a moment.",
    "The question is the gift. The answer can wait.",
    "Speak from the place that doesn\u2019t usually get a turn.",
    "There\u2019s no score here. Only the two of you.",
    "Let this one open a door you didn\u2019t know was closed.",
    "You are allowed to be unfinished with me."
  ];

  const INTRO = {
    kicker: "Day Eleven \u00b7 A Quiet Conversation",
    title: "Ten doorways, one evening",
    body: [
      "A gentle game for the two of us. Ten prompts \u2014 not tests, not riddles, just quiet invitations into conversations we might not otherwise have had.",
      "There\u2019s no timer, no score, no right answer. Some will land lightly; others deeper. That\u2019s the point.",
      "Pour something warm, dim the lights, and make room for us."
    ]
  };

  const CLOSING = {
    kicker: "The evening closes gently",
    title: "Take this with you",
    body: [
      "You don\u2019t have to have answered every question \u2014 or answered them perfectly. What matters is that we made the space.",
      "If something opened tonight, keep it open. We can always come back here."
    ],
    footer: "Us. Quietly, and on purpose."
  };

  /* ============================================================
     HELPERS
     ============================================================ */
  const NATURAL_ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    // avoid identity shuffle so the toggle feels meaningful
    let identical = true;
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== NATURAL_ORDER[i]) { identical = false; break; }
    }
    if (identical) {
      // rotate by 1
      const first = a.shift();
      a.push(first);
    }
    return a;
  }

  function el(tag, className, html) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function createSnow(layer, count) {
    const isSmall = window.matchMedia &&
      window.matchMedia("(max-width: 480px)").matches;
    const total = isSmall ? Math.min(count, 18) : count;
    for (let i = 0; i < total; i++) {
      const f = document.createElement("span");
      f.className = "d11-flake" + (i % 4 === 0 ? " is-star" : "");
      const size = 3 + Math.random() * 4;
      f.style.left = (Math.random() * 100) + "%";
      f.style.width = size + "px";
      f.style.height = size + "px";
      f.style.setProperty("--op", (0.25 + Math.random() * 0.4).toFixed(2));
      f.style.setProperty("--drift", ((Math.random() - 0.5) * 60).toFixed(0) + "px");
      f.style.animationDuration = (11 + Math.random() * 12).toFixed(2) + "s";
      f.style.animationDelay = (-(Math.random() * 18)).toFixed(2) + "s";
      layer.appendChild(f);
    }
  }

  /* ============================================================
     GAME FACTORY
     ============================================================ */
  function createGame() {
    let root = null;
    let stage = null;
    let snowLayer = null;
    let onClick = null;
    let onKeyDown = null;

    let order = NATURAL_ORDER.slice();
    let shuffled = false;
    let index = 0;
    let view = "intro"; // "intro" | "prompt" | "closing"
    let visited = new Set();

    function render() {
      if (!stage) return;

      if (view === "intro") {
        renderIntro();
      } else if (view === "prompt") {
        renderPrompt();
      } else if (view === "closing") {
        renderClosing();
      }
    }

    function renderIntro() {
      stage.innerHTML = "";

      const wrap = el("div", "d11-view d11-intro");

      const kicker = el("div", "d11-kicker", INTRO.kicker);
      wrap.appendChild(kicker);

      const h = el("h2", "d11-title", INTRO.title);
      wrap.appendChild(h);

      INTRO.body.forEach((p, i) => {
        const para = el("p", "d11-lead");
        para.textContent = p;
        // small delay feel on subsequent paragraphs
        if (i > 0) para.style.animationDelay = (0.06 * i) + "s";
        wrap.appendChild(para);
      });

      const divider = el("div", "d11-divider", "\u2726");
      wrap.appendChild(divider);

      const startBtn = el("button", "d11-cta", "Begin \u2192");
      startBtn.type = "button";
      startBtn.dataset.action = "start";
      wrap.appendChild(startBtn);

      stage.appendChild(wrap);
    }

    function renderPrompt() {
      stage.innerHTML = "";

      const wrap = el("div", "d11-view d11-prompt");

      // progress
      const progress = el("div", "d11-progress");

      const dots = el("div", "d11-dots");
      dots.setAttribute("role", "tablist");
      dots.setAttribute("aria-label", "Conversation progress");

      for (let i = 0; i < 10; i++) {
        const dot = el("button", "d11-dot");
        dot.type = "button";
        dot.dataset.action = "goto";
        dot.dataset.idx = String(i);
        dot.setAttribute("role", "tab");
        dot.setAttribute(
          "aria-label",
          "Go to question " + (i + 1) + " of 10"
        );
        dot.setAttribute(
          "aria-selected",
          i === index ? "true" : "false"
        );
        const promptId = order[i];
        if (visited.has(promptId)) dot.classList.add("is-visited");
        if (i === index) dot.classList.add("is-active");
        dots.appendChild(dot);
      }

      const count = el(
        "div",
        "d11-count",
        "Question " + (index + 1) + " of 10"
      );

      progress.appendChild(dots);
      progress.appendChild(count);
      wrap.appendChild(progress);

      // question card
      const qWrap = el("div", "d11-question-wrap");
      const quoteMark = el("div", "d11-quote-mark", "\u201C");
      qWrap.appendChild(quoteMark);

      const q = el("p", "d11-question");
      const promptId = order[index];
      q.textContent = PROMPTS[promptId];
      qWrap.appendChild(q);

      const reflect = el("p", "d11-reflect");
      reflect.textContent = REFLECTIONS[promptId % REFLECTIONS.length];
      qWrap.appendChild(reflect);

      wrap.appendChild(qWrap);

      visited.add(promptId);

      // nav
      const nav = el("div", "d11-nav");

      const prevBtn = el(
        "button",
        "d11-btn d11-btn-ghost",
        "\u2190 Previous"
      );
      prevBtn.type = "button";
      prevBtn.dataset.action = "prev";

      const nextBtn = el(
        "button",
        "d11-btn d11-btn-primary",
        index === 9 ? "Finish \u2726" : "Next \u2192"
      );
      nextBtn.type = "button";
      nextBtn.dataset.action = "next";

      nav.appendChild(prevBtn);
      nav.appendChild(nextBtn);
      wrap.appendChild(nav);

      // shuffle
      const shuffleRow = el("div", "d11-shuffle-row");
      const shuffleBtn = el("button", "d11-shuffle");
      shuffleBtn.type = "button";
      shuffleBtn.dataset.action = "shuffle";
      shuffleBtn.setAttribute("aria-pressed", shuffled ? "true" : "false");
      shuffleBtn.innerHTML =
        '<span class="d11-shuffle-mark" aria-hidden="true">\u2726</span>' +
        "<span>Shuffle order</span>";
      shuffleRow.appendChild(shuffleBtn);
      wrap.appendChild(shuffleRow);

      stage.appendChild(wrap);

      // focus management — keep focus on next/prev? We avoid stealing focus.
    }

    function renderClosing() {
      stage.innerHTML = "";

      const wrap = el("div", "d11-view d11-closing");

      const kicker = el("div", "d11-kicker", CLOSING.kicker);
      wrap.appendChild(kicker);

      const h = el("h2", "d11-title", CLOSING.title);
      wrap.appendChild(h);

      CLOSING.body.forEach((p) => {
        const para = el("p", "d11-lead");
        para.textContent = p;
        wrap.appendChild(para);
      });

      const divider = el("div", "d11-divider", "\u2726");
      wrap.appendChild(divider);

      const startOver = el("button", "d11-cta", "Start over");
      startOver.type = "button";
      startOver.dataset.action = "startOver";
      wrap.appendChild(startOver);

      if (CLOSING.footer) {
        const foot = el("p", "d11-reflect");
        foot.style.marginTop = "16px";
        foot.style.textAlign = "center";
        foot.textContent = CLOSING.footer;
        wrap.appendChild(foot);
      }

      stage.appendChild(wrap);
    }

    function goNext() {
      if (index < 9) {
        index += 1;
        render();
      } else {
        view = "closing";
        render();
      }
    }

    function goPrev() {
      if (index > 0) {
        index -= 1;
        render();
      } else {
        view = "intro";
        render();
      }
    }

    function toggleShuffle() {
      const currentPromptId =
        view === "prompt" ? order[index] : null;

      if (shuffled) {
        order = NATURAL_ORDER.slice();
        shuffled = false;
      } else {
        order = shuffleArray(order);
        shuffled = true;
      }

      if (currentPromptId !== null) {
        const newPos = order.indexOf(currentPromptId);
        if (newPos >= 0) index = newPos;
      }

      if (view === "prompt") render();
      else if (view === "intro") renderIntro(); // no visual change needed but safe
    }

    function handleClick(e) {
      const btn = e.target.closest("[data-action]");
      if (!btn || !stage.contains(btn)) return;

      const action = btn.dataset.action;

      if (action === "start") {
        view = "prompt";
        index = 0;
        render();
      } else if (action === "next") {
        goNext();
      } else if (action === "prev") {
        goPrev();
      } else if (action === "goto") {
        const i = parseInt(btn.dataset.idx, 10);
        if (!isNaN(i) && i >= 0 && i < 10) {
          index = i;
          view = "prompt";
          render();
        }
      } else if (action === "shuffle") {
        toggleShuffle();
      } else if (action === "startOver") {
        // full reset
        order = NATURAL_ORDER.slice();
        shuffled = false;
        index = 0;
        visited = new Set();
        view = "intro";
        render();
      }
    }

    function handleKeyDown(e) {
      if (view !== "prompt") return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
    }

    function mount(container, opts) {
      // Clean previous content
      container.innerHTML = "";

      root = document.createElement("div");
      root.className = "d11-game";
      root.setAttribute("role", "region");
      root.setAttribute("aria-label", "A quiet conversation");

      snowLayer = document.createElement("div");
      snowLayer.className = "d11-snow";
      snowLayer.setAttribute("aria-hidden", "true");
      root.appendChild(snowLayer);

      stage = document.createElement("div");
      stage.className = "d11-stage";
      root.appendChild(stage);

      container.appendChild(root);

      createSnow(snowLayer, 26);

      onClick = handleClick;
      onKeyDown = handleKeyDown;

      root.addEventListener("click", onClick);
      document.addEventListener("keydown", onKeyDown);

      // reset state
      order = NATURAL_ORDER.slice();
      shuffled = false;
      index = 0;
      visited = new Set();
      view = "intro";

      render();

      return {
        destroy() {
          if (root && onClick) root.removeEventListener("click", onClick);
          if (onKeyDown) document.removeEventListener("keydown", onKeyDown);

          if (snowLayer) snowLayer.innerHTML = "";
          if (stage) stage.innerHTML = "";
          if (root && root.parentNode) root.parentNode.removeChild(root);

          root = null;
          stage = null;
          snowLayer = null;
          onClick = null;
          onKeyDown = null;
        }
      };
    }

    return { mount };
  }

  /* ============================================================
     REGISTRATION
     ============================================================ */
  const instance = createGame();

  window.Day11Game = instance;
  window.Day11Extra = instance;   // compatibility with skeleton
  window.Day11Activity = instance; // compatibility with alternative naming
})();