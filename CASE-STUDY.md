# Sorrel Court: case study

**Live:** https://yuki638.github.io/listing-microsite/
**Code:** https://github.com/Yuki638/listing-microsite

A Yuki Works showcase project. It was built to show what AI listing films look like when a whole website is built around them. It is not client work, and it has no users or results to report yet. The flat is fictional: Sorrel Court, Flat 3B, 14 Lantern Row, Larchfield does not exist, and the page says so in the hero, under the first heading, beside the form and in the footer.

## The problem

A portal listing shows a rental as a grid of photos and a block of text. Short AI films made from listing photos (with Google Flow, for example) show the light, the space and the way the rooms connect much better. On most listing pages, though, they end up as one more thumbnail in the gallery. A single property with a strong set of films can have its own page that walks a visitor through it in the order of a real viewing and ends with one clear way to ask for one.

## What it does

1. **Opens on a film.** The building at dusk fills the first screen, with the headline, one line about the flat and two actions: arrange a viewing, or walk through the rooms.
2. **Walks through the rooms.** The living room, kitchen, bedroom, bathroom and balcony each get a film (the bathroom has a still photo only, and says so) with a short paragraph. On a wide screen, a room index with floor areas stays pinned on the left and marks the room in view.
3. **Gives the details.** A ruled table lists each room's floor area (64 m² inside in all, plus a 7 m² balcony), then the terms: rent, deposit, availability, tenancy, furnishing and pets. A line above the table says every figure belongs to a fictional flat.
4. **Takes an enquiry, honestly.** The last section shows the address, viewing hours and a form with name, email, a choice of slot and an optional message. It checks the fields, then says "Nothing was sent", because the form has no inbox behind it. It makes no network request.

## How it's built

- **Astro, static.** One page, no framework components. Astro's image pipeline makes the posters (WebP) and the responsive AVIF and WebP stills. The HTML, with its CSS inlined, is about 38 kB.
- **Films.** Each film is an H.264 MP4 and a VP9 WebM, 1280 px wide, 5 to 8 seconds, under 2 MB each. Every `<video>` has `preload="none"` and a poster. An IntersectionObserver plays a film when a third of it is on screen and pauses it when it leaves or the tab is hidden. Each film has a visible Play/Pause button. With JavaScript off, the videos keep their native controls and posters.
- **Motion.** GSAP with ScrollTrigger drives the pinned room index and a short scrubbed fade on each room's picture, and Lenis smooths scrolling with a mouse or trackpad. Phones keep native scrolling. These libraries (136 kB) load as a separate chunk on the visitor's first scroll, wheel, touch or key press. The first load runs only a 4.6 kB script for the films, in-page links and the form. Under `prefers-reduced-motion`, nothing plays by itself, Lenis is off and there are no fades.
- **Design.** The design came from the Hallmark design skill with its "Hedgerow" theme: a deep leaf-green ground, cream type, Prata headings over Manrope (both self-hosted through Fontsource and preloaded) and one chartreuse accent. The enquiry sits on a cream band. Square photos, pill buttons and no decoration beyond hairline rules.
- **Accessibility.** The page has a skip link, labelled landmarks, visible focus rings on every control, and in-page links that move keyboard focus to their target. The film buttons are real buttons, and each film has a text description. The form reports errors in a live region and moves focus to the first problem. The table has proper row and column headers.

**Stack:** Astro 7, GSAP 3 with ScrollTrigger, Lenis, Fontsource (Prata, Manrope), Node's test runner, GitHub Actions and GitHub Pages.

## How it was checked

- **PageSpeed Insights** on the live URL (Lighthouse 13.7.0, 9 December 2026). Mobile (emulated Moto G Power, slow 4G): performance 100, accessibility 100, best practices 100, SEO 100. FCP 0.8 s, LCP 1.9 s, TBT 0 ms, CLS 0.001. Desktop: 100, 100, 100, 100, with LCP 0.4 s and CLS 0.001.
- **Lighthouse CLI** (13.7.0) on the same live URL from the development PC, which was busy with other work. Accessibility, best practices and SEO scored 100 on every run. Mobile performance scored 85 to 89 across three runs, with simulated blocking time of 400 to 560 ms, against PageSpeed's 100. Desktop scored 100 on both runs. The gap comes from the slower local CPU, which Lighthouse's simulation multiplies.
- **Behaviour,** scripted in headless Chrome against the live site. The hero film plays on load, and room films stay unloaded until they are scrolled to. Films pause when scrolled away, and the pause button works. All five films load and play, and every one of the 46 image, film, font and script URLs in the page returns 200. The room index marks the room in view. Reduced motion plays nothing. The form sends no request on submit. There is no horizontal scroll at 320, 375, 768, 1280 or 1920 px wide. With JavaScript off, all the text, posters and native video controls are there.
- **Viewports** were checked by eye at 375, 768, 1280 × 800 and 1920 in a browser.
- **Hallmark's sloplint** (static and rendered at 375, 1280, 1440 and 1920) reports 0 failures and 0 warnings on the live page. One check was dismissed on the record: 81 words on one screen against a budget of about 80, where the form meets the footer's fictional-property notice.
- **Unit tests** (Node's test runner, in CI) cover the form check's order of errors and confirm that the notice never claims a send.

## Honest limitations

- **Everything about the property is invented,** including the address, the rent (£1,850 a month), the floor areas and the terms. The photos are AI-generated stills and the films were made from them. Some frames carry a small AI sparkle mark in one corner, which was left in.
- **The bathroom has no film,** only a still.
- **The form is a demo.** A real listing would need an endpoint (an agent's CRM or an email service) and a privacy notice.
- **The room index highlights after the first scroll,** because the scroll libraries load on first interaction.
- **Tested in Chrome only** (desktop, headless, and an emulated phone). Safari would play the MP4 versions, but it has not been checked on a real iPhone or Mac.
- **The films total about 6 MB (MP4) or 5.4 MB (WebM),** loaded only as each one is played. A visitor who scrolls the whole page on mobile data downloads all of them.

## Screenshots

- `shots/cover.jpg`: the room story on desktop beside the phone hero.
- `shots/1-hero.jpg`: the hero film of the building at dusk with the headline and actions.
- `shots/2-room-story.jpg`: the pinned room index beside the kitchen film.
- `shots/3-details.jpg`: the room-by-room floor area table.
- `shots/4-mobile.jpg`: the hero on a phone, 390 px wide.

---

Made by Yuki Works
