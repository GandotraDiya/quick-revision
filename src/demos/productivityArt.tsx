/**
 * Illustrations for the AI Tools for Productivity demos. Same style as genaiArt.tsx: inline SVG,
 * coloured by theme tokens through the .art-* classes. Mock screens use plain text, never real logos.
 */

import { Art, Arrow, ArrowHeads, Robot } from "./genaiArt";

function Mark({ x, y, ok }: { x: number; y: number; ok: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="art-pop">
        <circle r={9} className={ok ? "art-good" : "art-bad"} />
        <path d={ok ? "M-4 0 l3 3 l5 -6" : "M-3.5 -3.5 l7 7 M3.5 -3.5 l-7 7"} className="art-stroke-white" />
      </g>
    </g>
  );
}

function Chip({ x, y, n, on }: { x: number; y: number; n: number; on: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={26} height={18} rx={5} className={on ? "art-soft-line" : "art-panel"} />
      <text x={13} y={13} textAnchor="middle" className="art-text art-small">
        {n}
      </text>
    </g>
  );
}

/* ------------------------------------------------------ 1. live search */

export function SearchArt({ phase }: { phase: "idle" | "searching" | "answered" }) {
  return (
    <Art label="A search-enabled tool looks up live web pages and answers with numbered citations." viewBox="0 0 320 120">
      <ArrowHeads />
      <g transform="translate(52 58)">
        <circle r={34} className="art-soft-line" />
        <ellipse rx={14} ry={34} className="art-line" />
        <path d="M-34 0 H34 M-30 -16 H30 M-30 16 H30" className="art-line" />
      </g>
      <g className={phase === "searching" ? "art-bob" : undefined}>
        <circle cx={78} cy={36} r={13} className="art-glass" />
        <line x1={87} y1={45} x2={98} y2={56} className="art-handle" />
      </g>
      <text x={52} y={112} textAnchor="middle" className="art-text art-small">
        Live web
      </text>
      <Arrow d="M110 58 H142" flowing={phase === "searching"} tone={phase === "idle" ? "muted" : "accent"} />
      <rect x={150} y={18} width={160} height={84} rx={10} className="art-panel" />
      <rect x={162} y={32} width={120} height={6} rx={3} className={phase === "answered" ? "art-accent" : "art-sunken"} />
      <rect x={162} y={46} width={100} height={6} rx={3} className={phase === "answered" ? "art-accent" : "art-sunken"} />
      <Chip x={162} y={70} n={1} on={phase === "answered"} />
      <Chip x={194} y={70} n={2} on={phase === "answered"} />
      <text x={290} y={84} textAnchor="end" className="art-text art-small art-dim">
        {phase === "answered" ? "sources" : "…"}
      </text>
    </Art>
  );
}

/* ---------------------------------------------------- 2. deep research */

export function DeepArt({ read, total, done }: { read: number; total: number; done: boolean }) {
  return (
    <Art label={`Deep research: ${read} of ${total} sources read${done ? ", report ready" : ""}.`} viewBox="0 0 320 120">
      <ArrowHeads />
      {Array.from({ length: total }, (_, index) => {
        const x = 10 + (index % 6) * 22;
        const y = 12 + Math.floor(index / 6) * 26;
        return (
          <g key={index} transform={`translate(${x} ${y})`}>
            <path d="M0 0 H12 L17 5 V22 H0 Z" className={index < read ? "art-soft-line" : "art-panel"} />
            {index < read ? <rect x={3} y={10} width={10} height={2.5} rx={1} className="art-accent" /> : null}
          </g>
        );
      })}
      <text x={72} y={114} textAnchor="middle" className="art-text art-small">
        {read} of {total} sources read
      </text>
      <Arrow d="M150 58 H170" flowing={!done && read > 0} tone={read > 0 ? "accent" : "muted"} />
      <Robot x={178} y={36} size={40} mood={done ? "happy" : read > 0 ? "busy" : "calm"} />
      <Arrow d="M224 58 H242" flowing={false} tone={done ? "accent" : "muted"} />
      <g transform="translate(250 10)">
        <path d="M0 0 H48 L60 12 V96 H0 Z" className={done ? "art-panel" : "art-sunken"} />
        {done
          ? [16, 30, 44, 58, 72].map((y, index) => (
              <g key={y} className="art-pop">
                <rect x={8} y={y} width={12} height={4} rx={2} className="art-ink" />
                <rect x={24} y={y} width={index % 2 ? 22 : 28} height={4} rx={2} className="art-accent" />
              </g>
            ))
          : null}
        <text x={30} y={110} textAnchor="middle" className="art-text art-small">
          {done ? "Report" : "…"}
        </text>
      </g>
    </Art>
  );
}

/* ------------------------------------------- 3. short answer vs long report */

