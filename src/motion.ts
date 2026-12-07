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
