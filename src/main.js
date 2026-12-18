import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Always start at the top on reload — mid-page restores leave a blank hero
if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
const jumpToTop = () => {
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
};
jumpToTop();
window.addEventListener("pageshow", (e) => {
  // bfcache / reload restores
  if (e.persisted) jumpToTop();
});
requestAnimationFrame(jumpToTop);

const gift = document.getElementById("gift");

/* ——— Calendar (.ics + Google) ——— */
function buildCalendarLinks() {
  // Saturday Dec 26, 2026 — pickup/drive 5:00–6:00 PM, dinner 7:00 PM
  const driveStart = "20261226T170000";
  const driveEnd = "20261226T180000";
  const dinnerStart = "20261226T190000";
  const dinnerEnd = "20261226T210000";

  const driveTitle = "Chauffeur to Chicago";
  const driveDetails =
    "Professional chauffeur pickup at 5:00 PM for the ride into Chicago.";
  const dinnerTitle = "Omakase Yume Reservation";
  const dinnerDetails =
    "Your Christmas gift: a 16-course omakase dinner at Omakase Yume.";
  const dinnerLocation = "Omakase Yume, 651 W Washington Blvd Suite 101, Chicago, IL 60661";

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Omakase Yume//Gift//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:drive-chicago-20261226@omakase-yume",
    `DTSTART:${driveStart}`,
    `DTEND:${driveEnd}`,
    `SUMMARY:${driveTitle}`,
    `DESCRIPTION:${driveDetails}`,
    "END:VEVENT",
    "BEGIN:VEVENT",
    "UID:omakase-yume-20261226@omakase-yume",
    `DTSTART:${dinnerStart}`,
    `DTEND:${dinnerEnd}`,
    `SUMMARY:${dinnerTitle}`,
    `DESCRIPTION:${dinnerDetails}`,
    `LOCATION:${dinnerLocation}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const icsUrl = URL.createObjectURL(blob);

  // Google Calendar only supports one event per link — point at the dinner
  const gcal = new URL("https://calendar.google.com/calendar/render");
  gcal.searchParams.set("action", "TEMPLATE");
  gcal.searchParams.set("text", dinnerTitle);
  gcal.searchParams.set("dates", `${dinnerStart}/${dinnerEnd}`);
  gcal.searchParams.set("details", dinnerDetails);
  gcal.searchParams.set("location", dinnerLocation);

  const sheet = document.getElementById("cal-sheet");
  const cta = document.getElementById("add-to-calendar");
  const apple = document.getElementById("cal-apple");
  const google = document.getElementById("cal-google");
  const cancel = document.getElementById("cal-cancel");

  if (apple) {
    apple.href = icsUrl;
    apple.setAttribute("download", "omakase-yume.ics");
  }
  if (google) google.href = gcal.toString();

  // CTA goes straight to Apple Calendar via .ics download
  cta?.addEventListener("click", (e) => {
    e.preventDefault();
    const link = document.createElement("a");
    link.href = icsUrl;
    link.download = "omakase-yume.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();
  });

  const closeSheet = () => {
    if (!sheet || sheet.hidden) return;
    gsap.to(".cal-sheet__panel", {
      y: 30,
      autoAlpha: 0,
      duration: 0.25,
      ease: "power2.in",
    });
    gsap.to(".cal-sheet__backdrop", {
      autoAlpha: 0,
      duration: 0.25,
      onComplete: () => {
        sheet.hidden = true;
      },
    });
  };

  cancel?.addEventListener("click", closeSheet);
  sheet?.querySelector(".cal-sheet__backdrop")?.addEventListener("click", closeSheet);
}


/* ——— Gravity field of sushi around 16 Courses ——— */
function initOrbit() {
  const orbit = document.getElementById("orbit");
  const core = document.getElementById("orbit-core");
  if (!orbit || !core) return;

  // Respect Vite `base` (needed for GitHub Pages project URLs)
  const asset = (path) =>
    `${import.meta.env.BASE_URL}${String(path).replace(/^\//, "")}`;

  const sushiAssets = [
    { src: asset("assets/salmon.png?v=5"), label: "Salmon nigiri" },
    { src: asset("assets/tuna-nigiri.png"), label: "Tuna nigiri" },
    { src: asset("assets/tuna-maki.png"), label: "Tuna maki" },
    { src: asset("assets/hamachi.png"), label: "Hamachi nigiri" },
    { src: asset("assets/uni.png"), label: "Uni gunkan" },
    { src: asset("assets/ebi.png"), label: "Ebi nigiri" },
    { src: asset("assets/otoro.png"), label: "Otoro nigiri" },
    { src: asset("assets/scallop.png"), label: "Scallop nigiri" },
    { src: asset("assets/ikura.png"), label: "Ikura gunkan" },
    { src: asset("assets/tamago.png"), label: "Tamago nigiri" },
    { src: asset("assets/saba.png"), label: "Saba nigiri" },
    { src: asset("assets/tako.png"), label: "Tako nigiri" },
    { src: asset("assets/unagi.png"), label: "Unagi nigiri" },
    { src: asset("assets/aji.png"), label: "Aji nigiri" },
    { src: asset("assets/hirame.png"), label: "Hirame nigiri" },
    { src: asset("assets/negitoro.png"), label: "Negitoro gunkan" },
  ];

  // Build exactly 16 unique bubbles, same size
  orbit.querySelectorAll(".bubble").forEach((el) => el.remove());
  sushiAssets.forEach((asset) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bubble";
    btn.setAttribute("aria-label", asset.label);
    btn.innerHTML = `<img src="${asset.src}" alt="" draggable="false" />`;
    orbit.appendChild(btn);
  });

  const bubbles = gsap.utils.toArray(".bubble");
  const title = core.querySelector(".courses__title");
  const GAP = 28; // margin between circle edges
  const isDesktop = () => window.innerWidth >= 768;
  // Mobile 108px / desktop 148px
  const bubbleR = () => (isDesktop() ? 74 : 54);
  const minDist = () => bubbleR() * 2 + GAP;
  const pointerMin = () => bubbleR() * 2;

  const state = bubbles.map(() => ({
    x: 0,
    y: 0,
    baseX: 0,
    baseY: 0,
    homeX: 0,
    homeY: 0,
    vx: 0,
    vy: 0,
    r: bubbleR(),
    asleep: true,
  }));

  // Finger / cursor as a soft circle (smoothed) — same size as a bubble
  const pointer = { active: false, x: 0, y: 0, tx: 0, ty: 0 };
  // Slow clockwise orbit (~50s per turn once warmed up)
  const ORBIT_SPEED = reduceMotion ? 0 : 0.0022;
  const ORBIT_WARMUP_SEC = 2.8;

  let coreBox = { w: 160, h: 70 };
  let bounds = { ow: 390, oh: 500 };
  let revealing = false;
  let orbitLive = false; // rotation only after section reveal finishes
  let orbitAngle = 0;
  let orbitWarmup = 0; // 0 → 1 ease-in

  const measureCore = () => {
    const o = orbit.getBoundingClientRect();
    const t = title.getBoundingClientRect();
    // Desktop title is much larger — grow the exclusion ellipse so bubbles clear it
    // (√2 factor covers the title box corners, not just edge midpoints)
    const desk = isDesktop();
    const corner = Math.SQRT2;
    coreBox = {
      w: Math.max(t.width * 0.5 * (desk ? corner : 1) + (desk ? 28 : 20), desk ? 220 : 120),
      h: Math.max(t.height * 0.5 * (desk ? corner : 1.24) + (desk ? 40 : 30), desk ? 160 : 88),
    };
    bounds = { ow: o.width, oh: o.height };
    return bounds;
  };

  // Elliptical text exclusion
  const hitsText = (x, y, r = bubbleR()) => {
    const a = coreBox.w + r;
    const b = coreBox.h + r;
    return (x * x) / (a * a) + (y * y) / (b * b) < 1;
  };

  const pushOutOfText = (s) => {
    const a = coreBox.w + s.r;
    const b = coreBox.h + s.r;
    if (a <= 0 || b <= 0) return;
    const nx = s.x / a;
    const ny = s.y / b;
    const d2 = nx * nx + ny * ny;
    if (d2 >= 1 || d2 < 1e-8) return;
    const k = 1 / Math.sqrt(d2);
    s.x = nx * k * a;
    s.y = ny * k * b;
  };

  // Symmetrical honeycomb nest (16)
  const honeycombSlots = () => {
    measureCore();
    // Desktop: spread seats farther so the larger title + bubbles have room
    const step = minDist() * (isDesktop() ? 1.28 : 1);
    const rowH = step * (Math.sqrt(3) / 2);

    const cellDefs = [
      [-1, -2],
      [0, -2],
      [1, -2],
      [-2, -1],
      [-1, -1],
      [0, -1],
      [1, -1],
      [-2, 0],
      [2, 0],
      [-2, 1],
      [-1, 1],
      [0, 1],
      [1, 1],
      [-1, 2],
      [0, 2],
      [1, 2],
    ];

    return cellDefs.map(([col, row]) => {
      const odd = Math.abs(row) % 2 === 1;
      const x = (col + (odd ? 0.5 : 0)) * step;
      const y = row * rowH;
      return { x, y, d: Math.hypot(x, y) };
    });
  };

  const separateSeats = (getX, getY, setXY, passes = 5) => {
    for (let pass = 0; pass < passes; pass++) {
      for (let i = 0; i < state.length; i++) {
        for (let j = i + 1; j < state.length; j++) {
          const ax = getX(state[i]);
          const ay = getY(state[i]);
          const bx = getX(state[j]);
          const by = getY(state[j]);
          const dx = bx - ax;
          const dy = by - ay;
          const dist = Math.hypot(dx, dy) || 0.001;
          const md = minDist();
          if (dist >= md) continue;
          const push = (md - dist) / 2;
          const nx = dx / dist;
          const ny = dy / dist;
          setXY(state[i], ax - nx * push, ay - ny * push);
          setXY(state[j], bx + nx * push, by + ny * push);
        }
      }
      state.forEach((s) => {
        const seat = { x: getX(s), y: getY(s), r: bubbleR() };
        pushOutOfText(seat);
        setXY(s, seat.x, seat.y);
      });
    }
  };

  const applyOrbitHomes = () => {
    const cos = Math.cos(orbitAngle);
    const sin = Math.sin(orbitAngle);
    state.forEach((s) => {
      s.homeX = s.baseX * cos - s.baseY * sin;
      s.homeY = s.baseX * sin + s.baseY * cos;
      const seat = { x: s.homeX, y: s.homeY, r: bubbleR() };
      pushOutOfText(seat);
      s.homeX = seat.x;
      s.homeY = seat.y;
    });
    separateSeats(
      (s) => s.homeX,
      (s) => s.homeY,
      (s, x, y) => {
        s.homeX = x;
        s.homeY = y;
      },
      6
    );
  };

  const seed = () => {
    const slots = honeycombSlots();
    const r = bubbleR();
    // Keep current spin phase when reseeding
    bubbles.forEach((el, i) => {
      const s = state[i];
      const slot = slots[i] || slots[slots.length - 1] || { x: 0, y: 0 };
      s.baseX = slot.x;
      s.baseY = slot.y;
      s.r = r;
      s.vx = 0;
      s.vy = 0;
      s.asleep = true;
    });
    applyOrbitHomes();
    state.forEach((s, i) => {
      s.x = s.homeX;
      s.y = s.homeY;
      gsap.set(bubbles[i], { x: s.x, y: s.y, xPercent: -50, yPercent: -50 });
    });
  };

  seed();
  // Re-measure after fonts/layout settle
  requestAnimationFrame(() => {
    seed();
    requestAnimationFrame(seed);
  });
  window.addEventListener("resize", seed);

  const setPointerFromClient = (clientX, clientY) => {
    const o = orbit.getBoundingClientRect();
    pointer.tx = clientX - (o.left + o.width / 2);
    pointer.ty = clientY - (o.top + o.height / 2);
    if (!pointer.active) {
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
    }
    pointer.active = true;
    state.forEach((s) => {
      s.asleep = false;
    });
  };

  const clearPointer = () => {
    pointer.active = false;
    state.forEach((s) => {
      s.asleep = false;
    });
  };

  const pointInOrbit = (clientX, clientY) => {
    const o = orbit.getBoundingClientRect();
    return (
      clientX >= o.left &&
      clientX <= o.right &&
      clientY >= o.top &&
      clientY <= o.bottom
    );
  };

  // Desktop: hover parts the honeycomb
  orbit.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "touch") return;
    setPointerFromClient(e.clientX, e.clientY);
  });
  orbit.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    setPointerFromClient(e.clientX, e.clientY);
  });
  orbit.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "touch") return;
    clearPointer();
  });

  // Phone: track the finger without capturing — scroll stays free (passive)
  const onTouchBrush = (e) => {
    const t = e.touches[0];
    if (!t) {
      clearPointer();
      return;
    }
    if (pointInOrbit(t.clientX, t.clientY)) {
      setPointerFromClient(t.clientX, t.clientY);
    } else if (pointer.active) {
      clearPointer();
    }
  };

  window.addEventListener("touchstart", onTouchBrush, { passive: true });
  window.addEventListener("touchmove", onTouchBrush, { passive: true });
  window.addEventListener("touchend", clearPointer, { passive: true });
  window.addEventListener("touchcancel", clearPointer, { passive: true });

  // Continuous clockwise orbit + soft finger displacement + collisions
  gsap.ticker.add(() => {
    if (revealing || !orbitLive) return;

    const dt = Math.min(gsap.ticker.deltaRatio(60), 2);
    const brushing = pointer.active;

    // Ease-in rotation (quad) so it doesn't kick off at full speed
    if (ORBIT_SPEED) {
      const sec = dt / 60;
      orbitWarmup = Math.min(1, orbitWarmup + sec / ORBIT_WARMUP_SEC);
      const easeIn = orbitWarmup * orbitWarmup;
      orbitAngle += ORBIT_SPEED * easeIn * dt;
      applyOrbitHomes();
    }

    if (brushing) {
      const follow = 1 - Math.pow(0.72, dt);
      pointer.x += (pointer.tx - pointer.x) * follow;
      pointer.y += (pointer.ty - pointer.y) * follow;
    }

    const homePull = brushing ? 0.05 : 0.16;

    state.forEach((s) => {
      // Always spring toward (separated) orbit seats — keeps collisions meaningful
      s.vx += (s.homeX - s.x) * homePull * dt;
      s.vy += (s.homeY - s.y) * homePull * dt;

      if (brushing) {
        let dx = s.x - pointer.x;
        let dy = s.y - pointer.y;
        let dist = Math.hypot(dx, dy);
        if (dist < 0.001) {
          dx = 1;
          dy = 0;
          dist = 1;
        }
        if (dist < pointerMin()) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = pointerMin() - dist;
          const ease = 1 - Math.pow(0.78, dt);
          s.x += nx * overlap * ease;
          s.y += ny * overlap * ease;
          s.vx += nx * overlap * 0.35 * dt;
          s.vy += ny * overlap * 0.35 * dt;
          s.asleep = false;
        }
      }

      s.vx *= Math.pow(0.86, dt);
      s.vy *= Math.pow(0.86, dt);
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      pushOutOfText(s);

      if (!brushing) {
        const err = Math.hypot(s.homeX - s.x, s.homeY - s.y);
        const spd = Math.hypot(s.vx, s.vy);
        if (err < 1.5 && spd < 0.7) {
          s.x = s.homeX;
          s.y = s.homeY;
          s.vx = 0;
          s.vy = 0;
          s.asleep = true;
        } else {
          s.asleep = false;
        }
      }
    });

    // Circle–circle collision always applies (orbit + brush)
    for (let i = 0; i < state.length; i++) {
      for (let j = i + 1; j < state.length; j++) {
        const a = state[i];
        const b = state[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const md = minDist();
        if (dist >= md) continue;
        const overlap = (md - dist) * 0.35;
        const nx = dx / dist;
        const ny = dy / dist;
        a.x -= nx * overlap;
        a.y -= ny * overlap;
        b.x += nx * overlap;
        b.y += ny * overlap;
        a.asleep = false;
        b.asleep = false;
        pushOutOfText(a);
        pushOutOfText(b);
      }
    }

    bubbles.forEach((el, i) => {
      const s = state[i];
      gsap.set(el, { x: s.x, y: s.y, xPercent: -50, yPercent: -50 });
    });
  });

  /* ——— Per-bubble reveal on scroll, forced sequential queue ——— */
  orbitAngle = 0;
  orbitWarmup = 0;
  orbitLive = false;
  revealing = false;
  applyOrbitHomes();

  let revealedCount = 0;
  const markRevealed = () => {
    revealedCount += 1;
    if (revealedCount >= bubbles.length) {
      orbitWarmup = 0;
      orbitLive = true;
    }
  };

  // Queue so multiple bubbles entering together still reveal one-by-one
  const revealQueue = [];
  let queueRunning = false;
  const REVEAL_GAP = 0.03; // seconds between reveal starts

  const runRevealQueue = () => {
    if (queueRunning || !revealQueue.length) return;
    queueRunning = true;
    const job = revealQueue.shift();
    job(() => {
      gsap.delayedCall(REVEAL_GAP, () => {
        queueRunning = false;
        runRevealQueue();
      });
    });
  };

  const enqueueReveal = (el, s) => {
    revealQueue.push((done) => {
      gsap.fromTo(
        el,
        { scale: 0, autoAlpha: 0 },
        {
          scale: 1,
          autoAlpha: 1,
          duration: 0.95,
          ease: "elastic.out(1, 0.55)",
          overwrite: "auto",
          onComplete: () => {
            s.x = s.homeX;
            s.y = s.homeY;
            s.vx = 0;
            s.vy = 0;
            s.asleep = true;
            markRevealed();
          },
        }
      );
      // Start the next bubble after a short gap (don't wait for elastic to finish)
      done();
    });
    runRevealQueue();
  };

  bubbles.forEach((el, i) => {
    const s = state[i];
    s.x = s.homeX;
    s.y = s.homeY;
    s.vx = 0;
    s.vy = 0;
    s.asleep = true;

    if (reduceMotion) {
      gsap.set(el, {
        x: s.homeX,
        y: s.homeY,
        xPercent: -50,
        yPercent: -50,
        scale: 1,
        opacity: 1,
      });
      markRevealed();
      return;
    }

    // Full-size seat for ScrollTrigger hit-testing; invisible until enter
    gsap.set(el, {
      x: s.homeX,
      y: s.homeY,
      xPercent: -50,
      yPercent: -50,
      scale: 1,
      autoAlpha: 0,
      transformOrigin: "50% 50%",
    });

    ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      once: true,
      onEnter: () => enqueueReveal(el, s),
    });
  });

  requestAnimationFrame(() => ScrollTrigger.refresh());
}

