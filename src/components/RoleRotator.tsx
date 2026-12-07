import { useEffect, useRef } from "react";

type Props = { words: string[]; interval?: number; className?: string };

/**
 * Cycles through words without re-rendering React or measuring layout: every word sits in the
 * same grid cell (so the pill is always as wide as the longest one) and only a class changes,
 * which the CSS turns into a slide. It pauses while off screen or in a background tab.
 */
export default function RoleRotator({ words, interval = 2400, className = "" }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const items = Array.from(el.children) as HTMLElement[];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0, timer = 0, visible = true;
    const step = () => {
      items[i].className = "rr__w is-out";
      i = (i + 1) % items.length;
      items[i].className = "rr__w is-in";
      timer = window.setTimeout(tick, interval);
    };
    const tick = () => { if (visible && !document.hidden) step(); else timer = window.setTimeout(tick, 500); };
    timer = window.setTimeout(tick, interval);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    return () => { clearTimeout(timer); io.disconnect(); };
  }, [interval]);

  return (
    <span ref={ref} className={`rr ${className}`} aria-live="off">
      {words.map((w, i) => (
        <span key={w} className={`rr__w${i === 0 ? " is-in" : ""}`} aria-hidden={i !== 0}>{w}</span>
      ))}
    </span>
  );
}
