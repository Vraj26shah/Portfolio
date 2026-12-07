import { useEffect, useRef } from "react";

type Props = { text: string; delay?: number };

/**
 * Letters roll up and back into place: once when the word first comes into view, and again on hover or tap.
 * Pure CSS transforms on a class toggle, so it never measures or re-renders anything.
 */
export default function RollWord({ text, delay = 700 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let busy = false;
    const roll = () => {
      if (busy) return;
      busy = true;
      el.classList.add("is-rolling");
    };
    const done = (e: AnimationEvent) => {
      // the last letter finishing ends the roll
      if ((e.target as HTMLElement).parentElement === el.lastElementChild) {
        el.classList.remove("is-rolling");
        busy = false;
      }
    };
    let t = 0;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { t = window.setTimeout(roll, delay); io.disconnect(); }
    }, { threshold: 0.6 });
    io.observe(el);
    el.addEventListener("pointerenter", roll);
    el.addEventListener("animationend", done);
    return () => {
      clearTimeout(t); io.disconnect();
      el.removeEventListener("pointerenter", roll);
      el.removeEventListener("animationend", done);
    };
  }, [delay]);

  return (
    <span ref={ref} className="roll" aria-hidden="true">
      {Array.from(text).map((ch, i) => (
        <span key={i} className="roll__c" style={{ ["--i" as string]: i }}>
          <span className="roll__a">{ch}</span>
          <span className="roll__b">{ch}</span>
        </span>
      ))}
    </span>
  );
}