/* ——— Car rolls left → right with spinning wheels ——— */
function initCar() {
  const wrap = document.getElementById("car-wrap");
  const stage = document.getElementById("car-stage");
  const wheels = gsap.utils.toArray(".car-wheel");
  if (!wrap || !stage) return;

  gsap.set(wheels, { xPercent: -50, yPercent: -50, rotation: 0 });

  // left:50% + xPercent:-50 → x is offset from viewport center
  const startX = () => {
    const vw = window.innerWidth;
    const carW = wrap.offsetWidth || vw * 0.85;
    // Mobile: fully clear the left edge; desktop: still off-screen
    const pad = vw < 720 ? vw * 0.55 : vw * 0.2;
    return -(vw * 0.5 + carW * 0.55 + pad);
  };
  // Mobile: sit partly past the right edge; desktop: dead center
  const endX = () => (window.innerWidth >= 768 ? 0 : window.innerWidth * 0.31);
  const travel = () => endX() - startX();

  if (reduceMotion) {
    gsap.set(wrap, { xPercent: -50, x: endX });
    return;
  }

  const duration = 2.6;
  const ease = "power3.out"; // fast in, slow out

  gsap.set(wrap, { xPercent: -50, x: startX });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: stage,
      start: "top 75%",
      once: true,
    },
  });

  tl.to(
    wrap,
    {
      x: endX,
      duration,
      ease,
    },
    0
  );

  tl.to(
    wheels,
    {
      rotation: () => {
        const wheelEl = wheels[0];
        const diam = wheelEl ? wheelEl.getBoundingClientRect().width : 60;
        const turns = diam > 0 ? travel() / (Math.PI * diam) : 6;
        return turns * 360;
      },
      duration,
      ease,
      transformOrigin: "50% 50%",
    },
    0
  );
}

