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
    if (lenis) lenis.scrollTo(id === 'top' ? 0 : target, { offset: -16 });
    else window.scrollTo({ top: id === 'top' ? 0 : target.getBoundingClientRect().top + window.scrollY - 16, behavior: reduce ? 'auto' : 'smooth' });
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

/* Lenis loads on the first scroll, wheel, touch or key press, keeping them off the first paint */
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
setUpPlan();

/* The plan: draws when it comes into view, lights the room being read, moves the sun with the scroll */
function setUpPlan() {
  const svg = document.querySelector<SVGSVGElement>('[data-plan]');
  const walk = document.querySelector<HTMLElement>('#walk');
  if (!svg || !walk) return;
  const rooms = [...document.querySelectorAll<HTMLElement>('[data-room]')];
  const shapes = new Map([...svg.querySelectorAll<SVGPathElement>('[data-room-shape]')].map((p) => [p.dataset.roomShape!, p]));
  const labels = new Map([...svg.querySelectorAll<SVGTextElement>('[data-label]')].map((t) => [t.dataset.label!, t]));
  const marker = svg.querySelector<SVGGElement>('[data-marker]')!;
  const sun = svg.querySelector<SVGGElement>('[data-sun]')!;
  const patch = svg.querySelector<SVGCircleElement>('[data-sun-patch]')!;
  const sunPath = svg.querySelector<SVGPathElement>('[data-sun-path]')!;
  const now = document.querySelector<HTMLElement>('[data-plan-now]');
  const sunLen = sunPath.getTotalLength();

  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    svg.classList.add('is-drawn');
    io.disconnect();
  }, { threshold: 0.3 }).observe(svg);

  const light = (index: number) => {
    rooms.forEach((room, i) => {
      shapes.get(room.id)?.classList.toggle('is-lit', i === index);
      shapes.get(room.id)?.classList.toggle('is-past', i < index);
      labels.get(room.id)?.classList.toggle('is-lit', i === index);
    });
    const shape = shapes.get(rooms[index].id);
    if (shape) {
      marker.removeAttribute('hidden');
      marker.style.transform = `translate(${shape.dataset.cx}px, ${shape.dataset.cy}px)`;
    }
    if (now) now.textContent = `${String(index + 1).padStart(2, '0')} ${rooms[index].querySelector('h3')!.textContent}, ${rooms[index].querySelector('.room__meta span:last-child')!.textContent}`;
  };
  // A room is "current" while it crosses the middle of the screen (state, so it runs under reduced motion too).
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) light(rooms.indexOf(e.target as HTMLElement)); });
  }, { rootMargin: '-50% 0px -50% 0px' });
  rooms.forEach((r) => io.observe(r));

  // Daylight: 0 at the first room (morning, east) to 1 at the last (evening, west).
  let queued = false;
  const update = () => {
    queued = false;
    const first = rooms[0].getBoundingClientRect();
    const last = rooms[rooms.length - 1].getBoundingClientRect();
    const mid = innerHeight / 2;
    const day = Math.min(1, Math.max(0, (mid - first.top) / Math.max(1, last.bottom - first.top)));
    svg.style.setProperty('--day', day.toFixed(3));
    const p = sunPath.getPointAtLength(day * sunLen);
    sun.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
    patch.setAttribute('transform', `translate(${(640 - day * 780).toFixed(1)} ${(170 + Math.sin(Math.PI * day) * 80).toFixed(1)})`);
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue, { passive: true });
  update();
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
