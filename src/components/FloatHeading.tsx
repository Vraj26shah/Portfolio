import { Fragment, useEffect, useRef } from "react";
import { prefersReduced } from "../motion";

type Props = { children: string; className?: string; as?: "h2" | "h3" };

/**
 * Letters float up into place when the heading reaches the screen. It is a CSS transition
 * started by one class, so it costs nothing to set up, plays once, and always ends fully visible.
 */
export default function FloatHeading({ children, className = "h-xl", as: Tag = "h2" }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current!;
    if (prefersReduced() || !("IntersectionObserver" in window)) return;
    el.classList.add("fh--armed");
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.classList.add("is-in");
      io.disconnect();
    }, { rootMargin: "0px 0px -10% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const words = children.split(" ");
  let n = 0;
  return (
    <Tag ref={ref} className={`${className} fh`} aria-label={children}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="fh__w" aria-hidden="true">
            {Array.from(w).map((ch, j) => <span key={j} className="fh__c" style={{ ["--i" as string]: n++ }}>{ch}</span>)}
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