/* ——— Section text reveals ——— */
function initSectionReveals() {
  // Big titles get dramatic letter/wipe treatment separately
  // Chauffeur caption — sooner than default section reveals
  // Use fromTo (not from): caption is pre-hidden for FOUC, so .from would end at 0
  const caption = document.querySelector(".chauffeur .caption");
  if (caption) {
    gsap.fromTo(
      caption,
      {
        y: reduceMotion ? 0 : 10,
        autoAlpha: 0,
      },
      {
        y: 0,
        autoAlpha: 1,
        duration: reduceMotion ? 0.01 : 0.75,
        ease: "power3.out",
        immediateRender: false,
        scrollTrigger: {
          trigger: ".chauffeur .car-stage",
          start: "top 70%",
          once: true,
        },
      }
    );
  }

  initDramaTitles();
}

/* ——— Letter Reveal (staggered glyphs + soft red→ink wipe) ——— */
const LETTER_REVEAL_BLUR = 14; // starting blur (px) for letter reveals

/* Prepare + play Letter Reveal */
function prepareDramaTitle(root) {
  if (!root || root.dataset.drama === "1") {
    return {
      letters: gsap.utils.toArray(root.querySelectorAll(".drama-letter")),
      inks: gsap.utils.toArray(root.querySelectorAll(".drama-ink")),
    };
  }

  // Build lines from <br>-separated chunks
  const html = root.innerHTML;
  const parts = html.split(/<br\s*\/?>/i);
  root.textContent = "";

  const letters = [];
  const inks = [];

  parts.forEach((part) => {
    const tmp = document.createElement("div");
    tmp.innerHTML = part;
    const text = (tmp.textContent || "").replace(/\s+/g, " ").trim();
    if (!text) return;

    const line = document.createElement("span");
    line.className = "drama-line";

    const row = document.createElement("span");
    row.className = "drama-letters";
    row.setAttribute("aria-hidden", "true");

    [...text].forEach((ch) => {
      const letter = document.createElement("span");
      letter.className = "drama-letter";
      letter.textContent = ch === " " ? "\u00A0" : ch;
      row.appendChild(letter);
      letters.push(letter);
    });

    const ink = document.createElement("span");
    ink.className = "drama-ink";
    ink.setAttribute("aria-hidden", "true");
    ink.textContent = text;

    line.appendChild(row);
    line.appendChild(ink);
    root.appendChild(line);
    inks.push(ink);
  });

  root.dataset.drama = "1";
  return { letters, inks };
}

