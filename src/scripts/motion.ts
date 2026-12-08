import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

/* Room index follows the scroll (state, not motion: runs under reduced motion too) */
function setUpIndex() {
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
}

/* Motion: Lenis on fine pointers, one scrubbed fade on the room pictures (only pictures, so text never dips in contrast) */
function setUpMotion(reduce: boolean) {
  let lenis: Lenis | null = null;
  // Smooth scrolling only with a mouse or trackpad: phones keep their native scroll.
  if (!reduce && window.matchMedia('(pointer: fine)').matches) {
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis!.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  if (reduce) return lenis;
  gsap.utils.toArray<HTMLElement>('.room .film > video, .room .film > picture').forEach((media) => {
    gsap.fromTo(media, { opacity: 0.3, y: 12 }, {
      opacity: 1, y: 0, ease: 'none',
      scrollTrigger: { trigger: media, start: 'top 95%', end: 'top 60%', scrub: true },
    });
  });
  return lenis;
}

export function start(reduce: boolean) {
  setUpIndex();
  return setUpMotion(reduce);
}
