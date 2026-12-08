import { checkEnquiry, DEMO_NOTICE } from './enquiry';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Set once the motion chunk has loaded (smooth scrolling on fine pointers only).
let lenis: { scrollTo: (target: number | HTMLElement, opts: { offset: number }) => void } | null = null;

// In-page links: scroll there, then move focus so keyboard and screen reader users land in the right place.
document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href')!.slice(1);
    const target = id === 'top' ? document.getElementById('main') : document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const navH = document.querySelector<HTMLElement>('.slab')?.offsetHeight ?? 0;
    if (lenis) lenis.scrollTo(id === 'top' ? 0 : target, { offset: -navH - 16 });
    else window.scrollTo({ top: id === 'top' ? 0 : target.getBoundingClientRect().top + window.scrollY - navH - 16, behavior: reduce ? 'auto' : 'smooth' });
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    history.replaceState(null, '', `#${id}`);
  });
});

/* Films: preload none, play in view, pause out of view, always pausable */
function setUpFilms() {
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
}

/* GSAP, ScrollTrigger and Lenis load on the first scroll, wheel, touch or key press, keeping them off the first paint */
let motionLoaded = false;
const loadMotion = () => {
  if (motionLoaded) return;
  motionLoaded = true;
  EVENTS.forEach((ev) => window.removeEventListener(ev, loadMotion));
  import('./motion').then((m) => { lenis = m.start(reduce); });
};
const EVENTS = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
EVENTS.forEach((ev) => window.addEventListener(ev, loadMotion, { passive: true }));
if (window.scrollY > 0 || location.hash) loadMotion();

setUpFilms();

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