function playDramaTitle(root, extras = []) {
  const { letters, inks } = prepareDramaTitle(root);
  if (!letters.length) return;

  if (reduceMotion) {
    gsap.set(letters, { autoAlpha: 1, filter: "none" });
    inks.forEach((el) => el.style.setProperty("--wipe", "125%"));
    if (extras.length) gsap.set(extras, { autoAlpha: 1, y: 0 });
    return;
  }

  gsap.set(letters, { autoAlpha: 0, filter: `blur(${LETTER_REVEAL_BLUR}px)` });
  gsap.set(inks, { "--wipe": "-25%" });
  if (extras.length) gsap.set(extras, { autoAlpha: 0, y: 4 });

  const tl = gsap.timeline({
    defaults: { ease: "power3.out" },
  });

  tl.to(letters, {
    autoAlpha: 1,
    filter: "blur(0px)",
    duration: 0.7,
    stagger: { each: 0.04, from: "start" },
  });

  // "per person" etc. — sooner, subtle rise
  if (extras.length) {
    tl.to(
      extras,
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.65,
        ease: "sine.out",
      },
      "-=0.55"
    );
  }

  tl.to(
    inks,
    {
      "--wipe": "125%",
      duration: 1.35,
      ease: "power2.inOut",
      stagger: 0.1,
    },
    "-=0.85"
  );
}

