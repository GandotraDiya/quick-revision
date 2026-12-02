/**
 * Illustrations for the Variables and Data Types demos: inline SVG coloured only by theme tokens
 * (see src/styles/py-pyvars.css). OpArt is also used by the Strings topic, so its props stay the same.
 */

import { Art } from "./genaiArt";
import { Picture } from "./shared/Picture";

export type VarType = "str" | "int" | "float" | "bool";
export type Tile = { text: string; type: VarType };

const short = (text: string, max = 8) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

function TypeTag({ x, y, type, width }: { x: number; y: number; type: VarType | "error"; width?: number }) {
  const w = width ?? (type === "error" ? 92 : type === "float" ? 52 : 44);
  return (
    <g transform={`translate(${x - w / 2} ${y})`}>
      <g key={type} className="pv-pop">
        <rect width={w} height={20} rx={10} className={`pv-tag is-${type}`} />
        <text x={w / 2} y={15} textAnchor="middle" className={`pv-tag-text is-${type}`}>
          {type === "error" ? "TypeError" : type}
        </text>
      </g>
    </g>
  );
}

/**
 * Two values and +. "join" pushes the tiles together, "add" shows + and =, "error" ends in a red TypeError.
 * `stage` (optional, 0–3) reveals the process one part at a time: 0 left value, 1 right value,
 * 2 Python checks the two types, 3 the result. Without it everything shows.
 */
export function OpArt({ left, right, mode, result, stage = 3 }: { left: Tile; right: Tile; mode: "join" | "add" | "error"; result: Tile | null; stage?: number }) {
  const join = mode === "join";
  const label =
    mode === "error"
      ? `${left.text} (${left.type}) + ${right.text} (${right.type}) cannot work: TypeError.`
      : `${left.text} + ${right.text} ${join ? "joins to" : "adds to"} ${result?.text}.`;
  const checking = stage === 2;
  const done = stage >= 3;
  return (
    <Art label={label} viewBox="0 0 300 84">
      <g key={`${left.text}|${right.text}|${mode}`}>
        <g className="pv-in">
          <rect x={2} y={8} width={72} height={38} rx={8} className={`pv-tile is-${left.type}${checking ? " is-look" : ""}`} />
          <text x={38} y={33} textAnchor="middle" className="pv-val">
            {short(left.text)}
          </text>
          <TypeTag x={38} y={56} type={left.type} />
        </g>
        {stage >= 1 ? (
          <>
            {done && join ? null : (
              <text x={88} y={34} textAnchor="middle" className={mode === "error" && stage >= 2 ? "pv-plus is-bad" : checking ? "pv-plus is-look" : "pv-plus"}>
                +
              </text>
            )}
            <g transform={done && join ? "translate(-28 0)" : undefined}>
              <g key={done && join ? "joined" : "apart"} className={done && join ? "pv-join" : done && mode === "error" ? "pv-shake" : "pv-in"}>
                <rect x={102} y={8} width={72} height={38} rx={8} className={`pv-tile is-${right.type}${checking ? " is-look" : ""}`} />
                <text x={138} y={33} textAnchor="middle" className="pv-val">
                  {short(right.text)}
                </text>
                <TypeTag x={138} y={56} type={right.type} />
              </g>
            </g>
          </>
        ) : null}
        <path d="M182 27 H202" className={done ? (mode === "error" ? "pv-arrow is-bad" : "pv-arrow is-on") : "pv-arrow"} />
        <path d="M197 22 L203 27 L197 32" className={done ? (mode === "error" ? "pv-arrow is-bad" : "pv-arrow is-on") : "pv-arrow"} />
        {done ? (
          <g key={`r-${result?.text ?? "x"}`} className="pv-pop">
            <rect x={210} y={4} width={88} height={46} rx={10} className={result ? `pv-result is-${result.type}` : "pv-result is-error"} />
            <text x={254} y={33} textAnchor="middle" className={result ? "pv-val is-big" : "pv-val is-bad"}>
              {result ? short(result.text, 8) : "✕"}
            </text>
            <TypeTag x={254} y={58} type={result ? result.type : "error"} />
          </g>
        ) : (
          <g>
            <rect x={210} y={4} width={88} height={46} rx={10} className="pv-result is-wait" />
            <text x={254} y={33} textAnchor="middle" className="pv-val is-muted">
              ?
            </text>
          </g>
        )}
      </g>
    </Art>
  );
}

/* ------------------------------------------------------------- pictures */

