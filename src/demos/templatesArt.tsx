/**
 * Illustrations for the Prompt Templates and Iteration demos. Same style as genaiArt.tsx:
 * inline SVG, coloured by theme tokens through the .art-* classes.
 */

import { Art, Arrow, ArrowHeads } from "./genaiArt";

/* ---------------------------------------------- 1. template with labelled slots */

export function SlotTemplateArt({ labels, filled }: { labels: string[]; filled: boolean[] }) {
  return (
    <Art label={`A template with ${labels.length} placeholders, ${filled.filter(Boolean).length} filled.`} viewBox="0 0 320 120">
      <ArrowHeads />
      <rect x={110} y={8} width={202} height={104} rx={10} className="art-panel" />
      <text x={122} y={26} className="art-text art-small art-dim">
        Fixed instructions
      </text>
      {labels.map((label, index) => (
        <g key={label}>
          <rect x={122} y={36 + index * 24} width={60} height={5} rx={2.5} className="art-muted" />
          <rect x={188} y={30 + index * 24} width={114} height={17} rx={5} className={filled[index] ? "art-soft-line" : "art-sunken"} />
          <text x={245} y={42 + index * 24} textAnchor="middle" className="art-text art-small">
            {filled[index] ? "✓ filled" : label}
          </text>
          <g transform={`translate(8 ${30 + index * 24})`}>
            <rect width={72} height={17} rx={8} className={filled[index] ? "art-accent" : "art-panel"} />
            <text x={36} y={12.5} textAnchor="middle" className={filled[index] ? "art-text art-small art-on-accent-text" : "art-text art-small art-dim"}>
              value
            </text>
          </g>
          <Arrow d={`M84 ${38 + index * 24} H118`} tone={filled[index] ? "accent" : "muted"} flowing={false} />
        </g>
      ))}
    </Art>
  );
}

/* -------------------------------------------------------- 2. the braces */

export function BracesArt({ value }: { value: string | null }) {
  return (
    <Art label={value ? `The placeholder is replaced with ${value}.` : "A placeholder in double curly braces."} viewBox="0 0 320 100">
      <ArrowHeads />
      <rect x={10} y={22} width={130} height={46} rx={10} className="art-sunken" />
      <text x={75} y={52} textAnchor="middle" className="art-text" style={{ fontSize: 16, fontFamily: "var(--mono)" }}>
        {"{{JOB_ROLE}}"}
      </text>
      <Arrow d="M146 45 H176" tone={value ? "accent" : "muted"} flowing={false} />
      <rect x={182} y={22} width={130} height={46} rx={10} className={value ? "art-soft-line art-pop" : "art-panel"} />
      <text x={247} y={50} textAnchor="middle" className="art-text art-small">
        {value ?? "real value"}
      </text>
      <text x={160} y={92} textAnchor="middle" className="art-text art-small art-dim">
        Braces + capitals = easy to spot
      </text>
    </Art>
  );
}

/* ---------------------------------------------------- 3. the iteration loop */

export function LoopArt({ active, count }: { active: number; count: number }) {
  const nodes = [
    { label: "Send", x: 160, y: 18 },
    { label: "Check", x: 262, y: 60 },
    { label: "Change", x: 160, y: 102 },
    { label: "Try again", x: 58, y: 60 },
  ];
  return (
    <Art label={`The iteration loop: send, check, change, try again. ${count} iterations so far.`} viewBox="0 0 320 120">
      <ArrowHeads />
      <ellipse cx={160} cy={60} rx={102} ry={42} className="art-line" />
      {nodes.map((node, index) => (
        <g key={node.label}>
          <rect x={node.x - 38} y={node.y - 12} width={76} height={24} rx={12} className={active === index ? "art-accent" : "art-panel"} />
          <text x={node.x} y={node.y + 4.5} textAnchor="middle" className={active === index ? "art-text art-small art-on-accent-text" : "art-text art-small"}>
            {node.label}
          </text>
        </g>
      ))}
      <text x={160} y={56} textAnchor="middle" className="art-text" style={{ fontSize: 20 }}>
        {count}
      </text>
      <text x={160} y={74} textAnchor="middle" className="art-text art-small art-dim">
        {count === 1 ? "iteration" : "iterations"}
      </text>
    </Art>
  );
}

/* ----------------------------------------------- 4. twelve chapters, two ways */

export function ChaptersArt({ oneoff, template, total }: { oneoff: number; template: number; total: number }) {
  const row = (y: number, label: string, done: number) => (
    <g>
      <text x={10} y={y - 8} className="art-text art-small">
        {label} · {done}/{total}
      </text>
      {Array.from({ length: total }, (_, index) => (
        <rect key={index} x={10 + index * 25} y={y} width={21} height={21} rx={4} className={index < done ? "art-accent" : "art-panel"} />
      ))}
    </g>
  );
  return (
    <Art label={`Revision prompts done: one-off ${oneoff} of ${total}, template ${template} of ${total}.`} viewBox="0 0 320 110">
      {row(28, "One-off prompts", oneoff)}
      {row(80, "Template", template)}
    </Art>
  );
}

/* -------------------------------------------------- 5. the output's shape */

export function ParamsArt({ number, words, level }: { number: number; words: number; level: string }) {
  const max = 8;
  return (
    <Art label={`Output shape: ${number} points, up to ${words} words each, for a ${level} reader.`} viewBox="0 0 320 110">
      <rect x={10} y={6} width={200} height={98} rx={8} className="art-panel" />
      {Array.from({ length: max }, (_, index) => (
        <g key={index} className={index < number ? undefined : "art-faded"}>
          <circle cx={22} cy={17 + index * 11} r={2.5} className={index < number ? "art-ink" : "art-sunken"} />
          <rect x={30} y={15 + index * 11} width={index < number ? 40 + words * 5 : 40} height={4} rx={2} className={index < number ? "art-accent art-grow" : "art-sunken"} />
        </g>
      ))}
      <text x={266} y={36} textAnchor="middle" className="art-text">
        {number} points
      </text>
      <text x={266} y={56} textAnchor="middle" className="art-text art-small">
        under {words} words
      </text>
      <text x={266} y={76} textAnchor="middle" className="art-text art-small art-dim">
        {level}
      </text>
    </Art>
  );
}

/* ---------------------------------------------------- 6. three problems */

export function ProblemsArt({ fixed }: { fixed: boolean[] }) {
  const items = ["Too easy", "No answers", "Changing format"];
  return (
    <Art label={`MCQ template problems fixed: ${fixed.filter(Boolean).length} of 3.`} viewBox="0 0 320 70">
      {items.map((item, index) => {
        const x = 1 + index * 106;
        return (
          <g key={item}>
            <rect x={x} y={8} width={104} height={54} rx={10} className={fixed[index] ? "art-good-soft" : "art-bad-soft"} />
            <text x={x + 52} y={30} textAnchor="middle" className="art-text">
              {fixed[index] ? "✓" : "✕"}
            </text>
            <text x={x + 52} y={50} textAnchor="middle" className="art-text art-small">
              {item}
            </text>
          </g>
        );
      })}
    </Art>
  );
}
