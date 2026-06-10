/* ============================================================
   Gurung Dental Studio — scroll engine
   Lenis + GSAP ScrollTrigger + canvas frame playback
   ============================================================ */

const FRAME_COUNT = 240;
const FRAME_PATH = (i) => `frames/frame_${String(i + 1).padStart(4, "0")}.webp`;
const FRAME_SPEED = 2.0;      // product animation finishes ~50% scroll
const IMAGE_SCALE = 0.86;     // padded cover sweet spot
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d", { alpha: false });
const canvasWrap = document.querySelector(".canvas-wrap");
const heroSection = document.querySelector(".hero-standalone");
const scrollContainer = document.getElementById("scroll-container");
const header = document.querySelector(".site-header");

const frames = new Array(FRAME_COUNT);
let currentFrame = -1;
let bgColor = "#0a201c";

/* ---------------------- Canvas sizing ---------------------- */
function sizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = window.innerWidth + "px";
  canvas.style.height = window.innerHeight + "px";
  if (currentFrame >= 0) drawFrame(currentFrame);
}

/* -------------------- Background sampling -------------------- */
function sampleBgColor(img) {
  try {
    const s = document.createElement("canvas");
    s.width = s.height = 8;
    const sctx = s.getContext("2d");
    sctx.drawImage(img, 0, 0, 8, 8);
    const corners = [[0, 0], [7, 0], [0, 7], [7, 7]];
    let r = 0, g = 0, b = 0;
    for (const [x, y] of corners) {
      const d = sctx.getImageData(x, y, 1, 1).data;
      r += d[0]; g += d[1]; b += d[2];
    }
    r = Math.round(r / 4); g = Math.round(g / 4); b = Math.round(b / 4);
    bgColor = `rgb(${r},${g},${b})`;
  } catch { /* keep previous */ }
}

/* ------------------------ Draw frame ------------------------ */
function drawFrame(index) {
  const img = frames[index];
  if (!img) return;
  const cw = canvas.width, ch = canvas.height;
  const iw = img.naturalWidth, ih = img.naturalHeight;
  const scale = Math.max(cw / iw, ch / ih) * IMAGE_SCALE;
  const dw = iw * scale, dh = ih * scale;
  const dx = (cw - dw) / 2, dy = (ch - dh) / 2;
  if (index % 20 === 0) sampleBgColor(img);
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, cw, ch);
  ctx.drawImage(img, dx, dy, dw, dh);
}

/* ----------------------- Preloader -------------------------- */
const loader = document.getElementById("loader");
const loaderFill = document.getElementById("loader-bar-fill");
const loaderPercent = document.getElementById("loader-percent");

function loadFrame(i) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { frames[i] = img; resolve(); };
    img.onerror = () => resolve();
    img.src = FRAME_PATH(i);
  });
}

async function preload() {
  let loaded = 0;
  const update = () => {
    loaded++;
    const pct = Math.round((loaded / FRAME_COUNT) * 100);
    loaderFill.style.width = pct + "%";
    loaderPercent.textContent = pct + "%";
  };

  // Phase 1: first 12 frames for instant first paint
  const head = 12;
  for (let i = 0; i < head; i++) { await loadFrame(i); update(); }
  drawFrame(0);
  currentFrame = 0;

  // Phase 2: remaining frames, batched
  const batch = 16;
  for (let start = head; start < FRAME_COUNT; start += batch) {
    const end = Math.min(start + batch, FRAME_COUNT);
    const jobs = [];
    for (let i = start; i < end; i++) jobs.push(loadFrame(i).then(update));
    await Promise.all(jobs);
  }

  loader.classList.add("hidden");
  init();
}

/* ===================== Main init ===================== */
function init() {
  /* ---- Lenis smooth scroll ---- */
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  window.__lenis = lenis; // exposed for screenshot/automation tooling

  // anchor links -> lenis
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length > 1) { e.preventDefault(); lenis.scrollTo(id, { offset: 0 }); }
    });
  });

  sizeCanvas();
  window.addEventListener("resize", sizeCanvas);

  buildFloatingIcons();
  positionSections();
  initHeroTransition();
  initFrameBinding();
  initDarkOverlay(0.84);
  initMarquee();
  initSectionAnimations();
  initCounters();
  initHeader();

  ScrollTrigger.refresh();
}

