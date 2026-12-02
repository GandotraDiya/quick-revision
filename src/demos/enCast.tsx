/* ------------------------------------------------------------------------------------------------
 * The English cast and places. Original, simple SVG characters (friendly college students and their
 * teacher) with four expressions, and simple SVG backgrounds for real college places. Every English topic
 * reuses these. Names come from the question bank: Priya, Ravi, Arjun, Meera, Kiran, plus Ms. Rao.
 * ---------------------------------------------------------------------------------------------- */

export type CastId = "priya" | "ravi" | "arjun" | "meera" | "kiran" | "rao";
export type Mood = "neutral" | "thinking" | "happy" | "confused";

type Look = { name: string; color: string; skin: string; hair: string; style: "long" | "spiky" | "side" | "ponytail" | "curly" | "bun" };

export const CAST: Record<CastId, Look> = {
  priya: { name: "Priya", color: "#0f8f84", skin: "#c68c5a", hair: "#2a1d17", style: "long" },
  ravi: { name: "Ravi", color: "#d99a2b", skin: "#a86b3f", hair: "#1d1612", style: "spiky" },
  arjun: { name: "Arjun", color: "#2f8f5b", skin: "#b97d4b", hair: "#231915", style: "side" },
  meera: { name: "Meera", color: "#c8574d", skin: "#d9a477", hair: "#3a2418", style: "ponytail" },
  kiran: { name: "Kiran", color: "#4f5d73", skin: "#8d5a35", hair: "#17110d", style: "curly" },
  rao: { name: "Ms. Rao", color: "#0b5552", skin: "#c08457", hair: "#3b3232", style: "bun" },
};

function Hair({ look, back }: { look: Look; back: boolean }) {
  const h = look.hair;
  switch (look.style) {
    case "long":
      return back ? <path d="M17 27 C16 12 48 12 47 27 L49 46 C44 49 20 49 15 46 Z" fill={h} /> : <path d="M18 24 C19 13 45 13 46 24 C40 18 30 17 18 24 Z" fill={h} />;
    case "ponytail":
      return back ? <path d="M44 20 C54 22 55 36 49 44 C50 34 47 28 44 26 Z" fill={h} /> : <path d="M18 25 C18 12 46 12 46 25 C42 19 34 16 26 19 C23 20 20 22 18 25 Z" fill={h} />;
    case "spiky":
      return back ? null : <path d="M18 24 L20 15 L24 19 L27 11 L31 17 L35 10 L38 17 L42 12 L43 19 L46 17 L46 24 C40 19 24 19 18 24 Z" fill={h} />;
    case "side":
      return back ? null : <path d="M18 25 C17 13 47 11 46 24 C44 20 38 18 30 19 L24 22 Z" fill={h} />;
    case "curly":
      return back ? null : (
        <g fill={h}>
          {[19, 24, 30, 36, 42, 45].map((x, i) => (
            <circle key={x} cx={x} cy={i % 2 ? 15 : 18} r={5.5} />
          ))}
        </g>
      );
    case "bun":
      return back ? <circle cx="32" cy="9" r="6.5" fill={h} /> : <path d="M18 25 C18 13 46 13 46 25 C42 18 22 18 18 25 Z" fill={h} />;
  }
}