function initDramaTitles() {
  const configs = [
    {
      title: document.querySelector(".courses__title .drama-title"),
      // Trigger off the title itself, after you've scrolled a bit past it
      trigger: document.querySelector(".courses__title"),
      extras: gsap.utils.toArray(".courses__sub"),
      start: "top 75%",
    },
    {
      title: document.querySelector(".chauffeur .drama-title"),
      trigger: document.querySelector(".chauffeur .section__title"),
      start: "top 80%",
    },
    {
      title: document.querySelector(".reveal__tomorrow .drama-title"),
      trigger: document.querySelector(".reveal__tomorrow"),
      start: "top 78%",
    },
  ];

  configs.forEach(({ title, trigger, extras = [], start = "top 78%" }) => {
    if (!title || !trigger) return;
    prepareDramaTitle(title);
    if (extras.length) gsap.set(extras, { autoAlpha: 0 });
    gsap.set(title.querySelectorAll(".drama-letter"), {
      autoAlpha: reduceMotion ? 1 : 0,
    });

    ScrollTrigger.create({
      trigger,
      start,
      once: true,
      onEnter: () => playDramaTitle(title, extras),
    });
  });
}

/* Fit OMAKASE within width; scale YUME letters up to match width */
function fitBrandLines() {
  const brand = document.querySelector(".brand");
  if (!brand) return;
  const omakase = brand.querySelector(".brand__line--omakase");
  const yume = brand.querySelector(".brand__line--yume");
  if (!omakase || !yume) return;

  const target = brand.clientWidth;
  brand.style.fontSize = "";
  omakase.style.letterSpacing = "0px";
  yume.style.letterSpacing = "0.08em";
  yume.style.fontSize = "";
  void brand.offsetWidth;

  const base = parseFloat(getComputedStyle(brand).fontSize) || 64;
  const natural = omakase.getBoundingClientRect().width || 1;
  // Slight inset so serifs never clip the edges
  brand.style.fontSize = `${base * ((target * 0.98) / natural)}px`;
  void brand.offsetWidth;

  // Scale YUME's font so the word fills the same width (bigger letters)
  const yumeNatural = yume.getBoundingClientRect().width || 1;
  yume.style.fontSize = `${(target * 0.98) / yumeNatural}em`;
}