/** A labelled box: the name is on the tag and the value drops inside. */
export function LockerPic({ name, value }: { name: string | null; value: string | null }) {
  return (
    <Picture className="pv-pic" label={name ? `A box labelled ${name} holding ${value}.` : "An empty labelled box."} viewBox="0 0 240 118" caption="A variable is a labelled box: the name on the tag, the value inside.">
      <path d="M62 34 V110 H178 V34" className="pic-fill" />
      <path d="M56 34 H184" className="pic-line" />
      <rect x={82} y={4} width={76} height={26} rx={6} className="pic-main" />
      <text x={120} y={23} textAnchor="middle" className="pic-mono">
        {name ? short(name, 7) : "name"}
      </text>
      <path d="M120 30 V34" className="pic-line" />
      {value ? (
        <g key={`${name}=${value}`} className="pv-drop">
          <rect x={84} y={62} width={72} height={36} rx={18} className="pic-look" />
          <text x={120} y={86} textAnchor="middle" className="pic-mono">
            {short(value, 7)}
          </text>
        </g>
      ) : null}
      <text x={4} y={22} className="pic-text-sm">
        name
      </text>
      <path d="M46 17 H78" className="pic-line" />
      <text x={190} y={84} className="pic-text-sm">
        value
      </text>
      <path d="M188 80 H160" className="pic-line" />
    </Picture>
  );
}

/** A name tag on a locker door: green when Python can read it, red when it cannot. */
export function NameTagPic({ name, ok }: { name: string; ok: boolean }) {
  return (
    <Picture className="pv-pic" label={`Name tag ${name}: ${ok ? "valid" : "invalid"}.`} viewBox="0 0 240 104" caption="A name tag Python can read: no spaces, no digit first, not a keyword.">
      <rect x={30} y={6} width={180} height={92} rx={10} className="pic-fill" />
      <circle cx={192} cy={52} r={5} className="pic-line" />
      <g key={name} className={ok ? "pv-pop" : "pv-shake"}>
        <rect x={46} y={30} width={130} height={40} rx={8} className={ok ? "pic-ok" : "pic-bad"} />
        <text x={111} y={56} textAnchor="middle" className="pic-mono">
          {short(name || "…", 12)}
        </text>
      </g>
      <g key={`m-${ok}`} className="pv-pop">
        <circle cx={176} cy={30} r={13} className={ok ? "pic-ok" : "pic-bad"} />
        <text x={176} y={36} textAnchor="middle" className="pic-text">
          {ok ? "✓" : "✗"}
        </text>
      </g>
    </Picture>
  );
}

/** + on numbers is a calculator; + on text is tape joining two cards; mixing them does not fit. */
export function PlusPic({ mode, left, right, result }: { mode: "join" | "add" | "error"; left: string; right: string; result: string | null }) {
  const caption = mode === "add" ? "Numbers go in a calculator: + adds them." : mode === "join" ? "Text is like word cards: + tapes them together." : "Text cannot go into a calculator: Python stops.";
  return (
    <Picture className="pv-pic" label={caption} viewBox="0 0 240 110" caption={caption}>
      {mode === "join" ? (
        <g key="join">
          <g className="pv-slide-l">
            <rect x={30} y={30} width={84} height={44} rx={6} className="pic-main" />
            <text x={72} y={58} textAnchor="middle" className="pic-mono">
              {short(left, 7)}
            </text>
          </g>
          <g className="pv-slide-r">
            <rect x={126} y={30} width={84} height={44} rx={6} className="pic-main" />
            <text x={168} y={58} textAnchor="middle" className="pic-mono">
              {short(right, 7)}
            </text>
          </g>
          <rect x={108} y={38} width={24} height={28} rx={3} className="pic-look pv-pop" />
          <text x={120} y={100} textAnchor="middle" className="pic-text">
            {result ? short(result, 14) : ""}
          </text>
        </g>
      ) : (
        <g key="calc">
          <rect x={138} y={4} width={84} height={102} rx={10} className="pic-fill" />
          <rect x={148} y={14} width={64} height={26} rx={4} className={mode === "add" ? "pic-ok" : "pic-bad"} />
          <text key={result ?? "x"} x={180} y={33} textAnchor="middle" className="pic-mono pv-pop">
            {mode === "add" ? short(result ?? "", 6) : "✗"}
          </text>
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={150 + c * 21} y={50 + r * 18} width={16} height={12} rx={3} className="pic-line" />),
          )}
          {mode === "add" ? (
            <>
              <rect x={14} y={20} width={50} height={34} rx={6} className="pic-alt" />
              <text x={39} y={43} textAnchor="middle" className="pic-mono">
                {short(left, 4)}
              </text>
              <rect x={70} y={60} width={50} height={34} rx={6} className="pic-alt" />
              <text x={95} y={83} textAnchor="middle" className="pic-mono">
                {short(right, 4)}
              </text>
              <path d="M66 37 Q110 30 132 40" className="pic-line" />
              <path d="M122 77 Q130 70 134 62" className="pic-line" />
            </>
          ) : (
            <>
              <g className="pv-shake">
                <rect x={20} y={36} width={70} height={36} rx={4} className="pic-main" />
                <text x={55} y={60} textAnchor="middle" className="pic-mono">
                  {short(left, 5)}
                </text>
              </g>
              <path d="M96 54 H128" className="pic-line" />
              <circle cx={112} cy={54} r={12} className="pic-bad" />
              <text x={112} y={59} textAnchor="middle" className="pic-text">
                ✗
              </text>
            </>
          )}
        </g>
      )}
    </Picture>
  );
}

