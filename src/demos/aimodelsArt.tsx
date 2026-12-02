/**
 * Illustrations for the Types of AI Models demos. Same style as genaiArt.tsx: inline SVG,
 * coloured by the theme tokens through the .art-* classes, tool names as plain text only.
 */

import { Art, Arrow, ArrowHeads, Rack, Robot } from "./genaiArt";
import { reducedMotion } from "./genaiPractice";

function Lock({ x, y, locked }: { x: number; y: number; locked: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={locked ? "M4 10 V6 a7 7 0 0 1 14 0 V10" : "M4 10 V3 a7 7 0 0 1 14 0 V1"} className={`art-shackle${locked ? " is-locked" : ""}`} />
      <rect y={10} width={22} height={16} rx={3} className={locked ? "art-accent" : "art-muted"} />
      <circle cx={11} cy={18} r={2.4} className="art-sunken" />
    </g>
  );
}

function FileIcon({ label }: { label: string }) {
  return (
    <g>
      <path d="M0 0 H18 L26 8 V32 H0 Z" className="art-panel" />
      <path d="M18 0 V8 H26" className="art-line" />
      <rect x={4} y={14} width={18} height={3} rx={1.5} className="art-accent" />
      <rect x={4} y={21} width={12} height={3} rx={1.5} className="art-accent" />
      <text x={13} y={46} textAnchor="middle" className="art-text art-small">
        {label}
      </text>
    </g>
  );
}

/* --------------------------------------------- 1. download an open model */

