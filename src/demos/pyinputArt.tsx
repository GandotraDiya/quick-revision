/**
 * Small real-life pictures for the Input and Type Conversion demos.
 * Inline SVG in the shared Picture frame; colours come from the pic-* classes (theme tokens).
 */

import { Picture } from "./shared/Picture";

export type TypeName = "str" | "int" | "float";

const short = (text: string, max = 10) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

/** A type label like a parcel tag. (x, y) is the top-left corner. */
function Tag({ x, y, type }: { x: number; y: number; type: string }) {
  const tone = type === "str" ? "pic-main" : type === "int" ? "pic-alt" : type === "float" ? "pyinput-float" : type === "error" ? "pic-bad" : "pic-fill";
  const w = type === "ValueError" || type === "error" ? 100 : 16 + type.length * 9.5;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g key={type} className="pyinput-pop">
        <rect width={w} height={22} rx={11} className={tone} />
        <text x={w / 2} y={16} textAnchor="middle" className="pic-mono pyinput-tagtext">
          {type === "error" ? "ValueError" : type}
        </text>
      </g>
    </g>
  );
}

/* ------------------------------------------------ 1. keyboard → input() → locker */

export function KeyboardPicture({ value, stage }: { value: string | null; stage: number }) {
  // stage 0: waiting at the keyboard, 1: travelling through input(), 2: stored in the locker.
  const shown = value == null ? "?" : `"${short(value, 8)}"`;
  return (
    <Picture
      label={value == null ? "input() is waiting for the user to type and press Enter." : `The user typed ${value}. x stores the string "${value}".`}
      viewBox="0 0 330 120"
      className="pyinput-pic"
      caption="Whatever the keys type, input() hands back text: a str."
    >
      <rect x={6} y={52} width={96} height={56} rx={8} className="pic-fill" />
      {[0, 1, 2].map((row) =>
        [0, 1, 2, 3, 4].map((col) => <rect key={`${row}-${col}`} x={14 + col * 17} y={60 + row * 15} width={13} height={10} rx={2} className={row === 2 && col > 0 && col < 4 ? "pic-main" : "pic-line"} />),
      )}
      <rect x={6} y={14} width={96} height={30} rx={7} className="pic-fill" />
      <text x={54} y={35} textAnchor="middle" className="pic-mono">
        {value == null ? "_" : short(value, 9)}
      </text>
      <path d="M106 66 H130" className="pic-line" />
      <path d="M126 61 L132 66 L126 71" className="pic-line" />
      <rect x={134} y={50} width={74} height={32} rx={16} className={stage === 1 ? "pic-look" : value == null ? "pic-look pyinput-blink" : "pic-main"} />
      <text x={171} y={71} textAnchor="middle" className="pic-mono">
        input()
      </text>
      <path d="M212 66 H234" className="pic-line" />
      <path d="M230 61 L236 66 L230 71" className="pic-line" />
      <rect x={240} y={34} width={84} height={66} rx={9} className={stage >= 2 ? "pic-main" : "pic-fill"} />
      <text x={282} y={54} textAnchor="middle" className="pic-text-sm">
        x
      </text>
      {stage >= 2 ? (
        <text key={shown} x={282} y={80} textAnchor="middle" className="pic-mono pyinput-fly">
          {shown}
        </text>
      ) : null}
      {stage >= 2 && value != null ? <Tag x={256} y={6} type="str" /> : null}
      {stage === 1 && value != null ? (
        <text key={`t-${value}`} x={171} y={104} textAnchor="middle" className="pic-mono pyinput-travel">
          "{short(value, 8)}"
        </text>
      ) : null}
    </Picture>
  );
}

/* ------------------------------------------------------------ 2. converter machine */

