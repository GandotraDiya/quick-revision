import type { ReactNode } from "react";

/**
 * A small real-life picture or analogy for a concept, drawn as inline SVG in the site's style.
 * Inside the SVG use these classes so colours follow the theme and the colour meanings:
 *   pic-line (outline), pic-fill (soft surface), pic-main (teal, the main thing), pic-alt (blue, the second thing),
 *   pic-look (amber, look here), pic-ok (green, correct/True), pic-bad (red, wrong/False), pic-text, pic-text-sm.
 * Keep text inside the SVG at 14px or more.
 */
export function Picture({ children, caption, label, viewBox = "0 0 240 120", className }: { children: ReactNode; caption?: ReactNode; label: string; viewBox?: string; className?: string }) {
  return (
    <figure className={className ? `pic ${className}` : "pic"}>
      <svg viewBox={viewBox} role="img" aria-label={label}>
        {children}
      </svg>
      {caption ? <figcaption className="pic-cap">{caption}</figcaption> : null}
    </figure>
  );
}

/** A quick tick pop with a few confetti dots, for a correct answer. */
export function Celebrate({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <span className="cele" aria-hidden="true">
      <span className="cele-tick">✓</span>
      {Array.from({ length: 6 }, (_, i) => (
        <i key={i} style={{ ["--a" as string]: `${i * 60}deg` }} />
      ))}
    </span>
  );
}
