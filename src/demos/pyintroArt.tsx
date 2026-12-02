/**
 * Illustrations for the Introduction to Python and Output demos.
 * SoftwareArt uses the genaiArt style (.art-* classes); the small real-life analogies use the shared
 * Picture frame (.pic-* classes), so colours follow the theme and the colour meanings.
 */

import { Art, Arrow, ArrowHeads } from "./genaiArt";
import { Picture } from "./shared/Picture";

/* --------------------------------------------- 1. code → computer → app on screen */

export function SoftwareArt({ step, result }: { step: number; result: string }) {
  const on = (index: number) => step >= index;
  const shown = result.length > 16 ? `${result.slice(0, 15)}…` : result;
  return (
    <Art label={`Code goes to the computer, which runs it and shows the result in an app: ${result}.`} viewBox="0 0 330 112">
      <ArrowHeads />
      {/* code card */}
      <g>
        <rect x={6} y={18} width={88} height={64} rx={9} className={on(1) ? "art-code" : "art-panel"} />
        <text x={50} y={40} textAnchor="middle" className={on(1) ? "art-text py-art-code" : "art-text art-dim"}>
          {"</>"}
        </text>
        <rect x={20} y={50} width={58} height={4} rx={2} className={on(1) ? "art-accent" : "art-muted"} />
        <rect x={20} y={60} width={42} height={4} rx={2} className={on(1) ? "art-accent" : "art-muted"} />
        <text x={50} y={102} textAnchor="middle" className="art-text art-small">
          Code
        </text>
      </g>
      <Arrow d="M98 50 H120" tone={on(2) ? "accent" : "muted"} flowing={step === 2} />
      {/* computer */}
      <g>
        <rect x={126} y={14} width={78} height={56} rx={7} className={on(2) ? "art-soft-line" : "art-panel"} />
        <rect x={134} y={22} width={62} height={40} rx={4} className={on(2) ? "art-accent" : "art-sunken"} />
        <circle cx={165} cy={42} r={9} className={on(2) ? "art-on-accent" : "art-muted"} />
        <circle cx={165} cy={42} r={4} className={on(2) ? "art-accent" : "art-panel"} />
        <rect x={158} y={70} width={14} height={8} className="art-muted" />
        <rect x={146} y={78} width={38} height={5} rx={2} className="art-muted" />
        <text x={165} y={102} textAnchor="middle" className="art-text art-small">
          Computer runs it
        </text>
      </g>
      <Arrow d="M208 50 H230" tone={on(3) ? "accent" : "muted"} flowing={step === 3} />
      {/* app window */}
      <g>
        <rect x={236} y={14} width={88} height={68} rx={9} className="art-panel" />
        <rect x={236} y={14} width={88} height={16} rx={9} className="art-sunken" />
        <rect x={236} y={24} width={88} height={6} className="art-sunken" />
        {[246, 255, 264].map((cx) => (
          <circle key={cx} cx={cx} cy={22} r={2.6} className="art-muted" />
        ))}
        {on(3) ? (
          <text key={result} x={280} y={60} textAnchor="middle" className="art-text art-pop py-art-result">
            {shown}
          </text>
        ) : null}
        <text x={280} y={102} textAnchor="middle" className="art-text art-small">
          App on screen
        </text>
      </g>
    </Art>
  );
}

/** A small right-pointing arrow head drawn as a line, for the pictures. */
function Head({ x, y }: { x: number; y: number }) {
  return <path d={`M${x - 7} ${y - 6} L${x} ${y} L${x - 7} ${y + 6}`} className="pic-line" />;
}

/* -------------------------------------------- 1. recipe → cook → dish (analogy) */

