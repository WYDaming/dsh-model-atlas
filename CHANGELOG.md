# Changelog

## 1.7.0

New Year badge Easter egg, preloaded audio, and plugin-owned animation control.

- **Clickable “新春” badge Easter egg**: in the festival theme, click the top “新春” badge to toggle a 22.5-second 《恭喜发财》 chorus excerpt. Visual accompaniment: the badge bounces and launches three consecutive firework bursts above it, golden dust shimmers, and dense red packets + gold ingots rain down inside the panel (about 60% packets / 40% ingots, three parallax depths, ~72 on screen at peak). Click the badge again to stop; closing the panel, switching theme or disabling interface sound stops the music and rain automatically.
- **Audio preloaded before first click**: when the festival theme is active and interface sound is on, the embedded 180 KB audio data URI is silently loaded in the background (`Audio.preload = 'auto'` + `load()`, scheduled ~80 ms after entering the theme, without calling `play()`), and playback reuses the same element to avoid a decode hitch on the first click.
- **Animation control follows the plugin setting only**: removed the `prefers-reduced-motion` fallback from both CSS and JS. Motion is now solely controlled by the plugin’s own “动画” setting, so turning off Windows “Animation effects” no longer hides the festival theme’s fireworks, gold dust and transitions.
- Updated package metadata, locale descriptions, README and release bundle. `client.js` is now ~573 KB (includes the embedded 180 KB Easter-egg audio); source remains in `source/pieces-v2/` and rebuilds the exact same bundle.
- Note: the Easter-egg audio is an excerpt of 《恭喜发财》 and all rights remain with its original rights holders; it is included as a personal festive Easter egg.

## 1.6.0

New Year festival theme, Web Audio interface sound system, and a minified production build.

- **Festival ("新春") theme**: a fourth, dedicated gilded theme button in Settings → Appearance (does not replace Auto / Light / Dark). Deep wine-plum surface with fine gold border, corner fretwork, and a small “新春” badge; the team orb becomes a red lantern with a warm glow when enabled; gold dust drifts behind the panel; opening the panel launches 1–4 cannon shells from the bottom that burst outward into fireworks on a clear-redraw Canvas 2D particle layer; clicks emit tiny sparks; selecting a model stamps a “福” seal; active tabs / effort segments / settings segments use a gold-foil selection. Disabling open/close animation degrades it to a static gold frame with no particles, and `prefers-reduced-motion` does the same.
- **Interface sound system (Web Audio)**: all sounds are synthesised at runtime with no external audio files, plus an embedded, trimmed and normalised real firework sample. Separate sound packs for the plain and festival themes; covers open/close, model selection, effort changes, favorite/unfavorite, tab switches, team toggle, buttons and popovers, with per-event debouncing and sample preloading.
- **Sound settings**: new “声音” group with a master interface-sound switch, a 0–100% volume slider that previews while dragging, and (in the festival theme) an independent “新春氛围底噪” switch for very light night wind and distant muffled firecrackers while the panel is open.
- **Minified release build**: `source/assemble.mjs` now minifies the generated bundle with esbuild (`--no-minify` for an unminified debug build) and embeds compacted CSS; readable source stays in `source/pieces-v2/`. `client.js` is a single-line ~321 KB bundle.
- Updated package metadata, locale descriptions and README (including CC BY 4.0 attribution for the “Loud Firework Explosion Sound Effect” sample from Free Sounds Library).

## 1.5.2

Pure performance pass — no visual or feel changes.

- External scroll / window-resize repositioning is coalesced into one rAF per frame, and skipped entirely when the panel's computed position hasn't changed (no redundant state updates / re-renders).
- Model rows are split into a `React.memo` `ModelRow`; typing in search only re-renders rows whose props actually changed.
- Startup probe-health warmup moved to `requestIdleCallback` so it never competes with first paint, while keeping the trigger's health dot.

## 1.5.1

Pure performance pass — no visual or feel changes.

- Pointer-follow glass reflection and team-orb magnetism now read/write at most once per animation frame inside rAF (no layout reads per `mousemove`).
- Sliding-indicator resize re-measurement is merged into rAF too.
- `.ma-panel` gets `contain: layout style` to isolate layout/style recalc.

## 1.5.0

Fix the stutter + make motion actually visible.

- Removed the globally registered inherited `@property --ma-gx/--ma-gy` (it added two inherited custom properties to every style recalculation on the page).
- Pointer-follow reflection is now an independent 340px composited glow (CSS `transform: translate3d` + transition) instead of rewriting panel variables and repainting gradients. No per-frame GPU sampling, no `backdrop-filter`.
- Moderately strengthened panel open/close, row stagger, view dip, sliding indicator (overshoot), press spring, team-orb magnetism and reflection brightness so every effect is perceptible in real use.

