import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Native scrolling: no smoothing layer between the wheel and the page, so nothing lags behind input.
export function scrollToHash(hash: string) {
  const el = document.querySelector(hash);
  if (!el) return;
  el.scrollIntoView({ behavior: prefersReduced() ? "auto" : "smooth", block: "start" });
}

/**
 * Depth parallax. Any element with data-depth="n" travels n px against the scroll
 * while its section crosses the viewport.
 */
export function bindDepthLayers(scope: HTMLElement) {
  scope.querySelectorAll<HTMLElement>("[data-depth], [data-depth-x]").forEach((el) => {
    const d = parseFloat(el.dataset.depth ?? "0");
    const dx = parseFloat(el.dataset.depthX ?? "0");
    const trigger = (el.closest("[data-depth-scope]") as HTMLElement) ?? el;
    gsap.fromTo(el, { y: d, x: dx }, { y: -d, x: -dx, ease: "none", scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: true } });
  });
}

/**
 * Runs fn once the first frame has painted and the browser has a quiet moment, so setting up
 * scroll animations never holds back the first view of the page. Returns a cancel function.
 */
export function afterPaint(fn: () => void) {
  type IdleWin = Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
  const w = window as IdleWin;
  let raf = 0, t = 0, idle = 0, done = false;
  const run = () => { if (!done) { done = true; fn(); } };
  raf = requestAnimationFrame(() => {
    t = window.setTimeout(() => { if (w.requestIdleCallback) idle = w.requestIdleCallback(run, { timeout: 500 }); else run(); }, 0);
  });
  return () => { done = true; cancelAnimationFrame(raf); clearTimeout(t); if (idle) w.cancelIdleCallback?.(idle); };
}

/**
 * Keeps every scroll position correct without a reload: re-measures once web fonts and images
 * have arrived, and whenever the page's height changes (debounced).
 */
export function keepTriggersFresh() {
  let t = 0, first = true;
  const refresh = () => { clearTimeout(t); t = window.setTimeout(() => ScrollTrigger.refresh(), 200); };
  document.fonts?.ready.then(refresh);
  if (document.readyState !== "complete") window.addEventListener("load", refresh, { once: true });
  let lastH = document.documentElement.scrollHeight;
  const ro = new ResizeObserver(() => {
    if (first) { first = false; return; }
    const h = document.documentElement.scrollHeight;
    if (Math.abs(h - lastH) > 2) { lastH = h; refresh(); }
  });
  ro.observe(document.body);
  return () => { clearTimeout(t); ro.disconnect(); window.removeEventListener("load", refresh); };
}