/** A library card: one value of each data type. */
export function BookCardPic() {
  const rows: { text: string; type: VarType }[] = [
    { text: "Wings of Fire", type: "str" },
    { text: "₹299.5", type: "float" },
    { text: "180 pages", type: "int" },
    { text: "In stock: no", type: "bool" },
  ];
  return (
    <Picture className="pv-pic" label="A library card with a title (str), a price (float), pages (int) and in stock (bool)." viewBox="0 0 240 150" caption="One book, four kinds of value.">
      <rect x={4} y={4} width={232} height={142} rx={10} className="pic-fill" />
      <rect x={4} y={4} width={232} height={22} rx={10} className="pic-main" />
      <text x={120} y={20} textAnchor="middle" className="pic-text-sm pv-on-main">
        LIBRARY CARD
      </text>
      {rows.map((row, i) => (
        <g key={row.text} className="pv-in" style={{ animationDelay: `${i * 120}ms` }}>
          <text x={16} y={52 + i * 28} className="pic-text">
            {row.text}
          </text>
          <rect x={172} y={38 + i * 28} width={54} height={20} rx={10} className={`pv-tag is-${row.type}`} />
          <text x={199} y={53 + i * 28} textAnchor="middle" className={`pv-tag-text is-${row.type}`}>
            {row.type}
          </text>
        </g>
      ))}
    </Picture>
  );
}

/** A parcel with a label: type() reads the label. */
export function ParcelPic({ value, type }: { value: string; type: VarType | null }) {
  return (
    <Picture className="pv-pic" label={`A parcel holding ${value} with the label ${type ?? "unknown"}.`} viewBox="0 0 240 110" caption="type() reads the label on the parcel.">
      <rect x={20} y={30} width={120} height={74} rx={6} className="pic-fill" />
      <path d="M20 46 H140 M80 30 V104" className="pic-line" />
      <text x={80} y={82} textAnchor="middle" className="pic-mono">
        {short(value, 9)}
      </text>
      <path d="M140 46 L168 40" className="pic-line" />
      <g key={`${value}-${type}`} className="pv-swing">
        <rect x={164} y={22} width={68} height={36} rx={8} className={type ? `pv-tag is-${type}` : "pic-fill"} />
        <text x={198} y={46} textAnchor="middle" className={type ? `pv-tag-text is-${type} pv-tag-big` : "pic-text"}>
          {type ?? "?"}
        </text>
      </g>
    </Picture>
  );
}

/** A whiteboard: each new score is written after rubbing out the old one. */
export function ScoreboardPic({ history }: { history: string[] }) {
  const items = history.slice(-4);
  return (
    <Picture className="pv-pic" label={`Score board: ${history.join(", ")}. Only the last value stays.`} viewBox="0 0 240 92" caption="A new value rubs out the old one: only the last stays.">
      <rect x={4} y={4} width={232} height={84} rx={10} className="pic-fill" />
      <text x={16} y={28} className="pic-text-sm">
        score
      </text>
      {items.length === 0 ? (
        <text x={120} y={62} textAnchor="middle" className="pic-text-sm">
          empty
        </text>
      ) : null}
      {items.map((value, i) => {
        const last = i === items.length - 1;
        const x = 16 + i * 56;
        return (
          <g key={`${i}-${value}`} className={last ? "pv-pop" : undefined}>
            <rect x={x} y={40} width={48} height={32} rx={6} className={last ? "pic-main" : "pic-line"} />
            <text x={x + 24} y={62} textAnchor="middle" className={last ? "pic-mono" : "pic-mono pv-faded"}>
              {short(value, 4)}
            </text>
            {last ? null : <path d={`M${x + 4} 68 L${x + 44} 44`} className="pv-cross" />}
          </g>
        );
      })}
    </Picture>
  );
}
