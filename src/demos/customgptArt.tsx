/**
 * Illustrations for the Custom GPTs and Agent Mode demos. Same style as genaiArt.tsx: inline SVG,
 * coloured by theme tokens. "ChatGPT" and site names appear as plain text only, never as logos.
 */

import { Art, Arrow, ArrowHeads, Robot } from "./genaiArt";

/* ------------------------------------------- 1. retyping vs saved once */

export function CustomArt({ retypes }: { retypes: number }) {
  return (
    <Art label={`A normal chat where the instruction was retyped ${retypes} times, next to a Custom GPT whose instruction is saved once.`} viewBox="0 0 320 120">
      <rect x={8} y={8} width={146} height={104} rx={10} className="art-panel" />
      <text x={18} y={26} className="art-text art-small">
        Normal chat
      </text>
      {retypes === 0 ? (
        <text x={18} y={58} className="art-text art-small art-dim">
          No instruction typed
        </text>
      ) : (
        Array.from({ length: Math.min(retypes, 3) }, (_, index) => (
          <g key={index} className="art-pop">
            <rect x={18} y={36 + index * 22} width={124} height={17} rx={5} className="art-soft-line" />
            <text x={26} y={48.5 + index * 22} className="art-text art-small">
              Instruction again
            </text>
          </g>
        ))
      )}
      <rect x={166} y={8} width={146} height={104} rx={10} className="art-soft-line" />
      <Robot x={178} y={42} size={40} mood="happy" />
      <g transform="translate(236 28)">
        <rect width={64} height={48} rx={6} className="art-panel" />
        <circle cx={32} cy={0} r={5} className="art-accent" />
        <rect x={8} y={14} width={48} height={4} rx={2} className="art-accent" />
        <rect x={8} y={24} width={40} height={4} rx={2} className="art-accent" />
        <rect x={8} y={34} width={30} height={4} rx={2} className="art-accent" />
      </g>
      <text x={268} y={92} textAnchor="middle" className="art-text art-small">
        Saved once
      </text>
      <text x={198} y={106} textAnchor="middle" className="art-text art-small">
        Grammar Coach
      </text>
    </Art>
  );
}

/* ---------------------------------------------- 2, 3, 6. virtual browser */

export type BrowserRow = { text: string; on?: boolean; bad?: boolean };

export function BrowserArt({
  address,
  tabs,
  rows,
  cursor,
  warning = false,
  label,
}: {
  address: string;
  tabs: number;
  rows: BrowserRow[];
  cursor: { x: number; y: number } | null;
  warning?: boolean;
  label: string;
}) {
  return (
    <Art label={label} viewBox="0 0 320 150">
      <rect x={6} y={6} width={308} height={138} rx={10} className="art-panel" />
      {Array.from({ length: Math.max(1, tabs) }, (_, index) => (
        <rect key={index} x={14 + index * 62} y={10} width={56} height={14} rx={4} className={index === tabs - 1 ? "art-soft-line art-pop" : "art-sunken"} />
      ))}
      <rect x={14} y={30} width={292} height={20} rx={10} className={warning ? "art-bad-soft" : "art-sunken"} />
      <text x={26} y={44} className={warning ? "art-text art-small cg-warn" : "art-text art-small art-dim"}>
        {address}
      </text>
      {warning ? (
        <g transform="translate(286 32)">
          <path d="M8 0 L16 15 H0 Z" className="art-bad" />
          <rect x={7} y={5} width={2} height={5} className="art-panel" />
        </g>
      ) : null}
      {rows.slice(0, 3).map((row, index) => (
        <g key={`${row.text}-${index}`}>
          <rect x={14} y={58 + index * 28} width={292} height={22} rx={6} className={row.bad ? "art-bad-soft" : row.on ? "art-soft-line" : "art-panel"} />
          <text x={24} y={73 + index * 28} className="art-text art-small">
            {row.text}
          </text>
        </g>
      ))}
      {cursor ? (
        <g className="art-move" style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }}>
          <path d="M0 0 L0 16 L4.5 12 L8 19 L11 17.5 L7.5 11 L13 11 Z" className="art-ink" stroke="white" strokeWidth={1} />
        </g>
      ) : null}
    </Art>
  );
}

/* ---------------------------------------------------- 4. the GPT builder */

export function BuilderArt({ instructions, starters, files, quality }: { instructions: number; starters: number; files: boolean; quality: number }) {
  const rows = [
    { label: "Name", fill: 1 },
    { label: "Instructions", fill: instructions / 4 },
    { label: "Starters", fill: starters / 2 },
    { label: "Files", fill: files ? 1 : 0 },
  ];
  return (
    <Art label={`A GPT builder form. Instructions ${instructions} of 4, starters ${starters} of 2, files ${files ? "added" : "none"}.`} viewBox="0 0 320 120">
      <ArrowHeads />
      <rect x={8} y={8} width={176} height={104} rx={10} className="art-panel" />
      {rows.map((row, index) => (
        <g key={row.label}>
          <text x={18} y={32 + index * 22} className="art-text art-small">
            {row.label}
          </text>
          <rect x={100} y={23 + index * 22} width={74} height={10} rx={5} className="art-sunken" />
          <rect x={100} y={23 + index * 22} width={74 * row.fill} height={10} rx={5} className="art-accent art-grow" />
        </g>
      ))}
      <Arrow d="M190 60 H214" tone={quality >= 75 ? "accent" : "muted"} flowing={false} />
      <Robot x={226} y={34} size={46} mood={quality >= 75 ? "happy" : quality > 0 ? "calm" : "calm"} cap={quality >= 75} />
      <text x={249} y={106} textAnchor="middle" className="art-text art-small">
        Revision Buddy
      </text>
    </Art>
  );
}

/* --------------------------------------------- 5. answers or actions bins */

export function SortArt({ custom, agent }: { custom: number; agent: number }) {
  const bin = (x: number, title: string, sub: string, count: number, icon: "chat" | "cursor") => (
    <g transform={`translate(${x} 8)`}>
      <rect width={140} height={104} rx={10} className={count ? "art-soft-line" : "art-panel"} />
      <g transform="translate(24 36)">
        {icon === "chat" ? (
          <>
            <rect x={-16} y={-14} width={32} height={22} rx={8} className="art-accent" />
            <path d="M-8 8 l-4 8 l12 -8" className="art-accent" />
          </>
        ) : (
          <>
            <rect x={-16} y={-14} width={32} height={24} rx={4} className="art-panel" />
            <path d="M-2 -6 L-2 10 L2 6 L5 12 L8 11 L5 5 L10 5 Z" className="art-ink" />
          </>
        )}
      </g>
      <text x={50} y={32} className="art-text art-small">
        {title}
      </text>
      <text x={50} y={48} className="art-text art-small art-dim">
        {sub}
      </text>
      <text x={70} y={88} textAnchor="middle" className="art-text">
        {count} sorted
      </text>
    </g>
  );
  return (
    <Art label={`Sorted so far: ${custom} into Custom GPT, ${agent} into Agent Mode.`} viewBox="0 0 320 120">
      {bin(10, "Answers", "Custom GPT", custom, "chat")}
      {bin(170, "Actions", "Agent Mode", agent, "cursor")}
    </Art>
  );
}