function Face({ mood, glasses }: { mood: Mood; glasses: boolean }) {
  const ink = "#1d1b1a";
  return (
    <g>
      {mood === "happy" ? (
        <>
          <path d="M24.5 27 Q27 24 29.5 27" stroke={ink} strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <path d="M34.5 27 Q37 24 39.5 27" stroke={ink} strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <circle cx="23" cy="31" r="2.2" fill="#ef8f86" opacity="0.6" />
          <circle cx="41" cy="31" r="2.2" fill="#ef8f86" opacity="0.6" />
          <path d="M27 32 Q32 38 37 32 Z" fill={ink} />
        </>
      ) : mood === "thinking" ? (
        <>
          <circle cx="28" cy="25.5" r="1.7" fill={ink} />
          <circle cx="38" cy="25.5" r="1.7" fill={ink} />
          <path d="M34.5 21 L40 20" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M29 34 L35.5 32.8" stroke={ink} strokeWidth="1.6" strokeLinecap="round" />
        </>
      ) : mood === "confused" ? (
        <>
          <circle cx="27" cy="27" r="1.8" fill={ink} />
          <circle cx="37" cy="27" r="1.2" fill={ink} />
          <path d="M24 22.5 L29.5 23.5" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M34.5 22 L40 20.5" stroke={ink} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M28 34 Q30 32 32 34 Q34 36 36 34" stroke={ink} strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M45 18 Q47 21.5 45 23 Q43 21.5 45 18 Z" fill="#7cc7e8" />
        </>
      ) : (
        <>
          <circle cx="27" cy="27" r="1.7" fill={ink} />
          <circle cx="37" cy="27" r="1.7" fill={ink} />
          <path d="M28.5 32.5 Q32 35 35.5 32.5" stroke={ink} strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </>
      )}
      {glasses ? (
        <g stroke={ink} strokeWidth="1.2" fill="none">
          <circle cx="27" cy="26.5" r="4" />
          <circle cx="37" cy="26.5" r="4" />
          <path d="M31 26.5 L33 26.5" />
        </g>
      ) : null}
    </g>
  );
}

/** One character, drawn in a 64 × 64 box. */
/** `talking`: the mouth opens and closes while the character’s line is read aloud. */
export function Avatar({ who, mood = "neutral", size = 56, title, talking }: { who: CastId; mood?: Mood; size?: number; title?: string; talking?: boolean }) {
  const look = CAST[who];
  return (
    <svg className={`en-av is-${mood}${talking ? " is-talking" : ""}`} width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={title ?? `${look.name} looks ${mood}`}>
      <Hair look={look} back />
      <path d="M9 64 C9 49 21 43 32 43 C43 43 55 49 55 64 Z" fill={look.color} />
      <path d="M27 43 L32 49 L37 43 Z" fill="#ffffff" opacity="0.85" />
      <rect x="28.5" y="37" width="7" height="7" rx="2" fill={look.skin} />
      <circle cx="32" cy="27" r="14" fill={look.skin} />
      <Hair look={look} back={false} />
      <Face mood={mood} glasses={who === "rao"} />
      {talking ? <ellipse className="en-av-mouth" cx="32" cy="33.6" rx="3.4" ry="2.6" fill="#8a3a35" /> : null}
    </svg>
  );
}

/* ----------------------------------------------------------------- places */

export type Place = "classroom" | "canteen" | "library" | "hostel" | "busstop" | "placement" | "noticeboard" | "lab";
export const PLACE_LABEL: Record<Place, string> = {
  classroom: "Classroom",
  canteen: "Canteen",
  library: "Library",
  hostel: "Hostel common room",
  busstop: "Bus stop",
  placement: "Placement cell",
  noticeboard: "Notice board",
  lab: "Physics lab",
};

const WOOD = "#d8a874";
const WOOD_DARK = "#a9774a";
const TEAL = "#0f8f84";
const AMBER = "#e6a93a";
const CORAL = "#e07a6e";
const LEAF = "#5fb07f";
const BOOKS = [TEAL, AMBER, CORAL, "#6b7fa6", LEAF, "#f2c14e"];

/** A window with sky (day or night), drawn at x, y. */
function Window({ x, y, w = 70, h = 56, night = false }: { x: number; y: number; w?: number; h?: number; night?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="4" fill={night ? "#3d4f7a" : "#cdeefa"} stroke="#ffffff" strokeWidth="5" />
      {night ? (
        <>
          <circle cx={x + w * 0.72} cy={y + h * 0.32} r="7" fill="#fdf1c4" />
          {[0.2, 0.4, 0.3].map((f, i) => (
            <circle key={i} cx={x + w * f + i * 6} cy={y + h * (0.3 + i * 0.2)} r="1.4" fill="#ffffff" />
          ))}
        </>
      ) : (
        <>
          <circle cx={x + w * 0.74} cy={y + h * 0.3} r="7" fill="#ffe08a" />
          <ellipse cx={x + w * 0.32} cy={y + h * 0.42} rx="13" ry="5" fill="#ffffff" />
          <path d={`M${x} ${y + h} q${w * 0.25} -${h * 0.35} ${w * 0.5} 0 q${w * 0.25} -${h * 0.25} ${w * 0.5} 0 Z`} fill="#a5dbb5" />
        </>
      )}
      <path d={`M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}`} stroke="#ffffff" strokeWidth="3" />
    </g>
  );
}

