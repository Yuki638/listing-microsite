# Sorrel Court: a flat walked through on its own floor plan

**Live:** https://yuki638.github.io/listing-microsite/
**Code:** https://github.com/Yuki638/listing-microsite

A Yuki Works showcase project. It is not client work, and it has no users or results to report. The flat is fictional: Sorrel Court, Flat 3B, 14 Lantern Row, Larchfield does not exist. The page says so in the masthead, on the hero, in the drawing's status line, under every film, in the viewing form and in the footer. The photos are AI-generated stills, and the films were made from them with Google Flow.

## Pitch

A rental listing laid out as an architectural drawing sheet. The floor plan draws itself, then lights each room in turn as you scroll, from first light in the bedroom to sunset on the balcony. The sun crosses the plan, and each room's film opens out of its frame.

## The problem

Portal listings show a home as a grid of photos plus a floor plan that is a PDF nobody opens. The plan is the one thing that explains how the rooms connect, and the films are the one thing that shows the light. This page puts the two together: you always know where you are in the flat, and the films play in the order of a real visit.

## What it does

1. **Opens at dusk.** The building's film fills the first screen, with the name set huge in Newsreader at display size and a one-line promise: a one-bedroom flat, walked through on its plan from dawn to dusk.
2. **Draws the plan.** On a wide screen, the plan sits beside the rooms and stays in view. It is a hand-built SVG drawn at 60 units to the metre, and its room areas match the schedule. It uses real drawing conventions: wall weights, glazing, door swings, an open-plan line, a north point and a 3 m scale bar. When it first comes into view, the walls draw themselves, then the furniture, labels and doors fade in.
3. **Walks through one day.** Five rooms in daylight order: bedroom (east, first light), bathroom, kitchen (midday), living room (afternoon), balcony (west, sunset). The room being read lights up on the plan and a blue-pencil marker moves to it. Rooms already visited keep a pale wash. A sun moves along its path south of the flat, from east to west, and a patch of light crosses the floor, warming from pale morning to amber evening. The rooms on the plan are links to their films.
4. **Opens each film out of the drawing.** Every film and still is framed like a plate in a monograph, with crop marks and a numbered caption ("Film 3, AI-generated."). On a scroll timeline, each plate opens from a small inset to full frame as it comes up.
5. **Sets the facts like print.** A typeset schedule of accommodation: room, area and notes, 64 m² inside, with the rent set once, large, and the terms below.
6. **Books the viewing as part of the story.** After the balcony at sunset, a night section headed "Come and see it in this light." Viewings run on weekday evenings, while the sun is on the balcony. The form is a drawing's title block: project, viewing hours, name, email, a choice of slot and a note. It checks the fields, then says "Nothing was sent", because the form has no inbox behind it. It makes no network request.

On a phone, the sticky plan would take half the screen, so each room carries its own key plan beside its number instead, with the room shaded, as on a construction drawing. The films run edge to edge at 4:5.

## How it's built

- **Astro, static.** One page and one small Astro component for the plan (full and key-plan variants). The HTML is 50.6 kB (12 kB gzipped) with the CSS inlined.
- **Scripts.** A 6.4 kB script handles the films, in-page links, the form and the plan. IntersectionObservers draw the plan when it comes into view and light the room crossing the middle of the screen. A passive scroll listener, batched to one update per frame, sets a `--day` value from 0 to 1 across the walk. CSS mixes the daylight colour from it, and the script moves the sun along its SVG path with `getPointAtLength`. Lenis (22 kB) loads on the first scroll, wheel, touch or key press, and smooths scrolling only with a mouse or trackpad. GSAP from the first version is gone.
- **Motion.** The plan draws with stroke-dash animation. The plates open with a CSS scroll-driven animation (`animation-timeline: view()`, behind `@supports`), so browsers without it simply show the film. Under `prefers-reduced-motion`, the plan is drawn at once, rooms still light up (that is state, not motion), nothing autoplays, and there is no smooth scrolling and no plate animation.
- **Films.** The H.264 MP4 and VP9 WebM files from the first version are unchanged. Every `<video>` has `preload="none"` and a poster. A film plays when a third of it is in view, pauses when it leaves or the tab is hidden, and has a visible Play/Pause button. With JavaScript off, the videos keep native controls, and the whole page, plan included, is there.
- **Type and colour.** Newsreader (variable, with optical sizes) for display and text, Geist Mono for the drawing's annotations, both self-hosted through Fontsource with the two latin files preloaded. Colours: drafting paper, graphite, one blue-pencil accent for "you are here", amber daylight, and night grounds for the dusk hero and the booking. The Hallmark design skill's linter steered one change: its first pass flagged cream paper, Newsreader and a clay-red accent as a stock look, so the accent became drafting-pencil blue.
- **Accessibility.** The page has a skip link and labelled landmarks. The plan is a labelled group whose rooms are named links. Every control has a visible focus ring, chosen per ground. In-page links move focus to their target. The film buttons are real buttons, and each film has a text description. The form reports errors in a live region and moves focus to the first problem. The schedule is a real table with row and column headers.

