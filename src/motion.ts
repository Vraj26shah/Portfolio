import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export let lenis: Lenis | null = null;

export const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Smooth scroll, driven by GSAP's ticker so ScrollTrigger and Lenis share one clock. */
export function startSmoothScroll() {
  if (prefersReduced()) return () => {};
  // Light touch: responsive wheel smoothing, native scrolling on touch screens.
  lenis = new Lenis({ lerp: 0.14, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    gsap.ticker.remove(tick);
    lenis?.destroy();
    lenis = null;
  };
}

export function scrollToHash(hash: string) {
  const el = document.querySelector(hash);
  if (!el) return;
  if (lenis) lenis.scrollTo(el as HTMLElement, { offset: 0, duration: 1.4 });
  else el.scrollIntoView({ behavior: prefersReduced() ? "auto" : "smooth" });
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
  };
  const loop = () => {
    x += (tx - x) * 0.07;
    y += (ty - y) * 0.07;
    root.style.setProperty("--px", x.toFixed(4));
    root.style.setProperty("--py", y.toFixed(4));
    raf = requestAnimationFrame(loop);
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  raf = requestAnimationFrame(loop);
  return () => {
    window.removeEventListener("pointermove", onMove);
    cancelAnimationFrame(raf);
  };
}

/**
 * Generic depth parallax. Any element with data-depth="n" travels n px against the
 * scroll while its section crosses the viewport (positive = rises faster than the page,
 * negative = lags behind). data-depth-x does the same sideways.
 */
export function bindDepthLayers(scope: HTMLElement) {
  scope.querySelectorAll<HTMLElement>("[data-depth], [data-depth-x]").forEach((el) => {
    const d = parseFloat(el.dataset.depth ?? "0");
    const dx = parseFloat(el.dataset.depthX ?? "0");
    const trigger = (el.closest("[data-depth-scope]") as HTMLElement) ?? el;
    gsap.fromTo(
      el,
      { y: d, x: dx },
      {
        y: -d,
        x: -dx,
        ease: "none",
        scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: true },
      },
    );
  });
}