export function MachinePicture({
  inText,
  inType,
  fn,
  outText,
  outType,
  stage,
}: {
  inText: string;
  inType: string;
  fn: string;
  outText: string | null;
  outType: string | null;
  stage: number;
}) {
  const error = outType == null;
  return (
    <Picture
      label={error ? `${fn} cannot convert ${inText}: ValueError.` : `${fn} turns ${inText} (${inType}) into ${outText} (${outType}).`}
      viewBox="0 0 330 130"
      className="pyinput-pic"
      caption="A converter machine: the value goes in, a new type comes out (or it jams)."
    >
      <g className="pyinput-slide" style={{ transform: stage >= 1 ? "translateX(24px)" : "none", opacity: stage >= 1 ? 0.35 : 1 }}>
        <rect x={4} y={40} width={84} height={42} rx={8} className="pic-fill" />
        <text x={46} y={66} textAnchor="middle" className="pic-mono">
          {short(inText, 9)}
        </text>
        <Tag x={46 - (16 + inType.length * 9.5) / 2} y={90} type={inType} />
      </g>
      <rect x={118} y={22} width={96} height={80} rx={10} className={stage === 1 ? "pic-look" : "pic-alt"} />
      <text x={166} y={44} textAnchor="middle" className="pic-text">
        {fn}
      </text>
      <g className={stage === 1 ? "pyinput-gear is-on" : "pyinput-gear"} style={{ transformOrigin: "166px 72px" }}>
        <circle cx={166} cy={72} r={14} className="pic-line" style={{ strokeDasharray: "6 4" }} />
        <circle cx={166} cy={72} r={4} className="pic-fill" />
      </g>
      <path d="M90 61 H114" className="pic-line" />
      <path d="M218 61 H240" className="pic-line" />
      {stage >= 2 ? (
        <g key={`${fn}-${inText}`} className={error ? "pyinput-jam" : "pyinput-pop"}>
          <rect x={244} y={40} width={82} height={42} rx={8} className={error ? "pic-bad" : "pic-ok"} />
          <text x={285} y={66} textAnchor="middle" className="pic-mono">
            {error ? "✕ stop" : short(outText ?? "", 9)}
          </text>
          <Tag x={error ? 235 : 285 - (16 + (outType ?? "").length * 9.5) / 2} y={90} type={outType ?? "error"} />
        </g>
      ) : (
        <rect x={244} y={40} width={82} height={42} rx={8} className="pic-line" style={{ strokeDasharray: "5 5" }} />
      )}
    </Picture>
  );
}

/* --------------------------------------------------------- 3. int() cuts, not rounds */

export function CutPicture() {
  return (
    <Picture label="A ruler from 7 to 8. 7.9 is cut back to 7 by int(); it is not rounded up to 8." viewBox="0 0 300 96" className="pyinput-pic" caption="int(7.9): scissors cut off .9; nothing is rounded.">
      <line x1={30} y1={50} x2={270} y2={50} className="pic-line" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((tick) => (
        <line key={tick} x1={30 + tick * 24} y1={tick % 10 === 0 ? 38 : 44} x2={30 + tick * 24} y2={56} className="pic-line" />
      ))}
      <text x={30} y={78} textAnchor="middle" className="pic-mono">
        7
      </text>
      <text x={270} y={78} textAnchor="middle" className="pic-mono">
        8
      </text>
      <rect x={30} y={42} width={216} height={10} rx={4} className="pic-look" />
      <rect x={30} y={42} width={216} height={10} rx={4} className="pic-main pyinput-shrink" />
      <text x={246} y={30} textAnchor="middle" className="pic-mono">
        7.9
      </text>
      <path d="M200 20 L215 34 M215 20 L200 34" className="pic-line pyinput-snip" />
      <path d="M262 30 L278 46 M278 30 L262 46" className="pyinput-cross" />
    </Picture>
  );
}

/* ---------------------------------------------- 4. joining text cards vs adding coins */

export function JoinPicture({ a, b, stage }: { a: string; b: string; stage: number }) {
  const joined = stage >= 2;
  return (
    <Picture label={`Text cards "${a}" and "${b}" are glued end to end: "${a}${b}".`} viewBox="0 0 220 76" className="pyinput-pic pyinput-mini">
      <g className="pyinput-slide" style={{ transform: joined ? "translateX(34px)" : "none" }}>
        <rect x={6} y={14} width={64} height={34} rx={6} className="pic-main" />
        <text x={38} y={37} textAnchor="middle" className="pic-mono">
          "{short(a, 5)}"
        </text>
      </g>
      <g className="pyinput-slide" style={{ transform: joined ? "translateX(-14px)" : "none" }}>
        <rect x={118} y={14} width={64} height={34} rx={6} className="pic-main" />
        <text x={150} y={37} textAnchor="middle" className="pic-mono">
          "{short(b, 5)}"
        </text>
      </g>
      {!joined ? (
        <text x={94} y={37} textAnchor="middle" className="pic-text">
          +
        </text>
      ) : (
        <text x={110} y={70} textAnchor="middle" className="pic-text-sm pyinput-pop">
          glued, not added
        </text>
      )}
    </Picture>
  );
}

export function CoinsPicture({ a, b, sum, stage }: { a: string; b: string; sum: string | null; stage: number }) {
  const merged = stage >= 2 && sum != null;
  return (
    <Picture label={`Numbers ${a} and ${b} are added like coins in a jar: ${sum ?? "?"}.`} viewBox="0 0 220 76" className="pyinput-pic pyinput-mini">
      {!merged ? (
        <>
          <circle cx={40} cy={32} r={22} className="pic-alt" />
          <text x={40} y={38} textAnchor="middle" className="pic-mono">
            {short(a, 4)}
          </text>
          <text x={94} y={38} textAnchor="middle" className="pic-text">
            +
          </text>
          <circle cx={148} cy={32} r={22} className="pic-alt" />
          <text x={148} y={38} textAnchor="middle" className="pic-mono">
            {short(b, 4)}
          </text>
        </>
      ) : (
        <g key={sum} className="pyinput-pop">
          <circle cx={94} cy={32} r={28} className="pic-ok" />
          <text x={94} y={38} textAnchor="middle" className="pic-mono">
            {short(sum, 6)}
          </text>
          <text x={94} y={72} textAnchor="middle" className="pic-text-sm">
            added
          </text>
        </g>
      )}
    </Picture>
  );
}