/* ——— Awards ticker: transform auto-scroll + manual swipe/drag ——— */
function initAwardsTicker() {
  const scroller = document.querySelector(".awards-ticker");
  const track = scroller?.querySelector(".awards");
  if (!scroller || !track) return;

  // Desktop shows all awards statically — keep ticker for mobile only
  if (window.matchMedia("(min-width: 768px)").matches) return;

  // Duplicate once for seamless loop
  const items = Array.from(track.children);
  items.forEach((item) => {
    const clone = item.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    track.appendChild(clone);
  });

  let half = 0;
  let x = 0;
  const measure = () => {
    // Force layout; half = one full set of awards
    half = track.scrollWidth / 2;
  };

  const apply = () => {
    if (half > 0) {
      x = ((x % half) + half) % half;
    }
    track.style.transform = `translate3d(${-x}px, 0, 0)`;
  };

  // Measure after layout + images
  const remasure = () => {
    measure();
    apply();
  };
  remasure();
  requestAnimationFrame(remasure);
  window.addEventListener("load", remasure);
  window.addEventListener("resize", remasure);
  track.querySelectorAll("img").forEach((img) => {
    if (!img.complete) img.addEventListener("load", remasure, { once: true });
  });

  const SPEED = reduceMotion ? 0 : 32; // px/s auto target
  const FRICTION = 2.6; // exponential decay rate while coasting
  const MAX_FLING = 2400; // px/s
  const EASE_IN_SEC = 0.7;
  const COAST_MIN = 55; // hand off to auto when |vel| drops below this
  let vel = SPEED; // current px/s
  let mode = "auto"; // auto | coast | blend
  let speedT = 1;
  let dragging = false;

  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!dragging && half > 0 && SPEED > 0) {
      if (mode === "coast") {
        vel *= Math.exp(-FRICTION * dt);
        if (Math.abs(vel) < COAST_MIN) {
          mode = "blend";
          speedT = 0;
        }
      } else if (mode === "blend") {
        speedT = Math.min(1, speedT + dt / EASE_IN_SEC);
        const ease = speedT * speedT * (3 - 2 * speedT);
        vel = vel + (SPEED - vel) * ease;
        if (speedT >= 1) mode = "auto";
      } else {
        // Keep locked on auto speed
        vel += (SPEED - vel) * Math.min(1, dt * 6);
      }
      x += vel * dt;
      apply();
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  // Drag / swipe (touch + mouse) via pointer events
  let startX = 0;
  let startOffset = 0;
  let moved = false;
  let lastMoveX = 0;
  let lastMoveT = 0;
  let dragVel = 0; // px/s while dragging (content / +x direction)
  const samples = []; // recent {t, x} for smoother fling velocity

  scroller.addEventListener(
    "pointerdown",
    (e) => {
      dragging = true;
      moved = false;
      vel = 0;
      dragVel = 0;
      samples.length = 0;
      startX = e.clientX;
      startOffset = x;
      lastMoveX = e.clientX;
      lastMoveT = performance.now();
      samples.push({ t: lastMoveT, x });
      scroller.classList.add("is-dragging");
      try {
        scroller.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    },
    { passive: true }
  );

  scroller.addEventListener(
    "pointermove",
    (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 3) moved = true;
      x = startOffset - dx;
      apply();
      const now = performance.now();
      samples.push({ t: now, x });
      while (samples.length > 6) samples.shift();
      // Drop samples older than 100ms
      while (samples.length > 2 && now - samples[0].t > 100) samples.shift();
      if (samples.length >= 2) {
        const a = samples[0];
        const b = samples[samples.length - 1];
        const ddt = (b.t - a.t) / 1000;
        if (ddt > 0.008) dragVel = (b.x - a.x) / ddt;
      }
      lastMoveX = e.clientX;
      lastMoveT = now;
    },
    { passive: true }
  );

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    scroller.classList.remove("is-dragging");
    // Fling with inertia
    let fling = dragVel;
    // If finger stopped before release, no fling
    if (performance.now() - lastMoveT > 90) fling = 0;
    fling = Math.max(-MAX_FLING, Math.min(MAX_FLING, fling));
    if (Math.abs(fling) > 40) {
      vel = fling;
      mode = "coast";
    } else {
      vel = 0;
      mode = "blend";
      speedT = 0;
    }
    apply();
    last = performance.now();
  };

  scroller.addEventListener("pointerup", endDrag);
  scroller.addEventListener("pointercancel", endDrag);
  scroller.addEventListener("pointerleave", (e) => {
    if (dragging && e.pointerType === "mouse") endDrag();
  });

  // Prevent click-through after drag
  scroller.addEventListener(
    "click",
    (e) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true
  );
}