export function DownloadArt({ place, stage, asking }: { place: "college" | "hospital"; stage: "idle" | "moving" | "installed"; asking: boolean }) {
  const moved = stage !== "idle";
  const installed = stage === "installed";
  const name = place === "hospital" ? "Hospital" : "College";
  return (
    <Art
      viewBox="0 0 320 140"
      label={`Open-source model download. ${installed ? `Llama runs on the ${name.toLowerCase()}'s own server and the data stays inside.` : "Llama's files are public and ready to download."}`}
    >
      <ArrowHeads />
      <rect x={8} y={36} width={78} height={70} rx={8} className="art-panel" />
      <text x={47} y={124} textAnchor="middle" className="art-text art-small">
        Public files
      </text>
      <g className="art-slide" style={{ transform: moved ? "translate(170px, 18px)" : "translate(34px, 46px)", opacity: installed ? 0 : 1 }}>
        <FileIcon label="Llama" />
      </g>
      <Arrow d="M92 70 H138" flowing={stage === "moving"} tone={moved ? "accent" : "muted"} />
      <g>
        {place === "hospital" ? (
          <>
            <rect x={148} y={20} width={164} height={18} rx={4} className={installed ? "art-accent" : "art-muted"} />
            <path d="M226 23 h6 v4 h4 v6 h-4 v4 h-6 v-4 h-4 v-6 h4 z" className="art-panel" />
          </>
        ) : (
          <path d="M146 38 L230 14 L314 38 Z" className={installed ? "art-accent" : "art-muted"} />
        )}
        <rect x={152} y={38} width={156} height={84} className={installed ? "art-soft-line" : "art-panel"} />
        <text x={160} y={54} className="art-text art-small">
          {name}
        </text>
        <Rack x={172} y={62} on={installed} />
        <text x={189} y={112} textAnchor="middle" className="art-text art-small">
          {installed ? "Llama" : "Server"}
        </text>
        <g transform="translate(250 60)">
          <ellipse cx={18} cy={4} rx={18} ry={5} className="art-panel" />
          <path d="M0 4 V30 a18 5 0 0 0 36 0 V4" className="art-panel" />
          <ellipse cx={18} cy={4} rx={18} ry={5} className="art-panel" />
        </g>
        <text x={268} y={112} textAnchor="middle" className="art-text art-small">
          Records
        </text>
        {installed && asking ? (
          <>
            <Arrow d="M246 72 H212" />
            <Arrow d="M212 86 H246" />
          </>
        ) : null}
        <Lock x={284} y={44} locked={installed} />
      </g>
    </Art>
  );
}

/* ----------------------------------------- 2. a prompt to the cloud and back */

export function CloudTripArt({ phase }: { phase: "idle" | "out" | "back" | "done" }) {
  const out = "M84 78 C 130 40, 180 30, 232 44";
  const back = "M232 62 C 180 80, 130 90, 84 88";
  const travelling = phase === "out" || phase === "back";
  return (
    <Art
      viewBox="0 0 320 140"
      label="A closed-source model: the prompt travels from your building to the company's cloud server and the answer comes back."
    >
      <ArrowHeads />
      <path d="M8 46 L66 22 L124 46 Z" className="art-muted" />
      <rect x={14} y={46} width={104} height={74} className="art-panel" />
      <text x={66} y={62} textAnchor="middle" className="art-text art-small">
        Your building
      </text>
      <rect x={46} y={72} width={38} height={24} rx={3} className="art-panel" />
      <rect x={40} y={96} width={50} height={4} rx={2} className="art-ink" />
      <text x={66} y={114} textAnchor="middle" className="art-text art-small">
        Easy to start ✓
      </text>
      <g transform="translate(206 8)">
        <path d="M18 56 a18 18 0 0 1 4 -34 a24 24 0 0 1 44 -6 a20 20 0 0 1 26 22 a16 16 0 0 1 -6 18 z" className={phase === "idle" ? "art-panel" : "art-soft-line"} />
        <Rack x={36} y={22} on={phase !== "idle"} />
        <text x={54} y={76} textAnchor="middle" className="art-text art-small">
          Company's cloud
        </text>
        <text x={54} y={92} textAnchor="middle" className="art-text art-small art-dim">
          GPT-4
        </text>
      </g>
      <Arrow d={out} tone={phase === "idle" ? "muted" : "ink"} flowing={phase === "out"} />
      <Arrow d={back} tone={phase === "back" || phase === "done" ? "accent" : "muted"} flowing={phase === "back"} />
      {travelling && !reducedMotion() ? (
        <circle r={5} className={phase === "out" ? "art-ink" : "art-accent"}>
          <animateMotion key={phase} dur="0.9s" fill="freeze" path={phase === "out" ? out : back} />
        </circle>
      ) : null}
      {phase !== "idle" ? (
        <text x={160} y={134} textAnchor="middle" className="art-text art-small art-pop">
          Data leaves your building
        </text>
      ) : null}
    </Art>
  );
}

/* ---------------------------------------------------------- 3. a balance */

export function ScaleArt({ open, closed }: { open: string[]; closed: string[] }) {
  const angle = Math.max(-14, Math.min(14, (closed.length - open.length) * 6));
  const rad = (angle * Math.PI) / 180;
  const L = 108;
  const left = { x: 160 - L * Math.cos(rad), y: 40 - L * Math.sin(rad) };
  const right = { x: 160 + L * Math.cos(rad), y: 40 + L * Math.sin(rad) };
  const pan = (at: { x: number; y: number }, label: string, weights: string[], heavy: boolean) => (
    <g className="art-slide" style={{ transform: `translate(${at.x}px, ${at.y}px)` }}>
      <path d="M0 0 L-36 30 M0 0 L36 30" className="art-line" />
      <path d="M-42 30 H42 a42 10 0 0 1 -84 0 Z" className={heavy ? "art-soft-line" : "art-panel"} />
      {weights.map((weight, index) => (
        <rect key={weight} x={-30 + index * 22} y={18} width={18} height={12} rx={2} className="art-accent art-pop" />
      ))}
      <text x={0} y={58} textAnchor="middle" className="art-text art-small">
        {label}
      </text>
    </g>
  );
  return (
    <Art
      viewBox="0 0 320 150"
      label={`A balance scale. ${angle < 0 ? "It tips towards open-source." : angle > 0 ? "It tips towards closed-source." : "It is level."}`}
    >
      <path d="M160 40 L140 140 H180 Z" className="art-muted" />
      <rect x={120} y={136} width={80} height={6} rx={3} className="art-ink" />
      <line
        x1={160 - L}
        y1={40}
        x2={160 + L}
        y2={40}
        className="art-stroke-ink art-tilt"
        style={{ transform: `rotate(${angle}deg)`, transformOrigin: "160px 40px" }}
      />
      <circle cx={160} cy={40} r={6} className="art-accent" />
      {pan(left, "Open-source", open, angle < 0)}
      {pan(right, "Closed-source", closed, angle > 0)}
    </Art>
  );
}

/* ------------------------------------------------------- 4 and 5. training */

export function TrainArt({ fed, total, dataLabel }: { fed: number; total: number; dataLabel: string }) {
  const done = fed >= total;
  return (
    <Art label={`${dataLabel} train a general model. ${fed} of ${total} added${done ? "; it is now fine-tuned." : "."}`}>
      <ArrowHeads />
      {Array.from({ length: total }, (_, index) => (
        <g key={index} className="art-slide" style={{ transform: index < fed ? "translate(118px, 50px)" : `translate(${14 + index * 10}px, ${26 + index * 12}px)`, opacity: index < fed ? 0 : 1 }}>
          <rect width={58} height={30} rx={6} className="art-panel" />
          <rect x={8} y={9} width={40} height={4} rx={2} className="art-accent" />
          <rect x={8} y={17} width={28} height={4} rx={2} className="art-muted" />
        </g>
      ))}
      <text x={52} y={124} textAnchor="middle" className="art-text art-small">
        {dataLabel}
      </text>
      <Arrow d="M100 64 H128" flowing={fed > 0 && !done} tone={fed > 0 ? "accent" : "muted"} />
      <Robot x={136} y={38} size={52} mood={done ? "happy" : fed > 0 ? "busy" : "calm"} cap={done} />
      <text x={162} y={110} textAnchor="middle" className="art-text art-small">
        {done ? "Fine-tuned" : "General model"}
      </text>
      <text x={262} y={46} textAnchor="middle" className="art-text art-small">
        Learned
      </text>
      <rect x={222} y={56} width={80} height={10} rx={5} className="art-sunken" />
      <rect x={222} y={56} width={(80 * fed) / total} height={10} rx={5} className="art-accent art-grow" />
      <text x={262} y={86} textAnchor="middle" className="art-text art-small art-dim">
        {fed} of {total}
      </text>
    </Art>
  );
}

/* --------------------------------------------------------- 6. thinking steps */

export function ThinkArt({ step, total, done }: { step: number; total: number; done: boolean }) {
  const gap = 150 / Math.max(1, total - 1);
  return (
    <Art label={done ? "The reasoning model has checked every step." : `The reasoning model is on step ${Math.max(0, step) + 1} of ${total}.`} viewBox="0 0 320 120">
      <Robot x={14} y={52} size={48} mood={done ? "happy" : step >= 0 ? "busy" : "calm"} />
      <circle cx={74} cy={50} r={4} className="art-panel" />
      <circle cx={86} cy={40} r={6} className="art-panel" />
      <rect x={96} y={14} width={212} height={60} rx={30} className="art-panel" />
      {Array.from({ length: total }, (_, index) => {
        const cx = 130 + index * gap;
        const state = done || index < step ? "done" : index === step ? "now" : "todo";
        return (
          <g key={index} transform={`translate(${cx} 44)`}>
            <circle r={11} className={state === "done" ? "art-good" : state === "now" ? "art-soft-line" : "art-sunken"} />
            {state === "done" ? <path d="M-5 0 l3.5 3.5 l6.5 -7" className="art-stroke-white art-pop" /> : null}
            {state === "now" ? <circle r={4} className="art-accent art-blink" /> : null}
          </g>
        );
      })}
      <text x={202} y={102} textAnchor="middle" className="art-text art-small">
        {done ? "Every step checked" : step >= 0 ? "Thinking step by step…" : "Ready to think"}
      </text>
    </Art>
  );
}

/* ------------------------------------------------------------------ 7. race */

export function RaceArt({ std, rsn, stdMark, rsnMark }: { std: number; rsn: number; stdMark: "ok" | "bad" | null; rsnMark: "ok" | "bad" | null }) {
  const lane = (y: number, label: string, progress: number, mark: "ok" | "bad" | null) => (
    <g>
      <text x={8} y={y - 16} className="art-text art-small">
        {label}
      </text>
      <rect x={8} y={y + 8} width={270} height={4} rx={2} className="art-sunken" />
      <rect x={8} y={y + 8} width={270 * progress} height={4} rx={2} className="art-accent" />
      <g style={{ transform: `translate(${8 + progress * 236}px, ${y - 22}px)` }}>
        <Robot x={0} y={8} size={26} mood={progress >= 1 ? "happy" : progress > 0 ? "busy" : "calm"} />
      </g>
      <path d={`M288 ${y - 14} V${y + 12} M288 ${y - 14} h16 l-4 5 l4 5 h-16`} className="art-stroke-ink" />
      {mark ? (
        <g transform={`translate(304 ${y + 4})`}>
          <g className="art-pop">
            <circle r={9} className={mark === "ok" ? "art-good" : "art-bad"} />
            <path d={mark === "ok" ? "M-4 0 l3 3 l5 -6" : "M-3.5 -3.5 l7 7 M3.5 -3.5 l-7 7"} className="art-stroke-white" />
          </g>
        </g>
      ) : null}
    </g>
  );
  return (
    <Art label="A race between a standard model and a reasoning model." viewBox="0 0 320 120">
      {lane(40, "Standard", std, stdMark)}
      {lane(96, "Reasoning", rsn, rsnMark)}
    </Art>
  );
}

/* ------------------------------------------------------------ 8. scenarios */

export function ScenarioArt({ active, marks }: { active: number; marks: ("ok" | "bad" | null)[] }) {
  const tiles = [
    { label: "Law firm", icon: <path d="M0 -16 V16 M-14 -10 H14 M-14 -10 l-7 14 h14 z M14 -10 l-7 14 h14 z M-8 18 H8" className="art-stroke-ink" /> },
    {
      label: "Probability",
      icon: (
        <>
          <rect x={-15} y={-15} width={30} height={30} rx={6} className="art-panel" />
          {[
            [-7, -7],
            [7, 7],
            [0, 0],
            [7, -7],
            [-7, 7],
          ].map(([cx, cy]) => (
            <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={2.6} className="art-ink" />
          ))}
        </>
      ),
    },
    {
      label: "Startup",
      icon: (
        <>
          <path d="M-16 -4 L0 -16 L16 -4 Z" className="art-accent" />
          <rect x={-13} y={-4} width={26} height={20} className="art-panel" />
          <rect x={-4} y={4} width={8} height={12} className="art-ink" />
        </>
      ),
    },
  ];
  return (
    <Art label={`Three scenarios: law firm, probability problem and startup. Now looking at the ${tiles[active].label.toLowerCase()}.`} viewBox="0 0 320 110">
      {tiles.map((tile, index) => {
        const x = 16 + index * 100;
        return (
          <g key={tile.label}>
            <rect x={x} y={8} width={88} height={92} rx={10} className={index === active ? "art-soft-line" : "art-panel"} />
            <g transform={`translate(${x + 44} 44)`}>{tile.icon}</g>
            <text x={x + 44} y={88} textAnchor="middle" className="art-text art-small">
              {tile.label}
            </text>
            {marks[index] ? (
              <g transform={`translate(${x + 78} 18)`}>
                <g className="art-pop">
                  <circle r={9} className={marks[index] === "ok" ? "art-good" : "art-bad"} />
                  <path d={marks[index] === "ok" ? "M-4 0 l3 3 l5 -6" : "M-3.5 -3.5 l7 7 M3.5 -3.5 l-7 7"} className="art-stroke-white" />
                </g>
              </g>
            ) : null}
          </g>
        );
      })}
    </Art>
  );
}
