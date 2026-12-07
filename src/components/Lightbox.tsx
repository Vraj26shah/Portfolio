import { useEffect, useRef, useState } from "react";
import { FiMinus, FiPlus, FiX } from "react-icons/fi";

type Props = { src: string; title: string; onClose: () => void };

export default function Lightbox({ src, title, onClose }: Props) {
  const [zoom, setZoom] = useState(1);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(z + 0.5, 3));
      if (e.key === "-") setZoom((z) => Math.max(z - 0.5, 1));
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.classList.add("is-locked");
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("is-locked");
    };
  }, [onClose]);

  return (
    <div className="lb" role="dialog" aria-modal="true" aria-label={`${title} architecture`} onClick={onClose}>
      <div className="lb__panel" onClick={(e) => e.stopPropagation()}>
        <div className="lb__bar">
          <span className="mono">{title} · architecture</span>
          <div className="lb__ctrl">
            <button onClick={() => setZoom((z) => Math.max(z - 0.5, 1))} aria-label="Zoom out"><FiMinus /></button>
            <span className="mono tabular">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom((z) => Math.min(z + 0.5, 3))} aria-label="Zoom in"><FiPlus /></button>
            <button ref={closeRef} onClick={onClose} aria-label="Close architecture view"><FiX /></button>
          </div>
        </div>
        <div className="lb__body" data-lenis-prevent>
          <img src={src} alt={`${title} system architecture diagram`} style={{ width: `${zoom * 100}%` }} />
        </div>
      </div>
    </div>
  );
}