export function DepthArt({ active }: { active: "search" | "deep" | null }) {
  const card = (x: number, kind: "search" | "deep", label: string, sub: string, lines: number) => (
    <g transform={`translate(${x} 8)`} className={active && active !== kind ? "art-faded" : undefined}>
      <rect width={140} height={104} rx={10} className={active === kind ? "art-soft-line" : "art-panel"} />
      <g transform="translate(22 24)">
        <circle r={12} className="art-panel" />
        <line x1={0} y1={0} x2={0} y2={-8} className="art-hand" />
        <line x1={0} y1={0} x2={6} y2={0} className="art-hand" />
      </g>
      <text x={42} y={22} className="art-text art-small">
        {label}
      </text>
      <text x={42} y={38} className="art-text art-small art-dim">
        {sub}
      </text>
      {Array.from({ length: lines }, (_, index) => (
        <rect key={index} x={12} y={50 + index * 9} width={index % 3 === 2 ? 70 : 112} height={4} rx={2} className="art-accent" />
      ))}
    </g>
  );
  return (
    <Art label="A search answer is short and takes seconds. A deep research report is detailed and takes minutes." viewBox="0 0 320 120">
      {card(10, "search", "Search", "Seconds", 1)}
      {card(170, "deep", "Deep research", "Minutes", 5)}
    </Art>
  );
}

/* ------------------------------------------------- 4. sources and checks */

export function SourcesArt({ marks }: { marks: (boolean | null)[] }) {
  const names = ["Govt. site", "Textbook", "Random blog"];
  return (
    <Art label="An answer with three numbered citations, each linked to a source card." viewBox="0 0 320 120">
      <rect x={8} y={14} width={124} height={92} rx={10} className="art-panel" />
      <rect x={18} y={28} width={98} height={5} rx={2.5} className="art-accent" />
      <rect x={18} y={40} width={80} height={5} rx={2.5} className="art-accent" />
      {[0, 1, 2].map((index) => (
        <Chip key={index} x={18 + index * 32} y={62} n={index + 1} on />
      ))}
      {names.map((name, index) => {
        const y = 10 + index * 36;
        return (
          <g key={name}>
            <path d={`M132 ${71} C 150 ${71}, 150 ${y + 15}, 168 ${y + 15}`} className="art-line" />
            <rect x={170} y={y} width={118} height={30} rx={7} className="art-panel" />
            <text x={180} y={y + 19} className="art-text art-small">
              [{index + 1}] {name}
            </text>
            {marks[index] != null ? <Mark x={302} y={y + 15} ok={Boolean(marks[index])} /> : null}
          </g>
        );
      })}
    </Art>
  );
}

/* --------------------------------------------- 5. Riya's shared screen */

export function ScreenArt({ shared, issues }: { shared: "none" | "form" | "resume" | "all"; issues: boolean }) {
  const ring = (on: boolean) => (on ? "art-soft-line" : "art-panel");
  return (
    <Art label={`Riya's screen with a form window and a resume window. ${shared === "none" ? "Nothing is shared." : shared === "all" ? "The whole screen is shared." : `Only the ${shared} window is shared.`}`} viewBox="0 0 320 150">
      <rect x={4} y={4} width={312} height={124} rx={10} className={shared === "all" ? "art-soft-line" : "art-sunken"} />
      <rect x={140} y={128} width={40} height={10} className="art-ink" />
      <rect x={110} y={138} width={100} height={6} rx={3} className="art-ink" />
      <g className={shared === "resume" ? "art-faded" : undefined}>
        <rect x={14} y={14} width={150} height={104} rx={6} className={ring(shared === "form")} />
        <rect x={14} y={14} width={150} height={16} rx={6} className="art-sunken" />
        <text x={22} y={26} className="art-text art-small">
          Internship form
        </text>
        {[
          { y: 40, label: "Name", bad: false },
          { y: 62, label: "Expected outcomes *", bad: issues },
          { y: 84, label: "Start date", bad: issues },
        ].map((field) => (
          <g key={field.label}>
            <text x={22} y={field.y + 8} className="art-text art-small art-dim">
              {field.label}
            </text>
            <rect x={22} y={field.y + 12} width={130} height={8} rx={2} className={field.bad ? "art-bad-soft" : "art-panel"} />
          </g>
        ))}
      </g>
      <g className={shared === "form" ? "art-faded" : undefined}>
        <rect x={174} y={14} width={132} height={104} rx={6} className={ring(shared === "resume")} />
        <rect x={174} y={14} width={132} height={16} rx={6} className="art-sunken" />
        <text x={182} y={26} className="art-text art-small">
          Resume
        </text>
        {[40, 52, 64, 80, 92, 104].map((y, index) => (
          <rect key={y} x={184} y={y} width={index === 3 ? 50 : index % 2 ? 90 : 110} height={5} rx={2.5} className={index === 3 ? "art-ink" : "art-muted"} />
        ))}
      </g>
      {shared !== "none" ? (
        <g transform={shared === "resume" ? "translate(174 118)" : shared === "form" ? "translate(14 118)" : "translate(4 118)"}>
          <rect y={-6} width={62} height={16} rx={8} className="art-accent" />
          <text x={31} y={6} textAnchor="middle" className="art-text art-small art-on-accent-text">
            Sharing
          </text>
        </g>
      ) : null}
    </Art>
  );
}

/* ------------------------------------------- 6. desktop before sharing */

