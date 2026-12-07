import { useEffect, useRef } from "react";

const WORDS = ["VRAJ", "SHAH"];

/**
 * The name, with an x-ray lens: a lens follows the pointer (or a finger dragged across the name,
 * or an automatic sweep now and then) and shows the letters as wireframe over a blueprint grid.
 * Letters near the lens stretch up and lean toward it.
 *
 * Built to stay cheap: the lens is a circle moved with transforms while its copy of the name moves
 * the opposite way (no clip-path or mask repaint), letter positions are measured only on resize,
 * and the loop sleeps once everything settles or the hero leaves the screen.
 */
export default function HeroName() {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const h1 = ref.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lens = h1.querySelector<HTMLElement>(".hn__lens")!;
    const inner = h1.querySelector<HTMLElement>(".hn__lensin")!;
    const base = Array.from(h1.querySelectorAll<HTMLElement>(".hn__base .hn__g"));
    const xray = Array.from(h1.querySelectorAll<HTMLElement>(".hn__lensin .hn__g"));
    const cells = Array.from(h1.querySelectorAll<HTMLElement>(".hn__base .hn__c"));

    let W = 0, H = 0, D = 0;
    let centers: { x: number; y: number }[] = [];
    const measure = () => {
      W = h1.offsetWidth; H = h1.offsetHeight;
      D = Math.round(Math.min(Math.max(W * 0.17, 150), 280) * (W < 600 ? 1.5 : 1));
      inner.style.width = `${W}px`; inner.style.height = `${H}px`;
      lens.style.width = lens.style.height = `${D}px`;
      const r0 = h1.getBoundingClientRect();
      centers = cells.map((c) => { const r = c.getBoundingClientRect(); return { x: r.left - r0.left + r.width / 2, y: r.top - r0.top + r.height / 2 }; });
    };

    // goal = where the lens wants to be; cur = where it is (eased); on = lens strength 0..1
    const goal = { x: 0, y: 0, on: 0 }, cur = { x: 0, y: 0, on: 0 };
    const amt = base.map(() => 0);
    let raf = 0, visible = true, lastReal = -1e9, sweepT = -1;

    const frame = (now: number) => {
      raf = 0;
      if (sweepT >= 0) {
        // automatic pass: left to right across the name, drifting through both lines
        const t = (now - sweepT) / 2600;
        if (t >= 1) { sweepT = -1; goal.on = 0; }
        else {
          const e = t * t * (3 - 2 * t);
          goal.x = -D * 0.3 + e * (W + D * 0.6);
          goal.y = H / 2 + Math.sin(t * Math.PI * 2) * H * 0.22;
          goal.on = Math.sin(Math.PI * Math.min(1, t * 1.15));
        }
      }
      const k = cur.on < 0.02 && goal.on > 0 ? 1 : 0.2; // appear where the pointer is, then follow softly
      cur.x += (goal.x - cur.x) * k; cur.y += (goal.y - cur.y) * k;
      cur.on += (goal.on - cur.on) * 0.14;
      if (Math.abs(goal.on - cur.on) < 0.002) cur.on = goal.on;

      const lx = cur.x - D / 2, ly = cur.y - D / 2;
      lens.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
      lens.style.opacity = String(cur.on);
      inner.style.transform = `translate3d(${-lx}px, ${-ly}px, 0)`;

      let busy = Math.abs(goal.x - cur.x) > 0.3 || Math.abs(goal.y - cur.y) > 0.3 || cur.on !== goal.on || sweepT >= 0;
      for (let i = 0; i < base.length; i++) {
        const c = centers[i];
        const dx = cur.x - c.x, dy = cur.y - c.y;
        const reach = D * 0.95;
        const p = cur.on * Math.max(0, 1 - Math.hypot(dx, dy * 1.3) / reach);
        const target = p * p * (3 - 2 * p);
        amt[i] += (target - amt[i]) * 0.18;
        if (Math.abs(target - amt[i]) > 0.002) busy = true; else amt[i] = target;
        const lean = Math.max(-1, Math.min(1, dx / reach));
        const tf = amt[i] > 0.001 ? `scale(${1 + amt[i] * 0.06}, ${1 + amt[i] * 0.3}) skewX(${-lean * amt[i] * 9}deg)` : "";
        base[i].style.transform = tf;
        xray[i].style.transform = tf;
      }
      if (busy && visible) raf = requestAnimationFrame(frame);
    };
    const wake = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };

    const point = (e: PointerEvent) => {
      const r = h1.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const near = x > -D * 0.4 && x < W + D * 0.4 && y > -D * 0.4 && y < H + D * 0.4;
      goal.x = x; goal.y = y; goal.on = near ? 1 : 0;
      if (near) { lastReal = performance.now(); sweepT = -1; }
      wake();
    };
    const leave = () => { goal.on = 0; wake(); };
    const sweep = () => {
      if (!visible || document.hidden || performance.now() - lastReal < 6000 || sweepT >= 0) return;
      sweepT = performance.now(); cur.x = goal.x = -D * 0.3; cur.y = goal.y = H / 2; wake();
    };

    measure();
    const ro = new ResizeObserver(() => { measure(); wake(); });
    ro.observe(h1);
    document.fonts?.ready.then(measure);
    const hero = h1.closest("section") ?? h1;
    hero.addEventListener("pointermove", point);
    hero.addEventListener("pointerdown", point);
    hero.addEventListener("pointerleave", leave);
    hero.addEventListener("pointercancel", leave);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); });
    io.observe(h1);
    const first = window.setTimeout(sweep, 1500);
    const every = window.setInterval(sweep, 9000);

    return () => {
      cancelAnimationFrame(raf); clearTimeout(first); clearInterval(every);
      ro.disconnect(); io.disconnect();
      hero.removeEventListener("pointermove", point);
      hero.removeEventListener("pointerdown", point);
      hero.removeEventListener("pointerleave", leave);
      hero.removeEventListener("pointercancel", leave);
    };
  }, []);

  let k = 0;
  const letters = (xray: boolean) =>
    WORDS.map((w) => (
      <span key={w} className="hn__w">
        {Array.from(w).map((ch, i) => {
          const idx = xray ? i : k++;
          return <span key={i} className="hn__c" style={{ ["--k" as string]: idx }}><span className="hn__g">{ch}</span></span>;
        })}
      </span>
    ));

  return (
    <h1 ref={ref} className="hero__name hn" aria-label="Vraj Shah">
      <span className="hn__row hn__base" aria-hidden="true">{letters(false)}</span>
      <span className="hn__lens" aria-hidden="true">
        <span className="hn__row hn__lensin">{letters(true)}</span>
      </span>
    </h1>
  );
}
