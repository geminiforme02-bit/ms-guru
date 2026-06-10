# Gurung Dental Studio — Website

A premium, scroll-driven landing page for **Gurung Dental Studio** (Dr. Deepa Gurung · [@ms.gurunq](https://www.instagram.com/ms.gurunq/)).

As you scroll, an animated brushing-tooth video plays frame-by-frame on a canvas while the
clinic's services reveal with choreographed GSAP animations. Built with vanilla
HTML/CSS/JS + Lenis smooth scroll + GSAP ScrollTrigger (no bundler).

## Features

- **Scroll-driven video** — 240 frames of the brushing animation bound to scroll position
- **Floating dental icons** in the hero (tooth, sparkle, brush, floss, leaf, shield)
- **Choreographed reveals** — each section enters with a different animation (fade, slide, scale, rotate, clip)
- **Horizontal marquee**, **animated stat counters**, **circle-wipe hero reveal**
- **Clean clinical teal / mint** brand, paired Fraunces + Manrope typography
- Fully **responsive** (mobile collapses side-aligned text to frosted cards)

## Run locally

```bash
node serve.mjs 3100      # serves at http://localhost:3100
```

Must be served over HTTP (frames will not load from `file://`).

## Sections

Hero → Approach → Cleaning & checkups → Whitening → Braces & aligners →
Implants & crowns → About Dr. Gurung → Stats → Booking / Contact.

## ⚠️ Placeholders to replace

Search `index.html` and update the real details:

| Placeholder | Where |
|---|---|
| `+977 0000-000000` / `tel:+9770000000000` | CTA call button |
| `Your Street, Your City` | CTA "Find us" line |
| `Sun–Fri, 9:00–18:00` | Opening hours |
| Stat values (`12+`, `8000+`, `4.9★`, `98%`) | Stats section — set to real numbers |

## Project structure

```
index.html          # markup + SVG icon sprite
css/style.css       # brand + layout + animations
js/app.js           # Lenis, canvas frame renderer, section choreography
frames/             # 240 webp frames extracted from the source video
serve.mjs           # tiny static dev server
screenshot.mjs      # puppeteer screenshot helper (dev only)
```

## Deploy (GitHub Pages)

Settings → Pages → Deploy from branch → `main` / root. The site is fully static.