function Plant({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x} ${y} q-14 -18 -4 -34 q4 14 4 34 q2 -24 14 -32 q2 18 -14 32`} fill={LEAF} />
      <path d={`M${x - 10} ${y} h20 l-3 18 h-14 Z`} fill={CORAL} />
    </g>
  );
}

/** Wall + floor for an indoor place. */
function Room({ wall, floor }: { wall: [string, string]; floor: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`en-wall-${wall[0].slice(1)}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={wall[0]} />
          <stop offset="1" stopColor={wall[1]} />
        </linearGradient>
      </defs>
      <rect width="400" height="150" fill={`url(#en-wall-${wall[0].slice(1)})`} />
      <rect y="116" width="400" height="34" fill={floor} />
      <rect y="113" width="400" height="4" fill="#ffffff" opacity="0.8" />
    </>
  );
}

/**
 * A bright, friendly background for a college place (400 × 150; it fills the stage and crops from the sides).
 * `prop` acts out the sentence: "dim" / "lit" in the lab, "bus" at the bus stop.
 */
export function PlaceArt({ place, prop }: { place: Place; prop?: string }) {
  return (
    <svg className={`en-sc-place is-${place}`} viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      {place === "busstop" ? (
        <>
          <rect width="400" height="150" fill="#d6f0fb" />
          <circle cx="352" cy="28" r="16" fill="#ffe08a" />
          <ellipse cx="90" cy="26" rx="26" ry="8" fill="#ffffff" />
          <ellipse cx="250" cy="18" rx="20" ry="6" fill="#ffffff" />
          <path d="M0 104 q50 -30 100 0 q60 -36 120 0 q60 -30 120 0 q30 -16 60 0 V118 H0 Z" fill="#b6e0c0" />
          {[300, 360].map((x) => (
            <g key={x}>
              <rect x={x - 3} y="70" width="6" height="40" fill={WOOD_DARK} />
              <circle cx={x} cy="62" r="18" fill={LEAF} />
            </g>
          ))}
          <rect y="114" width="400" height="36" fill="#c4ccd2" />
          <path d="M0 132 H400" stroke="#ffffff" strokeWidth="2.5" strokeDasharray="16 12" />
          <rect x="18" y="40" width="96" height="8" rx="3" fill={TEAL} />
          <rect x="22" y="48" width="4" height="66" fill="#6c7d84" />
          <rect x="106" y="48" width="4" height="66" fill="#6c7d84" />
          <rect x="30" y="92" width="72" height="7" rx="3" fill={WOOD} />
          <rect x="130" y="34" width="34" height="18" rx="4" fill={AMBER} />
          <text x="147" y="47" textAnchor="middle" fontSize="10" fill="#ffffff" fontWeight="800">BUS</text>
          <rect x="145" y="52" width="4" height="62" fill="#6c7d84" />
          <g className="en-sc-bus" style={{ transform: prop === "bus" ? "translateX(0)" : "translateX(260px)", opacity: prop === "bus" ? 1 : 0 }}>
            <rect x="214" y="66" width="168" height="56" rx="10" fill={TEAL} />
            <rect x="214" y="96" width="168" height="8" fill={AMBER} />
            {[226, 262, 298, 334].map((x) => (
              <rect key={x} x={x} y="74" width="28" height="18" rx="3" fill="#dff6fb" />
            ))}
            <circle cx="248" cy="124" r="9" fill="#2b3640" />
            <circle cx="350" cy="124" r="9" fill="#2b3640" />
          </g>
        </>
      ) : null}

      {place === "classroom" ? (
        <>
          <Room wall={["#fdf6e9", "#f1f8f6"]} floor="#ead7bb" />
          <rect x="118" y="14" width="164" height="64" rx="5" fill="#ffffff" stroke="#cfd8dc" strokeWidth="4" />
          <path d="M134 34 H214 M134 48 H252 M134 62 H196" stroke={TEAL} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <Window x={20} y={18} />
          <rect x="310" y="22" width="56" height="40" rx="3" fill="#fbe9c6" transform="rotate(3 338 42)" />
          <circle cx="338" cy="24" r="3" fill={CORAL} />
          <Plant x={380} y={112} />
        </>
      ) : null}

      {place === "canteen" ? (
        <>
          <Room wall={["#fff4e2", "#fdf9f1"]} floor="#f0dcc0" />
          <rect x="20" y="14" width="124" height="54" rx="6" fill="#2f6b62" />
          <text x="82" y="30" textAnchor="middle" fontSize="10" fill="#ffe08a" fontWeight="800">TODAY</text>
          <path d="M34 42 H112 M34 54 H98" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
          <Window x={300} y={16} />
          <rect x="170" y="74" width="230" height="42" rx="4" fill={WOOD} />
          <rect x="170" y="68" width="230" height="8" rx="3" fill="#f3d7af" />
          <rect x="196" y="52" width="16" height="16" rx="3" fill="#ffffff" />
          <path d="M200 48 q2 -5 0 -9 M207 48 q2 -5 0 -9" stroke="#b9c9c6" strokeWidth="1.5" fill="none" />
        </>
      ) : null}

      {place === "library" ? (
        <>
          <Room wall={["#f3f8ee", "#fbfaf3"]} floor="#e8d6bc" />
          {[12, 290].map((x) => (
            <g key={x}>
              <rect x={x} y="10" width="98" height="104" rx="3" fill={WOOD_DARK} />
              {[0, 1, 2, 3].map((r) => (
                <g key={r}>
                  <rect x={x + 4} y={14 + r * 25} width="90" height="21" fill="#fbf1df" />
                  {Array.from({ length: 8 }, (_, i) => (
                    <rect key={i} x={x + 7 + i * 11} y={17 + r * 25 + (i % 3)} width="8" height={18 - (i % 3)} rx="1" fill={BOOKS[(i + r + x) % BOOKS.length]} />
                  ))}
                </g>
              ))}
            </g>
          ))}
          <Window x={165} y={14} />
          <rect x="150" y="86" width="100" height="10" rx="3" fill={WOOD} />
          <rect x="164" y="74" width="72" height="13" rx="3" fill={TEAL} />
          <text x="200" y="84" textAnchor="middle" fontSize="8" fill="#ffffff" fontWeight="800">LOST &amp; FOUND</text>
        </>
      ) : null}

      {place === "hostel" ? (
        <>
          <Room wall={["#eef3fb", "#f7f4ee"]} floor="#dcc8ad" />
          <Window x={290} y={16} w={80} night />
          <path d="M10 14 q45 14 90 0 q45 14 90 0" stroke="#7a8a99" strokeWidth="1" fill="none" />
          {[22, 46, 70, 94, 118, 142, 166].map((x, i) => (
            <circle key={x} cx={x} cy={i % 2 ? 22 : 19} r="3" fill={[AMBER, CORAL, TEAL, "#f2c14e"][i % 4]} />
          ))}
          <rect x="22" y="40" width="96" height="58" rx="4" fill="#ffffff" stroke="#cfd8dc" strokeWidth="3" />
          <text x="70" y="56" textAnchor="middle" fontSize="9" fill={TEAL} fontWeight="800">NEWSLETTER</text>
          <path d="M34 68 H106 M34 78 H92 M34 88 H100" stroke="#c4ced3" strokeWidth="3" strokeLinecap="round" />
          <rect x="140" y="88" width="140" height="28" rx="12" fill="#f0a35b" />
          <rect x="146" y="78" width="128" height="18" rx="9" fill="#f6bd85" />
        </>
      ) : null}

      {place === "placement" ? (
        <>
          <Room wall={["#eef8f6", "#fbfbf6"]} floor="#e3d3bd" />
          <rect x="130" y="10" width="140" height="22" rx="5" fill={TEAL} />
          <text x="200" y="25" textAnchor="middle" fontSize="11" fill="#ffffff" fontWeight="800">PLACEMENT CELL</text>
          <Window x={20} y={30} />
          <rect x="300" y="36" width="70" height="50" rx="4" fill="#ffffff" stroke="#cfd8dc" strokeWidth="3" />
          <path d="M312 52 H358 M312 64 H346 M312 76 H352" stroke={AMBER} strokeWidth="3" strokeLinecap="round" />
          <Plant x={384} y={112} />
        </>
      ) : null}

      {place === "noticeboard" ? (
        <>
          <Room wall={["#fdf3e3", "#f3faf7"]} floor="#e6d3b6" />
          <Window x={322} y={16} w={64} />
          <rect x="60" y="8" width="250" height="96" rx="6" fill="#e1b07c" stroke={WOOD_DARK} strokeWidth="5" />
          <g transform="rotate(-3 106 46)">
            <rect x="76" y="20" width="62" height="50" fill="#ffffff" />
            <path d="M84 34 H128 M84 44 H122 M84 54 H116" stroke="#9fb0b5" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          <rect x="152" y="16" width="84" height="80" rx="2" fill={TEAL} />
          <text x="194" y="34" textAnchor="middle" fontSize="11" fill="#ffffff" fontWeight="800">MATCH DAY</text>
          <path d="M184 46 h20 v8 q0 12 -10 12 q-10 0 -10 -12 Z M190 66 h8 v8 h-8 Z M184 76 h20 v5 h-20 Z" fill="#ffe08a" />
          <g transform="rotate(4 272 50)">
            <rect x="248" y="26" width="48" height="44" fill="#fbe9c6" />
            <path d="M256 40 H288 M256 50 H282" stroke={CORAL} strokeWidth="2.5" strokeLinecap="round" />
          </g>
          {[106, 194, 272].map((x) => (
            <circle key={x} cx={x} cy={x === 194 ? 18 : 24} r="3.5" fill={CORAL} />
          ))}
          <Plant x={30} y={112} />
        </>
      ) : null}

      {place === "lab" ? (
        <>
          <Room wall={["#eaf6f8", "#f6fbf9"]} floor="#d9e3e1" />
          <Window x={300} y={18} w={72} />
          <rect x="16" y="20" width="90" height="62" rx="4" fill="#ffffff" stroke="#cfd8dc" strokeWidth="3" />
          <text x="61" y="44" textAnchor="middle" fontSize="12" fill={TEAL} fontWeight="800">E = mc²</text>
          <path d="M28 58 H94 M28 68 H80" stroke="#c4ced3" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="118" y="64" width="64" height="6" rx="2" fill={WOOD_DARK} />
          <path d="M126 64 V50 L122 42 H134 L130 50 V64 Z" fill="#9fe0d2" />
          <rect x="140" y="46" width="9" height="18" rx="3" fill="#f6c97d" />
          <path d="M158 64 q-6 0 -6 -8 q0 -8 8 -10 q8 2 8 10 q0 8 -6 8 Z" fill="#f4a7a0" />
          <rect x="170" y="50" width="8" height="14" rx="3" fill="#a9c8f5" />
          <rect x="0" y="100" width="400" height="16" fill="#7c8fa3" />
          <path d="M210 0 V20" stroke="#6c7d84" strokeWidth="2" />
          <path d="M192 20 H228 L221 31 H199 Z" fill="#6c7d84" />
          <circle className="en-sc-glowlamp" cx="210" cy="40" r="70" fill="url(#en-lamp)" style={{ opacity: prop === "lit" ? 1 : 0 }} />
          <defs>
            <radialGradient id="en-lamp">
              <stop offset="0" stopColor="#ffe9a3" stopOpacity="0.9" />
              <stop offset="1" stopColor="#ffe9a3" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="210" cy="33" r="6" fill={prop === "lit" ? "#ffd75e" : "#a7b1b4"} style={{ transition: "fill 0.4s ease" }} />
          <rect className="en-sc-dim" width="400" height="150" fill="#1d2c3a" style={{ opacity: prop === "dim" ? 0.42 : 0 }} />
        </>
      ) : null}
    </svg>
  );
}

/** A small item a character holds up to act out a sentence (e.g. "She carried a light bag"). */
export function Prop({ item }: { item: "bag" }) {
  return item === "bag" ? (
    <svg viewBox="0 0 40 36" width="40" height="36" aria-hidden="true">
      <path d="M13 12 q0 -9 7 -9 q7 0 7 9" stroke="#7a4d2c" strokeWidth="3" fill="none" />
      <rect x="5" y="11" width="30" height="22" rx="5" fill={AMBER} />
      <rect x="5" y="18" width="30" height="4" fill="#c98a24" />
    </svg>
  ) : null;
}
