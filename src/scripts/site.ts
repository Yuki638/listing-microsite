import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { checkEnquiry, DEMO_NOTICE } from './enquiry';

gsap.registerPlugin(ScrollTrigger);
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Smooth scroll (off under reduced motion; touch keeps native scrolling) */
let lenis: Lenis | null = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

// In-page links: scroll there, then move focus so keyboard and screen reader users land in the right place.
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href')!.slice(1);
    const target = id === 'top' ? document.getElementById('main') : document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const navH = document.querySelector<HTMLElement>('.slab')?.offsetHeight ?? 0;
    if (lenis) lenis.scrollTo(id === 'top' ? 0 : target, { offset: -navH - 16 });
    else window.scrollTo({ top: id === 'top' ? 0 : target.getBoundingClientRect().top + window.scrollY - navH - 16 });
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    history.replaceState(null, '', `#${id}`);
  });
});

/* Films: preload none, play in view, pause out of view, always pausable */
document.querySelectorAll<HTMLElement>('[data-film]').forEach((fig) => {
  const video = fig.querySelector('video')!;
  const toggle = fig.querySelector<HTMLButtonElement>('[data-film-toggle]')!;
  let heldByUser = reduce; // reduced motion: nothing plays until asked
  let inView = false;
  video.removeAttribute('controls');
  toggle.hidden = false;
  const label = () => { toggle.textContent = video.paused ? 'Play film' : 'Pause film'; };
  const play = () => video.play().catch(() => { /* autoplay refused: the poster stays, the button still works */ });
  video.addEventListener('play', label);
  video.addEventListener('pause', label);
  toggle.addEventListener('click', () => {
    if (video.paused) { heldByUser = false; play(); }
    else { heldByUser = true; video.pause(); }
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView && !heldByUser) play();
    else if (!inView && !video.paused) video.pause();
  }, { threshold: 0.35 }).observe(fig);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
    else if (inView && !heldByUser) play();
  });
});

/* Room index follows the scroll (state, not motion: runs under reduced motion too) */
const links = new Map(
  [...document.querySelectorAll<HTMLAnchorElement>('[data-index]')].map((a) => [a.dataset.index!, a]),
);
document.querySelectorAll<HTMLElement>('[data-room]').forEach((room) => {
  ScrollTrigger.create({
    trigger: room,
    start: 'top 55%',
    end: 'bottom 55%',
    onToggle: (self) => {
      if (!self.isActive) return;
      links.forEach((a) => a.removeAttribute('aria-current'));
      links.get(room.id)?.setAttribute('aria-current', 'location');
    },
  });
});

/* Motion: one settle in the hero, one scrubbed fade on the room films */
if (!reduce) {
  gsap.from('.hero__content > *', { opacity: 0, y: 8, duration: 0.6, stagger: 0.07, ease: 'expo.out', clearProps: 'all' });
  // Only the pictures fade, so text never sits at low contrast mid-scroll.
  gsap.utils.toArray<HTMLElement>('.room .film > video, .room .film > picture').forEach((room) => {
    gsap.fromTo(room, { opacity: 0.3, y: 12 }, {
      opacity: 1, y: 0, ease: 'none',
      scrollTrigger: { trigger: room, start: 'top 95%', end: 'top 60%', scrub: true },
    });
  });
}

/* Enquiry: checks the fields, then says plainly that nothing was sent */
const form = document.querySelector<HTMLFormElement>('#enquiry-form');
if (form) {
  const status = form.querySelector<HTMLElement>('#form-status')!;
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]')!;
  const seg = form.querySelector<HTMLFieldSetElement>('.seg')!;
  submit.type = 'submit';
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const problem = checkEnquiry({
      name: String(data.get('name') ?? ''),
      email: String(data.get('email') ?? ''),
      slot: String(data.get('slot') ?? ''),
    });
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    status.classList.toggle('is-error', Boolean(problem));
    if (problem) {
      const el = problem.field === 'slot' ? seg : form.querySelector<HTMLElement>(`[name="${problem.field}"]`)!;
      el.setAttribute('aria-invalid', 'true');
      status.textContent = problem.message;
      (problem.field === 'slot' ? form.querySelector<HTMLInputElement>('#s1')! : el).focus();
      return;
    }
    status.textContent = DEMO_NOTICE;
  });
}
