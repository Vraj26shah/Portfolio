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
 * Pointer parallax: writes --px / --py (-1..1) on <html>. Layers read them in CSS
 * through the `translate` property, so they never fight GSAP's `transform`.
 */
export function startPointerParallax() {
  if (prefersReduced() || !window.matchMedia("(pointer: fine)").matches) return () => {};
  const root = document.documentElement;
  let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
  const onMove = (e: PointerEvent) => {
    tx = (e.clientX / window.innerWidth) * 2 - 1;
    ty = (e.clientY / window.innerHeight) * 2 - 1;
    if (!raf) raf = requestAnimationFrame(loop);
  };
  const loop = () => {
    x += (tx - x) * 0.1;
    y += (ty - y) * 0.1;
    root.style.setProperty("--px", x.toFixed(3));
    root.style.setProperty("--py", y.toFixed(3));
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(loop) : 0;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    window.removeEventListener("pointermove", onMove);
    cancelAnimationFrame(raf);
  };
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
