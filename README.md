# Sorrel Court: a listing microsite

A cinematic one-page website for one rental flat, led by its AI listing films: the building at dusk, then the living room, kitchen, bedroom, bathroom and balcony, the floor areas and terms, and one enquiry form.

**Live demo:** https://yuki638.github.io/listing-microsite/

![Sorrel Court: the hero film of the building at dusk](shots/1-hero.jpg)

Case study: [CASE-STUDY.md](CASE-STUDY.md)

**The property is fictional.** Sorrel Court, Flat 3B, 14 Lantern Row, Larchfield does not exist. The photos are AI-generated stills and the films were made from them with Google Flow. The enquiry form sends nothing: on submit it says so.

## Develop

```bash
npm install
npm run dev      # http://localhost:4321/listing-microsite/
npm test         # enquiry form checks
npm run build    # static site in dist/
```

Stack: Astro (static), GSAP with ScrollTrigger, Lenis, self-hosted Prata and Manrope (Fontsource), GitHub Actions and GitHub Pages.

---

A Yuki Works showcase project, not client work. Made by Yuki Works.
