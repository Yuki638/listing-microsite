import Lenis from 'lenis';

/* Smooth scrolling with a mouse or trackpad only: phones keep their native scroll, reduced motion gets none */
export function start(reduce: boolean) {
  if (reduce || !window.matchMedia('(pointer: fine)').matches) return null;
  const lenis = new Lenis({ lerp: 0.1, autoRaf: true });
  return lenis;
}
