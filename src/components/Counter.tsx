import { useEffect, useRef } from "react";

type Props = { to: number; duration?: number; prefix?: string; suffix?: string; separator?: string; decimals?: number };

/**
 * Counts up once when it first comes into view. It writes the text directly, so there is
 * no React re-render and no layout measuring; tabular digits keep the width steady.
 */
export default function Counter({ to, duration = 1.8, prefix = "", suffix = "", separator = "", decimals = 0 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = (n: number) => {
    const s = n.toFixed(decimals);
    return prefix + (separator ? s.replace(/\B(?=(\d{3})+(?!\d))/g, separator) : s) + suffix;
  };

  useEffect(() => {
    const el = ref.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = fmt(to); return; }
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / (duration * 1000));
        el.textContent = fmt(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to, duration]);

  return <span ref={ref} className="tabular" aria-label={fmt(to)}>{fmt(0)}</span>;
}
