/**
 * Small illustrations for the Generative AI demos. Inline SVG only, coloured by the site's theme tokens
 * through the .art-* classes in global.css, so they follow the light and dark themes.
 * Tool names appear as plain text; no logos.
 */

import type { ReactNode } from "react";

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

export function Art({ label, children, viewBox = "0 0 320 130" }: { label: string; children: ReactNode; viewBox?: string }) {
  return (
    <svg className="ai-art" viewBox={viewBox} role="img" aria-label={label}>
      {children}
    </svg>
  );
}

/** A friendly robot face. (x, y) is the top-left corner; size is the head width. */
export function Robot({ x, y, size = 44, mood = "calm", cap = false }: { x: number; y: number; size?: number; mood?: "calm" | "busy" | "happy"; cap?: boolean }) {
  const s = size;
  return (
    <g transform={`translate(${x} ${y})`}>
    <g className={mood === "busy" ? "art-bob" : undefined}>
      <line x1={s / 2} y1={-8} x2={s / 2} y2={0} className="art-line" />
      <circle cx={s / 2} cy={-10} r={3.5} className={mood === "busy" ? "art-accent art-blink" : "art-accent"} />
      <rect width={s} height={s * 0.82} rx={s * 0.22} className="art-accent" />
      <rect x={s * 0.12} y={s * 0.14} width={s * 0.76} height={s * 0.54} rx={s * 0.16} className="art-code" />
      <circle cx={s * 0.36} cy={s * 0.34} r={s * 0.075} className="art-white" />
      <circle cx={s * 0.64} cy={s * 0.34} r={s * 0.075} className="art-white" />
      <path
        d={mood === "happy" ? `M${s * 0.36} ${s * 0.5} q${s * 0.14} ${s * 0.1} ${s * 0.28} 0` : `M${s * 0.38} ${s * 0.54} h${s * 0.24}`}
        className="art-stroke-white"
      />
      {cap ? (
        <g className="art-pop">
          <polygon points={`${s * 0.05},${-4} ${s / 2},${-18} ${s * 0.95},${-4} ${s / 2},${8}`} className="art-ink" />
          <line x1={s * 0.85} y1={-2} x2={s * 0.85} y2={12} className="art-stroke-accent" />
          <circle cx={s * 0.85} cy={13} r={2.5} className="art-accent" />
        </g>
      ) : null}
    </g>
    </g>
  );
}

export function Arrow({ d, flowing = true, tone = "accent" }: { d: string; flowing?: boolean; tone?: "accent" | "ink" | "muted" }) {
  return <path d={d} className={`art-arrow art-arrow-${tone}${flowing ? " art-flow" : ""}`} markerEnd={`url(#ai-head-${tone})`} />;
}