export function RecipePic({ step }: { step: number }) {
  const on = (index: number) => step >= index;
  return (
    <Picture
      className="pyintro-pic"
      viewBox="0 0 320 112"
      label="Code is like a recipe. The computer follows it like a cook, and the app on screen is the finished dish."
      caption="Like cooking: the recipe is the code, the cook is the computer, the dish is the app."
    >
      {/* recipe card */}
      <g className={on(1) ? "pyintro-on" : "pyintro-off"}>
        <rect x={22} y={10} width={56} height={62} rx={6} className={on(1) ? "pic-main" : "pic-fill"} />
        {[24, 34, 44, 54].map((y) => (
          <line key={y} x1={32} x2={y === 54 ? 56 : 68} y1={y} y2={y} className="pic-line" />
        ))}
      </g>
      <text x={50} y={92} textAnchor="middle" className="pic-text">
        Recipe
      </text>
      <text x={50} y={108} textAnchor="middle" className="pic-text-sm">
        = code
      </text>
      <line x1={90} x2={122} y1={42} y2={42} className="pic-line" />
      <Head x={124} y={42} />
      {/* cook */}
      <g className={on(2) ? "pyintro-on pyintro-bob" : "pyintro-off"}>
        <rect x={146} y={6} width={28} height={16} rx={6} className={on(2) ? "pic-alt" : "pic-fill"} />
        <circle cx={160} cy={36} r={13} className={on(2) ? "pic-alt" : "pic-fill"} />
        <path d="M140 72 Q160 48 180 72 Z" className={on(2) ? "pic-alt" : "pic-fill"} />
      </g>
      <text x={160} y={92} textAnchor="middle" className="pic-text">
        Cook
      </text>
      <text x={160} y={108} textAnchor="middle" className="pic-text-sm">
        = computer
      </text>
      <line x1={198} x2={232} y1={42} y2={42} className="pic-line" />
      <Head x={234} y={42} />
      {/* dish */}
      <g className={on(3) ? "pyintro-on pyintro-pop" : "pyintro-off"}>
        <ellipse cx={270} cy={56} rx={34} ry={10} className={on(3) ? "pic-ok" : "pic-fill"} />
        <path d="M246 54 Q270 18 294 54 Z" className={on(3) ? "pic-ok" : "pic-fill"} />
        {on(3) ? <path d="M262 22 q4 -6 0 -12 M276 22 q4 -6 0 -12" className="pic-line pyintro-steam" /> : null}
      </g>
      <text x={270} y={92} textAnchor="middle" className="pic-text">
        Dish
      </text>
      <text x={270} y={108} textAnchor="middle" className="pic-text-sm">
        = app result
      </text>
    </Picture>
  );
}

/* -------------------------------------- 2. formal letter vs sticky note (analogy) */

export function LetterPic({ done }: { done: boolean }) {
  return (
    <Picture
      className="pyintro-pic"
      viewBox="0 0 320 118"
      label="Java is like a formal letter with an envelope and greetings around one sentence. Python is like a sticky note with just the sentence."
      caption="Java wraps the message like a formal letter; Python is a sticky note. Same message."
    >
      {/* formal letter: 5 lines, only the middle one is the message */}
      <rect x={14} y={8} width={118} height={78} rx={6} className="pic-fill" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect
          key={i}
          x={i === 2 ? 30 : 24}
          y={18 + i * 13}
          width={i === 2 ? 86 : i === 1 || i === 3 ? 80 : 60}
          height={7}
          rx={3}
          className={i === 2 ? "pic-main" : done ? "pic-bad pyintro-fade" : "pic-alt"}
        />
      ))}
      <text x={73} y={104} textAnchor="middle" className="pic-text">
        Java: 5 lines
      </text>
      <text x={160} y={52} textAnchor="middle" className="pic-text-sm">
        =
      </text>
      {/* sticky note: 1 line */}
      <g className={done ? "pyintro-pop" : undefined}>
        <rect x={196} y={18} width={100} height={60} rx={4} className="pic-look" />
        <rect x={208} y={44} width={76} height={7} rx={3} className="pic-main" />
      </g>
      <text x={246} y={104} textAnchor="middle" className="pic-text">
        Python: 1 line
      </text>
    </Picture>
  );
}

/* --------------------------------------------- 3. a receipt printer (analogy) */

export function ReceiptPic({ lines }: { lines: string[] }) {
  const shown = lines.slice(-4);
  const cut = (text: string) => (text.length > 20 ? `${text.slice(0, 19)}…` : text || " ");
  return (
    <Picture
      className="pyintro-pic"
      viewBox="0 0 280 150"
      label={`Like a receipt printer: each print() feeds one new line. ${lines.length} ${lines.length === 1 ? "line" : "lines"} printed.`}
      caption="Like a receipt printer: every print() feeds out one new line."
    >
      <rect x={14} y={6} width={252} height={30} rx={8} className="pic-alt" />
      <rect x={32} y={26} width={216} height={6} rx={3} className="pic-fill" />
      <rect x={38} y={32} width={204} height={112} className="pic-fill" />
      {shown.length === 0 ? (
        <text x={140} y={84} textAnchor="middle" className="pic-text-sm">
          (no lines yet)
        </text>
      ) : null}
      {shown.map((text, index) => (
        <text key={`${lines.length - shown.length + index}-${text}`} x={48} y={58 + index * 24} className="pic-mono pyintro-feed">
          {cut(text)}
        </text>
      ))}
    </Picture>
  );
}

/* ----------------------------------------- 4. calculator or copier (analogy) */