/* ---------------- Floating decorative icons ---------------- */
function buildFloatingIcons() {
  const wrap = document.getElementById("floating-icons");
  const icons = ["icon-tooth", "icon-sparkle", "icon-brush", "icon-floss", "icon-leaf", "icon-shield"];
  const specs = [
    { x: 8,  y: 18, size: 54, dur: 15, delay: 0,   rot: -8 },
    { x: 86, y: 24, size: 40, dur: 18, delay: 1.2, rot: 10 },
    { x: 74, y: 70, size: 64, dur: 13, delay: .6,  rot: 6 },
    { x: 16, y: 76, size: 44, dur: 17, delay: 2,   rot: -12 },
    { x: 50, y: 12, size: 34, dur: 20, delay: .3,  rot: 4 },
    { x: 92, y: 60, size: 38, dur: 16, delay: 1.6, rot: -6 },
    { x: 38, y: 84, size: 30, dur: 19, delay: 2.4, rot: 8 },
    { x: 60, y: 40, size: 48, dur: 14, delay: .9,  rot: -10 },
  ];
  specs.forEach((s, i) => {
    const el = document.createElement("div");
    el.className = "float-icon";
    el.style.left = s.x + "vw";
    el.style.top = s.y + "vh";
    el.style.width = s.size + "px";
    el.style.height = s.size + "px";
    el.style.setProperty("--dur", s.dur + "s");
    el.style.setProperty("--delay", s.delay + "s");
    el.style.setProperty("--rot", s.rot + "deg");
    el.dataset.depth = (0.15 + (i % 4) * 0.12).toFixed(2);
    el.innerHTML = `<svg viewBox="0 0 32 32"><use href="#${icons[i % icons.length]}"></use></svg>`;
    wrap.appendChild(el);
  });

  // scroll: drift the whole layer up + fade out (per-icon CSS drift stays intact)
  ScrollTrigger.create({
    trigger: scrollContainer,
    start: "top top",
    end: "bottom bottom",
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;
      wrap.style.transform = reduceMotion ? "none" : `translateY(${-p * 260}px)`;
      wrap.style.opacity = p > 0.05 ? Math.max(0, 1 - (p - 0.05) * 8) : 1;
    },
  });
}

/* --------------- Absolute section positioning --------------- */
function positionSections() {
  document.querySelectorAll(".scroll-section").forEach((sec) => {
    const enter = parseFloat(sec.dataset.enter);
    const leave = parseFloat(sec.dataset.leave);
    const mid = (enter + leave) / 2;
    sec.style.top = mid + "%";
  });
}

/* ------------------ Circle-wipe hero reveal ------------------ */
function initHeroTransition() {
  ScrollTrigger.create({
    trigger: scrollContainer,
    start: "top top",
    end: "bottom bottom",
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;
      heroSection.style.opacity = Math.max(0, 1 - p * 14);
      heroSection.style.pointerEvents = p > 0.05 ? "none" : "auto";
      const wipe = Math.min(1, Math.max(0, (p - 0.008) / 0.06));
      const radius = wipe * 80;
      canvasWrap.style.clipPath = `circle(${radius}% at 50% 50%)`;
    },
  });
}

/* ------------------- Frame-to-scroll binding ------------------- */
function initFrameBinding() {
  ScrollTrigger.create({
    trigger: scrollContainer,
    start: "top top",
    end: "bottom bottom",
    scrub: true,
    onUpdate: (self) => {
      const accel = Math.min(self.progress * FRAME_SPEED, 1);
      const index = Math.min(Math.floor(accel * FRAME_COUNT), FRAME_COUNT - 1);
      if (index !== currentFrame) {
        currentFrame = index;
        requestAnimationFrame(() => drawFrame(currentFrame));
      }
    },
  });
}

/* ----------------------- Dark overlay ----------------------- */
function initDarkOverlay(enter) {
  const overlay = document.getElementById("dark-overlay");
  const fade = 0.04;
  ScrollTrigger.create({
    trigger: scrollContainer,
    start: "top top",
    end: "bottom bottom",
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;
      let opacity = 0;
      if (p >= enter - fade && p < enter) opacity = ((p - (enter - fade)) / fade) * 0.92;
      else if (p >= enter) opacity = 0.92;
      overlay.style.opacity = opacity;
    },
  });
}

