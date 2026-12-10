# Sorrel Court: a listing microsite

A one-page walk-through of one rental flat, drawn as an architectural sheet. The floor plan draws itself, then lights each room in turn as you scroll, from first light in the bedroom to sunset on the balcony, while the sun crosses the plan and each room's AI listing film opens out of its frame. Then the schedule of accommodation, and a viewing request set as a drawing's title block.

**Live demo:** https://yuki638.github.io/listing-microsite/

![Sorrel Court: the floor plan beside the room films](case/cover.jpg)

Case study: [case/CASE-STUDY.md](case/CASE-STUDY.md). References: [REFERENCES.md](REFERENCES.md).

**The property is fictional.** Sorrel Court, Flat 3B, 14 Lantern Row, Larchfield does not exist. The photos are AI-generated stills and the films were made from them with Google Flow. The enquiry form sends nothing: on submit it says so.

## Develop

```bash
npm install
npm run dev      # http://localhost:4321/listing-microsite/
npm test         # enquiry form checks
npm run build    # static site in dist/
```

Stack: Astro (static), an inline SVG plan, CSS scroll-driven animations, Lenis, self-hosted Newsreader and Geist Mono (Fontsource), GitHub Actions and GitHub Pages.

---

A Yuki Works showcase project, not client work. Made by Yuki Works.
