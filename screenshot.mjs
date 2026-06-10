// Screenshot helper for the scroll-driven site.
// Usage:
//   node screenshot.mjs <url> [scrollFraction 0..1] [label]
// Examples:
//   node screenshot.mjs http://localhost:3100/ 0    hero
//   node screenshot.mjs http://localhost:3100/ 0.45 whitening
import puppeteer from "puppeteer-core";
import { readdirSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const OUT_DIR = "temporary screenshots";

const url = process.argv[2] || "http://localhost:3100/";
const frac = Math.max(0, Math.min(1, parseFloat(process.argv[3] ?? "0")));
const label = process.argv[4] ? `-${process.argv[4]}` : "";
// optional viewport via env: VP=390x844 (mobile). default desktop 1440x900
const [VW, VH] = (process.env.VP || "1440x900").split("x").map(Number);

mkdirSync(OUT_DIR, { recursive: true });

// auto-increment screenshot-N
let n = 1;
try {
  const nums = readdirSync(OUT_DIR)
    .map((f) => /^screenshot-(\d+)/.exec(f))
    .filter(Boolean)
    .map((m) => parseInt(m[1], 10));
  if (nums.length) n = Math.max(...nums) + 1;
} catch {}
const outPath = join(OUT_DIR, `screenshot-${n}${label}.png`);

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "new",
  args: ["--no-sandbox", "--disable-gpu", `--window-size=${VW},${VH}`, "--hide-scrollbars"],
  defaultViewport: { width: VW, height: VH, deviceScaleFactor: 1 },
});

const page = await browser.newPage();
await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });

// wait for the loader to finish (frames preloaded + Lenis ready)
await page.waitForFunction(() => {
  const l = document.getElementById("loader");
  return window.__lenis && l && l.classList.contains("hidden");
}, { timeout: 60000 }).catch(() => {});

// drive scroll to the requested fraction of the scrollable height
await page.evaluate(async (f) => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const target = max * f;
  if (window.__lenis) {
    window.__lenis.scrollTo(target, { immediate: true, force: true });
  } else {
    window.scrollTo(0, target);
  }
  // let ScrollTrigger + canvas + timelines settle
  await new Promise((r) => setTimeout(r, 1200));
}, frac);

await page.screenshot({ path: outPath });
await browser.close();
console.log("Saved", outPath);
