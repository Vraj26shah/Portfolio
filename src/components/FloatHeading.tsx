import { Fragment, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { prefersReduced } from "../motion";

type Props = { children: string; className?: string; as?: "h2" | "h3" };

/**
 * Letters float up into place when the heading reaches the screen. It plays once and
 * finishes on its own, so the text is never left half-visible at any scroll position.
 */
export default function FloatHeading({ children, className = "h-xl", as: Tag = "h2" }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      if (prefersReduced()) return;
      const chars = ref.current!.querySelectorAll(".fh__c");
      gsap.fromTo(
        chars,
        { yPercent: 110, scaleY: 1.8, scaleX: 0.8, opacity: 0, transformOrigin: "50% 0%" },
        {
          yPercent: 0, scaleY: 1, scaleX: 1, opacity: 1, duration: 0.9, ease: "back.out(1.6)", stagger: 0.018,
          scrollTrigger: { trigger: ref.current, start: "top 88%", once: true },
        },
      );
    },
    { scope: ref },
  );

  const words = children.split(" ");
  return (
    <Tag ref={ref} className={`${className} fh`} aria-label={children}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="fh__w" aria-hidden="true">
            {Array.from(w).map((ch, j) => <span key={j} className="fh__c">{ch}</span>)}
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