function initGiftAnimations() {
  // Lock hero content hidden immediately (before fonts.ready) — no flash
  if (!reduceMotion) {
    gsap.set(
      [
        ".hero__intro-line",
        ".hero__plate",
        ".awards-block",
        ".courses__sub",
        ".chauffeur .caption",
      ],
      { autoAlpha: 0 }
    );
  }

  initOrbit();
  initCar();
  initAwardsTicker();
  initSectionReveals();
  window.addEventListener("resize", fitBrandLines);

  let heroStarted = false;
  const startHero = () => {
    if (heroStarted) return;
    heroStarted = true;
    fitBrandLines();
    playHeroReveal();
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  // Safari can stall fonts.ready — don't leave the hero blank forever
  if (document.fonts?.ready) {
    document.fonts.ready.then(startHero);
    window.setTimeout(startHero, 1200);
  } else {
    startHero();
  }
}

/* Split a text node line into word spans for staggered reveal */
function splitWords(el) {
  if (!el || el.dataset.split === "1") return [];
  const text = el.textContent || "";
  el.textContent = "";
  const words = text.trim().split(/(\s+)/);
  const wordEls = [];
  words.forEach((token) => {
    if (!token) return;
    if (/^\s+$/.test(token)) {
      el.appendChild(document.createTextNode(token));
      return;
    }
    const span = document.createElement("span");
    span.className = "word";
    span.textContent = token;
    el.appendChild(span);
    wordEls.push(span);
  });
  el.dataset.split = "1";
  return wordEls;
}

/* Split brand line into letters (red) + one full-word ink wipe overlay */
function splitBrandLetters(line) {
  if (!line || line.dataset.letters === "1") {
    return {
      letters: gsap.utils.toArray(line.querySelectorAll(".brand__letter")),
      ink: line.querySelector(".brand__fill--ink"),
    };
  }
  const sr = line.querySelector(".brand__sr");
  const text = (sr?.textContent || line.textContent || "").trim();
  line.querySelectorAll(".brand__fill, .brand__letter, .brand__letters").forEach((n) => n.remove());

  const row = document.createElement("span");
  row.className = "brand__letters";
  row.setAttribute("aria-hidden", "true");

  const letters = [];
  [...text].forEach((ch) => {
    const letter = document.createElement("span");
    letter.className = "brand__letter";
    letter.textContent = ch === " " ? "\u00A0" : ch;
    row.appendChild(letter);
    letters.push(letter);
  });

  const ink = document.createElement("span");
  ink.className = "brand__fill brand__fill--ink";
  ink.setAttribute("aria-hidden", "true");
  ink.textContent = text;

  if (sr) {
    line.insertBefore(row, sr);
    line.insertBefore(ink, sr);
  } else {
    const hidden = document.createElement("span");
    hidden.className = "brand__sr";
    hidden.textContent = text;
    line.appendChild(row);
    line.appendChild(ink);
    line.appendChild(hidden);
  }
  line.dataset.letters = "1";
  return { letters, ink };
}

/* ——— Scroll lock until restaurant reveal ——— */
let scrollLocked = false;
let lockedScrollY = 0;

function preventScroll(e) {
  if (!scrollLocked) return;
  e.preventDefault();
}

function lockScroll() {
  if (scrollLocked) return;
  scrollLocked = true;
  lockedScrollY = window.scrollY || window.pageYOffset;
  document.documentElement.classList.add("scroll-locked");
  document.body.classList.add("scroll-locked");
  document.body.style.top = `-${lockedScrollY}px`;
  window.addEventListener("wheel", preventScroll, { passive: false });
  window.addEventListener("touchmove", preventScroll, { passive: false });
}

function unlockScroll() {
  if (!scrollLocked) return;
  scrollLocked = false;
  document.documentElement.classList.remove("scroll-locked");
  document.body.classList.remove("scroll-locked");
  document.body.style.top = "";
  window.removeEventListener("wheel", preventScroll);
  window.removeEventListener("touchmove", preventScroll);
  window.scrollTo(0, lockedScrollY);
}

/* ——— Dramatic hero entrance ——— */
function playHeroReveal() {
  const merry = document.querySelector(".hero__intro-line--merry");
  const awaits = document.querySelector(".hero__intro-line--awaits");
  const brand = document.querySelector(".brand");
  const omakase = document.querySelector(".brand__line--omakase");
  const yume = document.querySelector(".brand__line--yume");
  const plate = document.querySelector(".hero__plate");
  const awards = document.querySelector(".awards-block");

  const bits = [merry, awaits, brand, plate, awards].filter(Boolean);

  const omakaseParts = splitBrandLetters(omakase);
  const yumeParts = splitBrandLetters(yume);
  const omakaseLetters = omakaseParts.letters;
  const yumeLetters = yumeParts.letters;
  const brandLetters = [...omakaseLetters, ...yumeLetters];
  const inkFills = [omakaseParts.ink, yumeParts.ink].filter(Boolean);

  if (reduceMotion) {
    gsap.set(bits, { autoAlpha: 1, y: 0, filter: "none" });
    gsap.set(brandLetters, { autoAlpha: 1, filter: "none" });
    inkFills.forEach((el) => el.style.setProperty("--wipe", "125%"));
    unlockScroll();
    return;
  }

  lockScroll();

  const merryWords = splitWords(merry);
  const awaitsWords = splitWords(awaits);

  // Fit brand to final size BEFORE animating — no scale settle / chop
  fitBrandLines();

  // Parents must be visible or Safari keeps word children clipped/hidden
  gsap.set([merry, awaits].filter(Boolean), { autoAlpha: 1, visibility: "visible" });
  gsap.set([...merryWords, ...awaitsWords], {
    autoAlpha: 0,
    y: 8,
    filter: "blur(5px)",
  });
  // Letter Reveal: fade + blur only (no positional displace)
  gsap.set(brandLetters, {
    autoAlpha: 0,
    filter: `blur(${LETTER_REVEAL_BLUR}px)`,
  });
  gsap.set([omakase, yume].filter(Boolean), { autoAlpha: 1, y: 0, filter: "none" });
  gsap.set(inkFills, { "--wipe": "-25%" });
  // Keep xPercent:-50 so GSAP doesn't fight CSS translateX(-50%) centering
  gsap.set(plate, { autoAlpha: 0, xPercent: -50, x: 0 });
  gsap.set(awards, { autoAlpha: 0, y: 22, filter: "blur(5px)" });

  const tl = gsap.timeline({
    defaults: { ease: "power3.out" },
    delay: 0.25,
  });

  // 1) Merry Christmas… word by word
  tl.to(merryWords, {
    autoAlpha: 1,
    y: 0,
    filter: "blur(0px)",
    duration: 0.85,
    stagger: 0.22,
    ease: "sine.out",
  });

  // Pause to let it land
  tl.to({}, { duration: 0.7 });

  // 2) …awaits at — word by word
  tl.to(awaitsWords, {
    autoAlpha: 1,
    y: 0,
    filter: "blur(0px)",
    duration: 0.8,
    stagger: 0.18,
    ease: "sine.out",
  });

  // Beat before the big brand moment
  tl.to({}, { duration: 0.65 });

  // Unlock scroll once the restaurant name starts revealing
  tl.add(() => unlockScroll(), "brand");

  // 3) Letters reveal L→R (fade + blur only)
  tl.to(
    omakaseLetters,
    {
      autoAlpha: 1,
      filter: "blur(0px)",
      duration: 0.7,
      ease: "power3.out",
      stagger: { each: 0.045, from: "start" },
    },
    "brand"
  );
  tl.to(
    yumeLetters,
    {
      autoAlpha: 1,
      filter: "blur(0px)",
      duration: 0.7,
      ease: "power3.out",
      stagger: { each: 0.05, from: "start" },
    },
    "brand+=0.2"
  );
  tl.to(
    plate,
    {
      autoAlpha: 1,
      xPercent: -50,
      duration: 1.25,
      ease: "power3.out",
    },
    "brand+=0.28"
  );
  tl.to(
    awards,
    {
      autoAlpha: 1,
      y: 0,
      filter: "blur(0px)",
      duration: 1,
      ease: "power3.out",
    },
    "brand+=0.55"
  );

  // Soft wipe red → ink across each whole word
  tl.to(
    inkFills,
    {
      "--wipe": "125%",
      duration: 1.35,
      ease: "power2.inOut",
      stagger: 0.12,
    },
    "brand+=0.4"
  );

  // Confetti once the red brand has landed
  tl.add(() => burstConfetti(), "brand+=0.85");
}

/* ——— Confetti burst from brand, then fall ——— */
function burstConfetti() {
  if (reduceMotion) return;

  const canvas = document.createElement("canvas");
  canvas.className = "confetti-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const resize = () => {
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  // Origin: brand / hero stage center (fallback: upper-mid viewport)
  const brand = document.querySelector(".brand");
  const origin = brand?.getBoundingClientRect();
  const ox = origin ? origin.left + origin.width / 2 : window.innerWidth / 2;
  const oy = origin ? origin.top + origin.height * 0.45 : window.innerHeight * 0.28;

  const colors = ["#c4122e", "#bd2333", "#14110e", "#f0e8d6", "#e8c56b", "#9a9286", "#ffffff"];
  const count = Math.min(180, Math.floor(80 + window.innerWidth / 2.2));

  const pieces = Array.from({ length: count }, () => {
    const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7; // mostly upward / out
    const spread = (Math.random() - 0.5) * 1.1;
    const a = angle + spread;
    const speed = 380 + Math.random() * 520;
    const w = 5 + Math.random() * 8;
    return {
      x: ox + (Math.random() - 0.5) * 24,
      y: oy + (Math.random() - 0.5) * 16,
      w,
      h: 3 + Math.random() * 5,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      rot: Math.random() * Math.PI * 2,
      vr: -10 + Math.random() * 20,
      color: colors[(Math.random() * colors.length) | 0],
      alpha: 1,
      life: 2.2 + Math.random() * 1.4,
      age: 0,
      drag: 0.55 + Math.random() * 0.35,
    };
  });

  // Second pop slightly delayed for a fuller burst
  const lateCount = Math.floor(count * 0.35);
  for (let i = 0; i < lateCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 220 + Math.random() * 380;
    pieces.push({
      x: ox,
      y: oy,
      w: 4 + Math.random() * 6,
      h: 3 + Math.random() * 4,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 120,
      rot: Math.random() * Math.PI * 2,
      vr: -8 + Math.random() * 16,
      color: colors[(Math.random() * colors.length) | 0],
      alpha: 1,
      life: 1.8 + Math.random() * 1.2,
      age: -0.08 - Math.random() * 0.12, // start slightly later
      drag: 0.6 + Math.random() * 0.3,
    });
  }

  let last = performance.now();
  let alive = true;

  const onResize = () => resize();
  window.addEventListener("resize", onResize);

  const frame = (now) => {
    if (!alive) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    let any = false;
    pieces.forEach((p) => {
      p.age += dt;
      if (p.age < 0) {
        any = true;
        return;
      }
      if (p.age > p.life) {
        p.alpha = 0;
        return;
      }
      any = true;
      p.vy += 980 * dt * 0.55; // gravity
      p.vx *= Math.exp(-p.drag * dt);
      p.vy *= Math.exp(-p.drag * 0.35 * dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      const t = p.age / p.life;
      p.alpha = t < 0.12 ? t / 0.12 : Math.max(0, 1 - (t - 0.12) / 0.88);

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });

    if (any) {
      requestAnimationFrame(frame);
    } else {
      alive = false;
      window.removeEventListener("resize", onResize);
      canvas.remove();
    }
  };

  requestAnimationFrame(frame);
}

/* ——— Boot ——— */
buildCalendarLinks();
initGiftAnimations();