/* ------------------------- Marquee ------------------------- */
function initMarquee() {
  document.querySelectorAll(".marquee-wrap").forEach((el) => {
    const speed = parseFloat(el.dataset.scrollSpeed) || -22;
    gsap.to(el.querySelector(".marquee-text"), {
      xPercent: speed,
      ease: "none",
      scrollTrigger: { trigger: scrollContainer, start: "top top", end: "bottom bottom", scrub: true },
    });
    // fade marquee in/out over a mid-scroll window
    ScrollTrigger.create({
      trigger: scrollContainer,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        let o = 0;
        if (p > 0.1 && p < 0.8) o = Math.min(1, (p - 0.1) * 6, (0.8 - p) * 6);
        el.style.opacity = Math.max(0, o);
      },
    });
  });
}

/* ------------------- Section animation system ------------------- */
function buildTimeline(section) {
  const type = section.dataset.animation;
  const children = section.querySelectorAll(
    ".section-label, .section-heading, .section-body, .cta-actions, .cta-meta, .stat"
  );
  const tl = gsap.timeline({ paused: true });
  switch (type) {
    case "fade-up":
      tl.from(children, { y: 50, opacity: 0, stagger: 0.12, duration: 0.9, ease: "power3.out" }); break;
    case "slide-left":
      tl.from(children, { x: -80, opacity: 0, stagger: 0.14, duration: 0.9, ease: "power3.out" }); break;
    case "slide-right":
      tl.from(children, { x: 80, opacity: 0, stagger: 0.14, duration: 0.9, ease: "power3.out" }); break;
    case "scale-up":
      tl.from(children, { scale: 0.85, opacity: 0, stagger: 0.12, duration: 1.0, ease: "power2.out" }); break;
    case "rotate-in":
      tl.from(children, { y: 40, rotation: 3, opacity: 0, stagger: 0.1, duration: 0.9, ease: "power3.out" }); break;
    case "stagger-up":
      tl.from(children, { y: 60, opacity: 0, stagger: 0.15, duration: 0.8, ease: "power3.out" }); break;
    case "clip-reveal":
      tl.from(children, { clipPath: "inset(100% 0 0 0)", opacity: 0, stagger: 0.15, duration: 1.2, ease: "power4.inOut" }); break;
    default:
      tl.from(children, { y: 40, opacity: 0, stagger: 0.12, duration: 0.9, ease: "power3.out" });
  }
  return tl;
}

function initSectionAnimations() {
  document.querySelectorAll(".scroll-section").forEach((section) => {
    const enter = parseFloat(section.dataset.enter) / 100;
    const leave = parseFloat(section.dataset.leave) / 100;
    const persist = section.dataset.persist === "true";
    const tl = buildTimeline(section);
    let played = false;

    ScrollTrigger.create({
      trigger: scrollContainer,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        const active = p >= enter - 0.03 && (persist ? true : p <= leave + 0.03);
        if (active && !played) { played = true; tl.play(); }
        else if (!active && played) { played = false; tl.reverse(); }
      },
    });
  });
}

/* ----------------------- Counters ----------------------- */
function initCounters() {
  document.querySelectorAll(".stat-number").forEach((el) => {
    const target = parseFloat(el.dataset.value);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const obj = { v: 0 };
    // fire the count-up once scroll progress reaches the stats window (~0.85)
    ScrollTrigger.create({
      trigger: scrollContainer,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        if (self.progress >= 0.85 && obj.v === 0) {
          gsap.to(obj, {
            v: target, duration: 1.8, ease: "power1.out",
            onUpdate: () => {
              el.textContent = decimals === 0
                ? Math.round(obj.v).toLocaleString()
                : obj.v.toFixed(decimals);
            },
          });
        }
      },
    });
  });
}

/* ----------------------- Header state ----------------------- */
function initHeader() {
  ScrollTrigger.create({
    trigger: scrollContainer,
    start: "top top",
    end: "bottom bottom",
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;
      header.classList.toggle("scrolled", p > 0.01 || window.scrollY > 40);
      header.classList.toggle("on-dark", p >= 0.83);
    },
  });
}

/* ----------------------- Boot ----------------------- */
preload();