## 1.4.0

All motion is now switchable.

- New "Motion details" settings group: profile selector **All / Lite / Custom / Off** plus 10 individual toggles (exit animation, origin-aware popups, sliding indicator, FLIP shared element, list stagger, view transition, glass reflection follow, orb magnetism, press spring, micro feedback).
- "Open/close animation = Off" still acts as the master switch; `prefers-reduced-motion` always disables everything.

## 1.3.0

Paired, full-coverage motion.

- **Paired enter/exit**: panel, source menu, row menu, team confirm bubble, toast and view switches all get faster exit animations; an opening panel can interrupt the exit losslessly.
- **Origin-aware popups**: source menu grows from its chip, row menu from "⋯", team confirm from the orb, main panel from the trigger.
- **Sliding indicators** on tabs, settings segmented controls and the reasoning-effort bar.
- **FLIP shared element** from model row into the shrunk effort card and back.
- **Pointer-follow glass reflection**, **magnetic team orb**, **spring press**, **micro feedback** (check-draw, star bounce, probe ripple, toast icon).
- Only `transform` / `opacity` / `scale` are animated; everything is off under "Off" and `prefers-reduced-motion`.

## 1.2.1

- Stronger pseudo-frosted glass: top ambient reflection band, bottom edge highlight, diagonal sheen on popovers, four-side inner borders (bright top/left, dark right/bottom), deeper gradients and more visible grain; search field, segmented track and active pill inherit the glass inner edges.

## 1.2.0

Pseudo-frosted glass in four levels (Off / Light / Medium / Heavy), separate palettes for light and dark themes, applied consistently to the main panel and every overlay.

- Pure CSS static layers: multi-stop gradients + tiled SVG noise + 1px inner strokes. **No `backdrop-filter`** — zero per-frame GPU sampling cost.
- Adjustable in Settings → Appearance → Glass quality.

## 1.1.0

- **Group by connection source**: Free models / WorkBuddy / Channel accounts / My API, with vendor sub-groups inside; row menu → "Change source category" lets you override any model (stored locally, restore auto detection anytime).
- **Model-vendor brand icons** restored: model rows, effort-stage header and the external trigger show the *model vendor's* mark (e.g. Claude inside WorkBuddy shows Anthropic), on a soft white rounded plate for both themes; unknown vendors fall back to a colored initial tile.
- **Pick model, then pick reasoning effort**: picking a model with ≥2 effort levels no longer submits immediately — the list folds away and the panel shrinks (~180ms height transition) into a compact card with brand icon + model name + "choose reasoning effort", leaving only the segmented effort bar and team-collaboration orb. Submitting happens on effort click; Esc / click-outside / trigger cancels; back arrow returns to the list. 0–1 effort models submit straight away (optional "wait even with one level").
- Source filter dropdown with two levels (category → channel); external trigger shows the vendor brand icon.

## 1.0.0

Complete rewrite — lightweight and configurable.

- Rebuilt from scratch: removed Swarm orchestration, rankings/benchmark scores, strengths & limitations, benchmark breakdowns, speed/price/value scores, model advisor, 3-model compare, detail page, folder/flat toggle and complex keyboard shortcuts.
- Fixed-size panel (Compact 620×420 / Standard 742×482 / Wide 880×560) that doesn't jump between tabs, filters, search or settings; flips and clamps within the viewport when space is tight.
- Live model list straight from the host `modelDirectories` store; search (space-separated tokens), All / Favorites / Recent tabs, source filter, "Available only" filter.
- Row menu: favorite, copy model ID, change source category, probe this model, hide model.
- Basic keyboard control (↑↓, Enter, ←→ on effort, layered Esc, Alt+M global toggle; IME-safe).
- Classic segmented reasoning-effort bar; per-model effort memory.
- Team-collaboration round button with confirm bubble when leaving a conversation with history.
- One-screen settings panel (Appearance / Display / Behavior / Data) with live preview and config JSON export/import.
- Light & dark themes; follow host `body[data-ds-dark-theme]` on Auto.
- Host module exposes only `/dsh-model-atlas/probe`; on-demand availability probing with zero background polling and zero token use for cached state.

## 0.10.0 (legacy, preserved in the v0.10.0 release)

- Last release of the previous heavy version: Swarm orchestration panel and `/swarm` routing, >12 brand folders, purple usage-feel cards, fixed-height frame, View Transition crossfade, token-frugal probing. Full assets remain available in the `v0.10.0` tag / release.