**Stack:** Astro 7, SVG, CSS scroll-driven animations, Lenis, Fontsource (Newsreader, Geist Mono), Node's test runner, GitHub Actions and GitHub Pages.

## How it was checked

All measured on 10 December 2026.

- **Lighthouse CLI 13.7.0, mobile,** three runs on the live URL: performance 99, 100 and 100; accessibility, best practices and SEO 100 on every run. LCP 1.0 to 1.2 s, TBT 10 to 140 ms, CLS 0 to 0.007.
- **Behaviour,** scripted in headless Chrome against the live site:
  - The hero film plays, and room films stay unloaded until reached.
  - Films pause out of view, the pause button works, and all five films load and play.
  - At the kitchen, the plan reads "03 Kitchen, midday", only the kitchen is lit, and `--day` is 0.48.
  - The form sends no request on submit.
  - No horizontal scroll at 375, 768, 1280 or 1920 px. At 320 px, a 1 px overflow from the masthead was fixed after this run, and the fix was checked locally.
  - With JavaScript off, the text, posters and native video controls are all there.
  - With reduced motion, nothing plays and the plan is fully drawn.
- **No console errors** at 1440 × 900 or 390 × 844.
- **Viewports** were checked by eye at 1440 and 1600 wide, at 390 on a phone, at 1600 with reduced motion, and at 375 in sloplint's full-page render.
- **Hallmark's sloplint,** static and rendered at 1280, 1440, 1920 and 375: 0 failures after the fixes. One check was dismissed on the record: about 113 words on one screen where the viewing story meets the title block, most of them form labels and the made-up-address notice. The mono labels inside the drawing are answered on the record as the drawing's annotation voice.
- **Unit tests** (Node's test runner, in CI) cover the form check's order of errors and confirm that the notice never claims a send.

## Honest limitations

- **Everything about the property is invented,** including the address, the rent (£1,850 a month), the floor areas, the terms and the plan. The plan was drawn to agree with the films and the schedule, not surveyed. Some film frames carry a small AI sparkle mark in one corner, which was left in.
- **The bathroom has no film,** only a still.
- **The form is a demo.** A real listing would need an endpoint and a privacy notice.
- **The sun is a story device,** not a solar calculation. Its path runs east, south, west, as it would in the northern hemisphere, but it is not computed for any real place or date.
- **On phones, the plan's labels are small.** The key plan beside each room carries the "where am I" job there.
- **Tested in Chrome only** (desktop, headless and an emulated phone). Scroll-driven plate animations need a browser that supports them; elsewhere the films simply appear.
- **The films total about 6 MB (MP4) or 5.4 MB (WebM),** loaded only as each one is reached.

## Case pack

- `cover.jpg`: the plan lit at the living room, afternoon light, beside its film (1600 × 1000).
- `01-hero.jpg`: the dusk hero.
- `02-plan-kitchen.jpg`: midday, kitchen lit, marker on the island.
- `03-balcony-sunset.jpg`: sunset, the sun at the west end of its path, balcony lit.
- `04-schedule.jpg`: the schedule of accommodation and the terms.
- `05-title-block.jpg`: the viewing request as a title block, partly filled in.
- `06-phone.jpg`: three phone screens: hero, a room with its key plan, the booking.
- `loop.mp4` (14 s, 1280 × 800, H.264, 1.2 MB) and `loop.jpg`: the walk from bedroom to balcony and back, recorded from the live site and played forward then reversed, so it loops seamlessly.

---

Made by Yuki Works