export type DeskWindow = "bank" | "chat" | "email" | "slides";

export function DesktopArt({ closed, oneWindow }: { closed: Set<DeskWindow>; oneWindow: boolean }) {
  const windows: { id: DeskWindow; x: number; y: number; title: string; body: string; risky: boolean }[] = [
    { id: "bank", x: 14, y: 14, title: "Banking app", body: "Balance ₹ ••••", risky: true },
    { id: "chat", x: 164, y: 14, title: "Personal chat", body: "OTP: 4821", risky: true },
    { id: "email", x: 14, y: 70, title: "Email", body: "Personal inbox", risky: true },
    { id: "slides", x: 164, y: 70, title: "Presentation", body: "Slide 3 of 10", risky: false },
  ];
  return (
    <Art label="A desktop with a banking app, a chat with an OTP, an email window and a presentation." viewBox="0 0 320 150">
      <rect x={4} y={4} width={312} height={124} rx={10} className={oneWindow ? "art-sunken" : "art-soft-line"} />
      <rect x={140} y={128} width={40} height={10} className="art-ink" />
      <rect x={110} y={138} width={100} height={6} rx={3} className="art-ink" />
      {windows.map((win) => {
        const gone = closed.has(win.id);
        const shared = win.id === "slides" && oneWindow;
        return (
          <g key={win.id} className="art-slide" style={{ opacity: gone ? 0 : 1 }}>
            <rect x={win.x} y={win.y} width={142} height={48} rx={6} className={shared ? "art-soft-line" : win.risky ? "art-bad-soft" : "art-panel"} />
            <text x={win.x + 8} y={win.y + 17} className="art-text art-small">
              {win.title}
            </text>
            <text x={win.x + 8} y={win.y + 36} className="art-text art-small art-dim">
              {win.body}
            </text>
          </g>
        );
      })}
    </Art>
  );
}

/* ------------------------------------------------- 7. voice pipeline */

export function VoiceArt({ stage, speaking }: { stage: number; speaking: boolean }) {
  const nodes = [
    { label: "Speech", x: 34 },
    { label: "Text", x: 118 },
    { label: "Model", x: 202 },
    { label: "Speech", x: 286 },
  ];
  return (
    <Art label="Voice mode: your speech becomes text, the model replies, and the reply becomes speech." viewBox="0 0 320 110">
      <ArrowHeads />
      {nodes.slice(0, -1).map((node, index) => (
        <Arrow key={index} d={`M${node.x + 26} 46 H${nodes[index + 1].x - 26}`} flowing={stage === index + 1} tone={stage > index ? "accent" : "muted"} />
      ))}
      {nodes.map((node, index) => {
        const on = stage === index;
        return (
          <g key={index} transform={`translate(${node.x} 46)`}>
            <circle r={22} className={on ? "art-soft-line" : stage > index ? "art-panel" : "art-sunken"} />
            {index === 0 ? (
              <>
                <rect x={-5} y={-12} width={10} height={16} rx={5} className="art-ink" />
                <path d="M-9 0 a9 9 0 0 0 18 0 M0 9 V14" className="art-stroke-ink" />
              </>
            ) : index === 1 ? (
              <>
                <rect x={-10} y={-11} width={20} height={22} rx={2} className="art-panel" />
                <path d="M-6 -5 H6 M-6 0 H6 M-6 5 H2" className="art-stroke-accent" />
              </>
            ) : index === 2 ? (
              <g transform="translate(-14 -12)">
                <Robot x={0} y={4} size={28} mood={on ? "busy" : "calm"} />
              </g>
            ) : (
              <path d="M-10 -5 H-4 L4 -12 V12 L-4 5 H-10 Z" className="art-ink" />
            )}
            {(index === 0 || index === 3) && on && speaking
              ? [8, 14, 20].map((r, i) => (
                  <path key={r} d={`M${index === 0 ? -26 - i * 3 : 16 + i * 3} -6 q4 6 0 12`} className="art-stroke-accent art-twinkle" style={{ animationDelay: `${i * 0.15}s` }} />
                ))
              : null}
            <text y={40} textAnchor="middle" className="art-text art-small">
              {node.label}
            </text>
          </g>
        );
      })}
    </Art>
  );
}

/* ------------------------------------------------------ 8. planner strip */

export function PlanArt({ slots, filled }: { slots: string[]; filled: (string | null)[] }) {
  const width = 300 / slots.length;
  return (
    <Art label={`A plan with ${slots.length} slots.`} viewBox="0 0 320 90">
      {slots.map((slot, index) => {
        const x = 10 + index * width;
        return (
          <g key={slot}>
            <rect x={x + 2} y={10} width={width - 4} height={70} rx={8} className={filled[index] ? "art-soft-line" : "art-panel"} />
            <text x={x + width / 2} y={30} textAnchor="middle" className="art-text art-small">
              {slot}
            </text>
            <text x={x + width / 2} y={58} textAnchor="middle" className={filled[index] ? "art-text art-small art-pop" : "art-text art-small art-dim"}>
              {filled[index] ?? "?"}
            </text>
          </g>
        );
      })}
    </Art>
  );
}