export function ArrowHeads() {
  return (
    <defs>
      {(["accent", "ink", "muted"] as const).map((tone) => (
        <marker key={tone} id={`ai-head-${tone}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" className={tone === "accent" ? "art-accent" : tone === "ink" ? "art-ink" : "art-muted"} />
        </marker>
      ))}
    </defs>
  );
}

/* ------------------------------------------------------------- 1. chatbot */

export function ChatArt({ phase }: { phase: "idle" | "typing" | "done" }) {
  return (
    <Art label="A chatbot window. The user sends a prompt and the AI writes a reply.">
      <rect x={8} y={8} width={304} height={114} rx={12} className="art-panel" />
      <rect x={8} y={8} width={304} height={20} rx={12} className="art-sunken" />
      <rect x={8} y={20} width={304} height={8} className="art-sunken" />
      {[22, 34, 46].map((cx) => (
        <circle key={cx} cx={cx} cy={18} r={3.5} className="art-muted" />
      ))}
      <text x={160} y={22} textAnchor="middle" className="art-text">
        Chatbot
      </text>
      <rect x={176} y={38} width={124} height={24} rx={12} className="art-accent" />
      <rect x={188} y={47} width={70} height={6} rx={3} className="art-on-accent" />
      <Robot x={18} y={78} size={34} mood={phase === "typing" ? "busy" : phase === "done" ? "happy" : "calm"} />
      <rect x={62} y={72} width={phase === "done" ? 186 : 70} height={phase === "done" ? 40 : 26} rx={12} className="art-soft art-grow" />
      {phase === "typing" ? (
        [84, 97, 110].map((cx, index) => <circle key={cx} cx={cx} cy={85} r={4} className="art-accent art-typing" style={{ animationDelay: `${index * 0.15}s` }} />)
      ) : phase === "done" ? (
        <g className="art-pop">
          <rect x={74} y={81} width={150} height={5} rx={2.5} className="art-accent" />
          <rect x={74} y={91} width={128} height={5} rx={2.5} className="art-accent" />
          <rect x={74} y={101} width={96} height={5} rx={2.5} className="art-accent" />
        </g>
      ) : (
        <text x={97} y={89} textAnchor="middle" className="art-text art-dim">
          …
        </text>
      )}
    </Art>
  );
}

/* ----------------------------------------------- 2 and 6. the two AI brains */

/** Traditional AI: data goes in, one label comes out. */
export function LabelBrainArt({ result, busy }: { result: string | null; busy: boolean }) {
  return (
    <Art label={`Traditional AI: data goes in, one label comes out${result ? `: ${result}` : ""}.`} viewBox="0 0 300 120">
      <ArrowHeads />
      <g transform="translate(14 34)">
        <rect width={62} height={42} rx={6} className="art-panel" />
        <path d="M2 4 L31 24 L60 4" className="art-line" />
        <text x={31} y={58} textAnchor="middle" className="art-text">
          Data
        </text>
      </g>
      <Arrow d="M84 55 H112" flowing={busy} />
      <Robot x={124} y={30} size={52} mood={busy ? "busy" : result ? "happy" : "calm"} />
      <text x={150} y={102} textAnchor="middle" className="art-text">
        Traditional AI
      </text>
      <Arrow d="M184 55 H210" flowing={busy} />
      <g transform="translate(212 38)">
      <g key={result ?? "none"} className={result ? "art-pop" : undefined}>
        <path d="M0 0 H72 L86 17 L72 34 H0 Z" className={result ? "art-soft-line" : "art-panel"} />
        <circle cx={9} cy={17} r={3.5} className="art-muted" />
        <text x={44} y={21.5} textAnchor="middle" className="art-text art-small">
          {result ?? "label?"}
        </text>
      </g>
      </g>
    </Art>
  );
}

/** Generative AI: a prompt goes in, brand-new content comes out. */
export function MakerBrainArt({ made, busy }: { made: boolean; busy: boolean }) {
  return (
    <Art label="Generative AI: a prompt goes in, new content comes out." viewBox="0 0 300 120">
      <ArrowHeads />
      <g transform="translate(10 32)">
        <rect width={70} height={36} rx={14} className="art-accent" />
        <text x={35} y={23} textAnchor="middle" className="art-text art-on-accent-text">
          Prompt
        </text>
        <path d="M14 36 l-4 10 l14 -10" className="art-accent" />
      </g>
      <Arrow d="M86 52 H112" flowing={busy} />
      <Robot x={124} y={30} size={52} mood={busy ? "busy" : made ? "happy" : "calm"} />
      {[
        [122, 26],
        [182, 30],
        [178, 84],
      ].map(([cx, cy], index) => (
        <path
          key={index}
          d={`M${cx} ${cy - 6} l2 4 l4 2 l-4 2 l-2 4 l-2 -4 l-4 -2 l4 -2 z`}
          className={busy || made ? "art-accent art-twinkle" : "art-muted"}
          style={{ animationDelay: `${index * 0.2}s` }}
        />
      ))}
      <text x={150} y={102} textAnchor="middle" className="art-text">
        Generative AI
      </text>
      <Arrow d="M184 52 H210" flowing={busy} />
      <g transform="translate(216 16)">
      <g key={made ? "made" : "empty"} className={made ? "art-pop" : undefined}>
        <path d="M0 0 H50 L64 14 V78 H0 Z" className={made ? "art-panel" : "art-sunken"} />
        <path d="M50 0 V14 H64" className="art-line" />
        {made
          ? [16, 26, 36, 46, 56, 66].map((y, index) => <rect key={y} x={8} y={y} width={index % 3 === 2 ? 30 : 46} height={4} rx={2} className="art-accent" />)
          : null}
        <text x={32} y={96} textAnchor="middle" className="art-text art-small">
          {made ? "new content" : "nothing yet"}
        </text>
      </g>
      </g>
    </Art>
  );
}

/* ---------------------------------------------------------- 3. content tiles */

export type ContentKind = "text" | "image" | "audio" | "code" | "video";

export function ContentIcon({ kind }: { kind: ContentKind }) {
  return (
    <svg className="ai-tile-art" viewBox="0 0 64 44" aria-hidden="true">
      {kind === "text" ? (
        <>
          <rect x={14} y={4} width={36} height={36} rx={4} className="art-panel" />
          {[11, 18, 25, 32].map((y, index) => (
            <rect key={y} x={19} y={y} width={index === 3 ? 16 : 26} height={3} rx={1.5} className="art-accent" />
          ))}
        </>
      ) : kind === "image" ? (
        <>
          <rect x={18} y={2} width={28} height={40} rx={3} className="art-code" />
          <circle cx={38} cy={11} r={4} className="art-soft" />
          <path d="M18 30 l9 -9 l8 8 l5 -4 l6 6 v11 h-28 z" className="art-accent" />
          <rect x={22} y={34} width={18} height={3} rx={1.5} className="art-on-accent" />
        </>
      ) : kind === "audio" ? (
        <>
          {[8, 14, 20, 26, 32, 38, 44, 50, 56].map((x, index) => (
            <rect key={x} x={x - 2} y={22 - [6, 12, 18, 10, 16, 8, 14, 10, 5][index]} width={4} height={[6, 12, 18, 10, 16, 8, 14, 10, 5][index] * 2} rx={2} className="art-accent" />
          ))}
        </>
      ) : kind === "code" ? (
        <>
          <rect x={6} y={4} width={52} height={36} rx={4} className="art-code" />
          <path d="M16 16 l-5 6 l5 6 M48 16 l5 6 l-5 6" className="art-stroke-accent" />
          <rect x={22} y={14} width={20} height={3} rx={1.5} className="art-soft" />
          <rect x={22} y={21} width={14} height={3} rx={1.5} className="art-accent" />
          <rect x={22} y={28} width={18} height={3} rx={1.5} className="art-muted" />
        </>
      ) : (
        <>
          <rect x={6} y={4} width={52} height={32} rx={4} className="art-panel" />
          <path d="M27 13 L39 20 L27 27 Z" className="art-accent" />
          <rect x={6} y={39} width={52} height={3} rx={1.5} className="art-sunken" />
          <rect x={6} y={39} width={22} height={3} rx={1.5} className="art-accent" />
        </>
      )}
    </svg>
  );
}

/* ------------------------------------------------------ 4. magnifying glass */

export function MagnifierArt({ step, results }: { step: number; results: ("ok" | "bad" | null)[] }) {
  const rows = [34, 64, 94];
  const at = Math.max(0, Math.min(rows.length - 1, step));
  return (
    <Art label="A magnifying glass checks each claim. Green ticks pass, a red cross marks the hallucination.">
      <rect x={40} y={14} width={190} height={104} rx={8} className="art-panel" />
      <text x={56} y={28} className="art-text art-small">
        Chatbot answer
      </text>
      {rows.map((y, index) => (
        <g key={y}>
          <rect x={56} y={y} width={index === 1 ? 140 : 150} height={8} rx={4} className={results[index] === "bad" ? "art-bad" : results[index] === "ok" ? "art-good-soft" : "art-sunken"} />
          {results[index] ? (
            <g transform={`translate(250 ${y + 4})`}>
              <g className="art-pop">
                <circle r={11} className={results[index] === "ok" ? "art-good" : "art-bad"} />
                <path d={results[index] === "ok" ? "M-5 0 l3.5 3.5 l6.5 -7" : "M-4 -4 l8 8 M4 -4 l-8 8"} className="art-stroke-white" />
              </g>
            </g>
          ) : null}
        </g>
      ))}
      <g className="art-move" style={{ transform: `translate(${step < 0 ? 196 : 168}px, ${rows[at] - 18}px)` }}>
        <circle cx={22} cy={22} r={18} className="art-glass" />
        <line x1={35} y1={35} x2={52} y2={52} className="art-handle" />
      </g>
    </Art>
  );
}

/* -------------------------------------------------------------- 5. workflow */

export function Person({ x, y, tool, active }: { x: number; y: number; tool: "pencil" | "film" | "mic" | "laptop"; active: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
    <g className={active ? "art-bob" : undefined}>
      <circle cx={14} cy={8} r={8} className={active ? "art-accent" : "art-muted"} />
      <path d="M0 40 q0 -20 14 -20 q14 0 14 20 z" className={active ? "art-accent" : "art-muted"} />
      {tool === "pencil" ? <path d="M30 20 l10 -10 l3 3 l-10 10 z" className="art-ink" /> : null}
      {tool === "film" ? <rect x={30} y={14} width={14} height={12} rx={2} className="art-ink" /> : null}
      {tool === "mic" ? (
        <>
          <rect x={33} y={10} width={7} height={11} rx={3.5} className="art-ink" />
          <line x1={36.5} y1={21} x2={36.5} y2={28} className="art-stroke-accent" />
        </>
      ) : null}
      {tool === "laptop" ? (
        <>
          <rect x={22} y={22} width={26} height={16} rx={2} className="art-panel" />
          <rect x={18} y={38} width={34} height={3} rx={1.5} className="art-ink" />
          <circle cx={35} cy={30} r={3} className="art-accent art-blink" />
        </>
      ) : null}
    </g>
    </g>
  );
}

function Clock({ x, y, running, fast }: { x: number; y: number; running: boolean; fast?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={13} className="art-panel" />
      <circle r={13} className="art-line" />
      <line x1={0} y1={0} x2={0} y2={-6} className="art-hand" />
      <line x1={0} y1={0} x2={0} y2={-10} className={`art-hand${running ? (fast ? " art-spin-fast" : " art-spin") : ""}`} />
      <circle r={1.8} className="art-ink" />
    </g>
  );
}

export function WorkflowArt({ tradStep, genStep, running }: { tradStep: number; genStep: number; running: boolean }) {
  return (
    <Art label="Traditional workflow: a designer, a video editor and a voice artist take days. Gen AI: one student with a laptop takes minutes.">
      <rect x={6} y={6} width={186} height={118} rx={10} className="art-sunken" />
      <rect x={198} y={6} width={116} height={118} rx={10} className="art-soft" />
      <text x={16} y={22} className="art-text">
        Traditional
      </text>
      <Clock x={170} y={24} running={running && tradStep < 99} />
      <Person x={14} y={50} tool="pencil" active={running && tradStep === 1} />
      <Person x={72} y={50} tool="film" active={running && tradStep === 2} />
      <Person x={130} y={50} tool="mic" active={running && tradStep === 3} />
      {["Designer", "Editor", "Voice"].map((name, index) => (
        <text key={name} x={28 + index * 58} y={106} textAnchor="middle" className="art-text art-small">
          {name}
        </text>
      ))}
      <text x={208} y={22} className="art-text">
        Gen AI
      </text>
      <Clock x={292} y={24} running={running && genStep < 99} fast />
      <Person x={228} y={50} tool="laptop" active={running && genStep < 99} />
      <text x={256} y={106} textAnchor="middle" className="art-text art-small">
        One student
      </text>
    </Art>
  );
}

/* ------------------------------------------------------- 7. shield and lock */

export function ShieldArt({ masked }: { masked: boolean }) {
  return (
    <Art label={masked ? "Private details are masked and locked behind a shield." : "Private details are visible on the card. The lock is open."}>
      <ArrowHeads />
      <g transform="translate(20 22)">
        <rect width={130} height={86} rx={10} className="art-panel" />
        <circle cx={28} cy={32} r={14} className="art-muted" />
        <path d="M10 64 q18 -18 36 0" className="art-muted" />
        {[22, 40, 58].map((y, index) => (
          <g key={y}>
            <rect x={54} y={y} width={index === 2 ? 48 : 62} height={9} rx={3} className={masked ? "art-ink art-pop" : "art-bad-soft"} />
            {!masked ? <rect x={58} y={y + 3} width={index === 2 ? 30 : 44} height={3} rx={1.5} className="art-bad" /> : null}
          </g>
        ))}
        <text x={65} y={80} textAnchor="middle" className="art-text art-small">
          {masked ? "[removed]" : "phone · Aadhaar"}
        </text>
      </g>
      <Arrow d="M160 65 H196" flowing={masked} tone={masked ? "accent" : "muted"} />
      <g transform="translate(206 16)">
        <path d="M46 0 L92 16 V50 Q92 86 46 100 Q0 86 0 50 V16 Z" className={masked ? "art-soft" : "art-sunken"} />
        <path d="M46 0 L92 16 V50 Q92 86 46 100 Q0 86 0 50 V16 Z" className={masked ? "art-stroke-accent" : "art-line"} />
        <g transform="translate(30 38)">
          <path d={masked ? "M6 14 V8 a10 10 0 0 1 20 0 V14" : "M6 14 V4 a10 10 0 0 1 20 0 V2"} className={`art-shackle${masked ? " is-locked" : ""}`} />
          <rect y={14} width={32} height={24} rx={4} className={masked ? "art-accent" : "art-muted"} />
          <circle cx={16} cy={25} r={3} className="art-sunken" />
        </g>
      </g>
    </Art>
  );
}

/* ------------------------------------------------- 8. pre-trained vs tuned */

export function ModelArt({ tuned }: { tuned: boolean }) {
  return (
    <Art label={tuned ? "General data, then college notes and past papers, train a fine-tuned expert model." : "General data trains a pre-trained model."}>
      <ArrowHeads />
      <g transform="translate(16 26)">
        <circle cx={30} cy={30} r={28} className="art-soft" />
        <ellipse cx={30} cy={30} rx={12} ry={28} className="art-line" />
        <line x1={2} y1={30} x2={58} y2={30} className="art-line" />
        <path d="M6 16 H54 M6 44 H54" className="art-line" />
        <text x={30} y={76} textAnchor="middle" className="art-text art-small">
          General data
        </text>
      </g>
      <Arrow d="M84 56 H120" />
      <Robot x={130} y={34} size={52} mood={tuned ? "happy" : "calm"} cap={tuned} />
      <text x={156} y={110} textAnchor="middle" className="art-text art-small">
        {tuned ? "Fine-tuned" : "Pre-trained"}
      </text>
      {tuned ? (
        <g className="art-pop">
          <Arrow d="M236 56 H194" tone="ink" />
          <g transform="translate(240 28)">
            <rect x={0} y={34} width={58} height={12} rx={2} className="art-soft" />
            <rect x={4} y={22} width={52} height={12} rx={2} className="art-accent" />
            <rect x={2} y={10} width={56} height={12} rx={2} className="art-ink" />
            <path d="M16 0 H46 L52 6 V10 H16 Z" className="art-panel" />
            <text x={29} y={64} textAnchor="middle" className="art-text art-small">
              Notes · papers
            </text>
          </g>
        </g>
      ) : (
        <text x={262} y={60} textAnchor="middle" className="art-text art-dim art-small">
          + college notes?
        </text>
      )}
    </Art>
  );
}

/* --------------------------------------------- 9. college server vs cloud */

export function Rack({ x, y, on }: { x: number; y: number; on: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[0, 12, 24].map((dy) => (
        <g key={dy}>
          <rect y={dy} width={34} height={10} rx={2} className="art-ink" />
          <circle cx={6} cy={dy + 5} r={2} className={on ? "art-accent art-blink" : "art-muted"} />
        </g>
      ))}
    </g>
  );
}

export function ServersArt({ model }: { model: "open" | "closed" }) {
  const open = model === "open";
  const path = open ? "M62 92 C 84 92, 96 82, 112 76" : "M62 92 C 130 104, 200 84, 236 60";
  return (
    <Art
      viewBox="0 0 320 140"
      label={open ? "The question goes from the college app to the college's own server running Llama." : "The question leaves the college and goes to the provider's cloud server running GPT-4."}
    >
      <ArrowHeads />
      <g transform="translate(20 78)">
        <rect width={38} height={24} rx={3} className="art-panel" />
        <rect x={-6} y={24} width={50} height={4} rx={2} className="art-ink" />
        <text x={19} y={46} textAnchor="middle" className="art-text art-small">
          College app
        </text>
      </g>
      <g transform="translate(100 22)">
        <g className={open ? undefined : "art-faded"}>
          <path d="M0 22 L40 0 L80 22 Z" className={open ? "art-accent" : "art-muted"} />
          <rect x={6} y={22} width={68} height={50} className={open ? "art-soft-line" : "art-panel"} />
          <Rack x={23} y={30} on={open} />
        </g>
        <text x={40} y={90} textAnchor="middle" className="art-text art-small">
          College server
        </text>
        <text x={40} y={106} textAnchor="middle" className="art-text art-small art-dim">
          Llama
        </text>
      </g>
      <g transform="translate(206 8)">
        <g className={open ? "art-faded" : undefined}>
          <path d="M18 56 a18 18 0 0 1 4 -34 a24 24 0 0 1 44 -6 a20 20 0 0 1 26 22 a16 16 0 0 1 -6 18 z" className={open ? "art-panel" : "art-soft-line"} />
          <Rack x={36} y={22} on={!open} />
        </g>
        <text x={54} y={76} textAnchor="middle" className="art-text art-small">
          Provider's cloud
        </text>
        <text x={54} y={92} textAnchor="middle" className="art-text art-small art-dim">
          GPT-4
        </text>
      </g>
      <Arrow d={path} tone={open ? "accent" : "ink"} />
      {reducedMotion() ? null : (
        <circle r={4.5} className={open ? "art-accent" : "art-ink"}>
          <animateMotion key={model} dur={open ? "1.2s" : "1.8s"} repeatCount="indefinite" path={path} />
        </circle>
      )}
    </Art>
  );
}