/* ------------------------------------------------------------- 5. puzzle pieces */

export function PuzzlePicture({ fixed }: { fixed: boolean }) {
  return (
    <Picture
      label={fixed ? "All the pieces are text, so they fit together." : "The number piece has a different shape and does not fit between text pieces."}
      viewBox="0 0 300 84"
      className="pyinput-pic"
      caption={fixed ? "str(age) gives the number a text shape, so + can join it." : "A number piece does not fit between text pieces."}
    >
      <path d="M8 20 H70 V32 a8 8 0 0 1 0 16 V64 H8 Z" className="pic-main" />
      <text x={36} y={47} textAnchor="middle" className="pic-mono">
        str
      </text>
      <g key={String(fixed)} className={fixed ? "pyinput-pop" : "pyinput-jam"} style={{ transform: fixed ? "none" : "translateY(-8px)" }}>
        {fixed ? (
          <path d="M84 20 H146 V32 a8 8 0 0 1 0 16 V64 H84 V48 a8 8 0 0 0 0 -16 Z" className="pic-main" />
        ) : (
          <circle cx={116} cy={42} r={24} className="pic-bad" />
        )}
        <text x={114} y={47} textAnchor="middle" className="pic-mono">
          {fixed ? "str" : "int"}
        </text>
      </g>
      <path d="M160 20 H222 V64 H160 V48 a8 8 0 0 0 0 -16 Z" className="pic-main" />
      <text x={192} y={47} textAnchor="middle" className="pic-mono">
        str
      </text>
      <text x={262} y={47} textAnchor="middle" className={fixed ? "pic-text" : "pic-text"}>
        {fixed ? "✓" : "✕"}
      </text>
    </Picture>
  );
}

/* --------------------------------------------------------------- 6. thermometer */

export function ThermoPicture({ celsius, fahrenheit }: { celsius: number | null; fahrenheit: string | null }) {
  const level = celsius == null ? 0.08 : Math.max(0.05, Math.min(1, (celsius + 10) / 60));
  const top = 14;
  const height = 92;
  const fill = height * level;
  return (
    <Picture label={fahrenheit ? `${celsius} °C is ${fahrenheit} °F.` : celsius != null ? `${celsius} °C` : "No temperature yet."} viewBox="0 0 150 140" className="pyinput-pic pyinput-thermo">
      <rect x={30} y={top} width={18} height={height + 8} rx={9} className="pic-fill" />
      <rect x={35} y={top + height - fill + 4} width={8} height={fill} rx={4} className={celsius != null ? "pic-bad pyinput-level" : "pic-line pyinput-level"} />
      <circle cx={39} cy={top + height + 18} r={15} className={celsius != null ? "pic-bad" : "pic-fill"} />
      <text x={66} y={44} className="pic-text-sm">
        °C
      </text>
      <text x={66} y={64} className="pic-mono">
        {celsius == null ? "?" : celsius}
      </text>
      <text x={66} y={92} className="pic-text-sm">
        °F
      </text>
      <text key={fahrenheit ?? "x"} x={66} y={112} className="pic-mono pyinput-pop">
        {fahrenheit ?? "?"}
      </text>
    </Picture>
  );
}

/* ----------------------------------------------------------------- 7. parcels with type tags */

export function ParcelPicture({ parcels }: { parcels: { name: string; type: string | null; look: boolean }[] }) {
  return (
    <Picture
      label={`Parcels with type labels: ${parcels.map((p) => `${p.name} is ${p.type ?? "not set"}`).join(", ")}.`}
      viewBox="0 0 330 96"
      className="pyinput-pic"
      caption="type() reads the label on each parcel."
    >
      {parcels.map((parcel, index) => {
        const x = 8 + index * 80;
        return (
          <g key={parcel.name}>
            <rect x={x} y={36} width={66} height={48} rx={6} className={parcel.type ? (parcel.look ? "pic-look" : "pic-fill") : "pic-line"} style={parcel.type ? undefined : { strokeDasharray: "5 4" }} />
            <path d={`M${x} 52 H${x + 66} M${x + 33} 36 V84`} className="pic-line" />
            <text x={x + 33} y={28} textAnchor="middle" className="pic-mono">
              {parcel.name}
            </text>
            {parcel.type ? (
              <g className={parcel.look ? "pyinput-swing" : undefined} style={{ transformOrigin: `${x + 33}px 52px` }}>
                <Tag x={x + 33 - (16 + parcel.type.length * 9.5) / 2} y={60} type={parcel.type} />
              </g>
            ) : null}
          </g>
        );
      })}
    </Picture>
  );
}