export function MachinesPic({ quoted, code, result, done }: { quoted: boolean; code: string; result: string; done: boolean }) {
  const calc = !quoted;
  return (
    <Picture
      className="pyintro-pic"
      viewBox="0 0 320 150"
      label={quoted ? `With quotes the text goes to the copier and comes out exactly as written.` : `Without quotes the expression goes to the calculator and comes out as ${result}.`}
      caption="No quotes: a calculator works it out. Quotes: a copier copies the text exactly."
    >
      <text x={160} y={18} textAnchor="middle" className="pic-mono">
        {code.length > 26 ? `${code.slice(0, 25)}…` : code}
      </text>
      <path d={calc ? "M150 26 L92 52" : "M170 26 L228 52"} className="pic-line pyintro-flow" />
      {/* calculator */}
      <g className={calc ? "pyintro-on" : "pyintro-off"}>
        <rect x={34} y={54} width={112} height={68} rx={10} className={calc ? "pic-main" : "pic-fill"} />
        <rect x={46} y={62} width={88} height={24} rx={5} className="pic-fill" />
        <text x={128} y={80} textAnchor="end" className="pic-mono">
          {calc && done ? (result.length > 9 ? `${result.slice(0, 8)}…` : result) : ""}
        </text>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={48 + i * 22} y={94} width={16} height={18} rx={4} className="pic-fill" />
        ))}
      </g>
      <text x={90} y={142} textAnchor="middle" className="pic-text">
        Calculator
      </text>
      {/* copier: a sheet with the text exactly */}
      <g className={calc ? "pyintro-off" : "pyintro-on"}>
        <rect x={174} y={54} width={112} height={68} rx={10} className={calc ? "pic-fill" : "pic-alt"} />
        <rect x={188} y={64} width={84} height={48} rx={3} className="pic-fill" />
        <text x={230} y={93} textAnchor="middle" className="pic-mono">
          {!calc && done ? (result.length > 9 ? `${result.slice(0, 8)}…` : result) : ""}
        </text>
      </g>
      <text x={230} y={142} textAnchor="middle" className="pic-text">
        Copier
      </text>
    </Picture>
  );
}

/* ------------------------------------------ 5. looking for a locker (analogy) */

export function LockerPic({ word, phase }: { word: string; phase: "read" | "look" | "stop" | "print" }) {
  const label =
    phase === "print"
      ? `"${word}" has quotes, so it is printed as text.`
      : phase === "stop"
        ? `No locker is labelled ${word}, so Python stops with a NameError.`
        : `Python looks for a locker (variable) labelled ${word}.`;
  const shortWord = word.length > 10 ? `${word.slice(0, 9)}…` : word;
  return (
    <Picture className="pyintro-pic" viewBox="0 0 320 132" label={label} caption="A word without quotes is a locker name. No locker with that name means NameError.">
      <text x={160} y={18} textAnchor="middle" className="pic-text">
        {phase === "print" ? `"${shortWord}" is text` : `Find locker: ${shortWord}`}
      </text>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={52 + i * 76} y={32} width={64} height={78} rx={6} className={phase === "stop" ? "pic-bad" : "pic-fill"} />
          <line x1={64 + i * 76} x2={104 + i * 76} y1={46} y2={46} className="pic-line" />
          <circle cx={104 + i * 76} cy={74} r={3} className="pic-line" />
          <text x={84 + i * 76} y={98} textAnchor="middle" className="pic-text-sm">
            empty
          </text>
        </g>
      ))}
      {phase === "look" || phase === "read" ? (
        <g className={phase === "look" ? "pyintro-scan" : undefined}>
          <circle cx={84} cy={66} r={16} className="pic-look" />
          <line x1={96} y1={78} x2={110} y2={92} className="pic-line" />
        </g>
      ) : null}
      {phase === "stop" ? (
        <g className="pyintro-pop">
          <circle cx={290} cy={70} r={18} className="pic-bad" />
          <path d="M282 62 L298 78 M298 62 L282 78" className="pic-line pyintro-x" />
        </g>
      ) : null}
      {phase === "print" ? (
        <g className="pyintro-pop">
          <circle cx={290} cy={70} r={18} className="pic-ok" />
          <path d="M281 70 L288 77 L300 63" className="pic-line pyintro-tick" />
        </g>
      ) : null}
    </Picture>
  );
}

/* -------------------------------------------------- 6. bus ticket (analogy) */

export function BusPic({ tickets, price }: { tickets: number; price: number }) {
  return (
    <Picture
      className="pyintro-pic"
      viewBox="0 0 320 96"
      label={`A bus conductor works out the fare: ${tickets} tickets times ${price} is ${tickets * price}. Python does this calculation for us.`}
      caption="The conductor works the fare out each time; so does Python."
    >
      <rect x={8} y={14} width={150} height={56} rx={12} className="pic-main" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={20 + i * 32} y={24} width={24} height={18} rx={3} className="pic-fill" />
      ))}
      <circle cx={42} cy={74} r={10} className="pic-fill" />
      <circle cx={124} cy={74} r={10} className="pic-fill" />
      <g key={tickets} className="pyintro-pop">
        <rect x={180} y={10} width={132} height={70} rx={6} className="pic-look" />
        <text x={246} y={38} textAnchor="middle" className="pic-mono">
          {tickets} × ₹{price}
        </text>
        <text x={246} y={64} textAnchor="middle" className="pic-text">
          = ₹{tickets * price}
        </text>
      </g>
    </Picture>
  );
}
