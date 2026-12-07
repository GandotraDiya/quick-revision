import { useState } from "react";
import { Avatar } from "./enCast";
import { useDrag } from "./enKit";
import { board, fillBlanks, ScenePlayer, type BBox, type Beat } from "./enScene";
import { Lab, Picker, Say, useReplay } from "./mreKit";

/* ------------------------------------------------------------------------------------------------
 * Prepositions (Malla Reddy): a small campus map where Ravi is dragged (or tapped) into a position, a walk
 * across the bridge, up the hill and through the tunnel with the preposition appearing as he moves, and an
 * across / through / over picker. Sentences come from F1–F3.
 * ---------------------------------------------------------------------------------------------- */

const POS_BOXES: BBox[] = [{ id: "pos", label: "Position: where something is", tone: 1 }];
const MOVE_BOXES: BBox[] = [{ id: "move", label: "Movement: where someone is going", tone: 2 }];

/* ----------------------------------------------------------------- 1. Position */

const POS_SCRIPT: Beat[] = [
  { say: "ravi", mood: "confused", text: "Ms. Rao, I can’t find my keys, and where should I keep my umbrella?" },
  { say: "rao", text: "Prepositions of position tell us where something is. Listen to my answers and find them." },
  {
    ask: "rao",
    text: "“The keys are ____ the bag.”",
    options: ["in", "on", "between"],
    answer: 0,
    why: "in: The keys are in the bag.",
    board: fillBlanks("The keys are ____ the bag.", [], 0, { label: "F1 · position", boxes: POS_BOXES }),
    then: fillBlanks("The keys are ____ the bag.", ["in"], 1, { label: "F1 · position", boxes: POS_BOXES, box: ["pos"], fresh: true }),
  },
  {
    ask: "rao",
    text: "“Please keep the umbrella ____ the door.”",
    options: ["beside", "into", "across"],
    answer: 0,
    why: "beside / next to: Please keep the umbrella beside the door.",
    board: fillBlanks("Please keep the umbrella ____ the door.", [], 0, { label: "F1 · position", boxes: POS_BOXES }),
    then: fillBlanks("Please keep the umbrella ____ the door.", ["beside"], 1, { label: "F1 · position", boxes: POS_BOXES, box: ["pos"], fresh: true }),
  },
  {
    ask: "priya",
    text: "The library notice: “The new painting is hanging ____ the wall of the library.”",
    options: ["on", "under", "through"],
    answer: 0,
    why: "on: The new painting is hanging on the wall of the library.",
    board: fillBlanks("The new painting is hanging ____ the wall of the library.", [], 0, { label: "F1 · position", boxes: POS_BOXES }),
    then: fillBlanks("The new painting is hanging ____ the wall of the library.", ["on"], 1, { label: "F1 · position", boxes: POS_BOXES, box: ["pos"], fresh: true }),
  },
  {
    ask: "ravi",
    text: "And directions to the bank: “The bank is ____ the school and the hospital.”",
    options: ["between", "beside", "in"],
    answer: 0,
    why: "between: The bank is between the school and the hospital (two places, one on each side).",
    board: fillBlanks("The bank is ____ the school and the hospital.", [], 0, { label: "F1 · position", boxes: POS_BOXES }),
    then: fillBlanks("The bank is ____ the school and the hospital.", ["between"], 1, { label: "F1 · position", boxes: POS_BOXES, box: ["pos"], fresh: true, arrows: [["____", "school"], ["____", "hospital"]] }),
  },
  {
    ask: "priya",
    text: "From the trip: “We sat ____ a large banyan tree.”",
    options: ["under", "onto", "between"],
    answer: 0,
    why: "under: We sat under a large banyan tree.",
    board: fillBlanks("We sat ____ a large banyan tree.", [], 0, { label: "F1 · position", boxes: POS_BOXES }),
    then: fillBlanks("We sat ____ a large banyan tree.", ["under"], 1, { label: "F1 · position", boxes: POS_BOXES, box: ["pos"], fresh: true }),
  },
  { say: "rao", mood: "happy", text: "Others: behind, in front of, above, below, near, opposite. Now drag Ravi around the campus map below." },
];

type Spot = "tree" | "door" | "between" | "bridge";
const SPOTS: Record<Spot, { label: string; x: number; y: number; sentence: string }> = {
  tree: { label: "under the tree", x: 15, y: 56, sentence: "Ravi is under the tree." },
  door: { label: "beside the door", x: 45, y: 44, sentence: "Ravi is beside the door." },
  between: { label: "between the school and the hospital", x: 77, y: 44, sentence: "Ravi is between the school and the hospital." },
  bridge: { label: "on the bridge", x: 46, y: 82, sentence: "Ravi is on the bridge." },
};

function CampusMap() {
  const [at, setAt] = useState<Spot | null>(null);
  const [key, replay] = useReplay();
  const { bind, over, ghostNode } = useDrag(
    (_item, target) => setAt(target as Spot),
    () => undefined,
  );
  const pos = at ? SPOTS[at] : { x: 8, y: 86 };
  return (
    <Lab title="Campus map: put Ravi somewhere" note="Drag Ravi onto a dashed spot, or tap a spot. The sentence tells you where he is." onReplay={at ? replay : undefined}>
      <div className="mre-map" aria-label="Campus map">
        <span className="mre-map-river" aria-hidden="true" />
        <span className="mre-map-bridge" aria-hidden="true" />
        <span className="mre-map-thing" style={{ left: "15%", top: "26%" }} aria-hidden="true">
          🌳<small>tree</small>
        </span>
        <span className="mre-map-thing" style={{ left: "36%", top: "16%" }} aria-hidden="true">
          🏛️<small>library</small>
        </span>
        <span className="mre-map-door" aria-hidden="true">
          door
        </span>
        <span className="mre-map-thing" style={{ left: "66%", top: "16%" }} aria-hidden="true">
          🏫<small>school</small>
        </span>
        <span className="mre-map-thing" style={{ left: "88%", top: "16%" }} aria-hidden="true">
          🏥<small>hospital</small>
        </span>
        {(Object.keys(SPOTS) as Spot[]).map((s) => (
          <button
            key={s}
            type="button"
            data-drop={s}
            className={["mre-spot", at === s ? "is-on" : "", over === s ? "is-over" : ""].filter(Boolean).join(" ")}
            style={{ left: `${SPOTS[s].x}%`, top: `${SPOTS[s].y}%` }}
            onClick={() => setAt(s)}
            aria-label={`Put Ravi ${SPOTS[s].label}`}
          />
        ))}
        <button type="button" key={key} className="mre-ravi" style={{ left: `${pos.x}%`, top: `${pos.y}%` }} aria-label="Ravi: drag him to a spot" {...bind("ravi", "Ravi")}>
          <Avatar who="ravi" mood={at ? "happy" : "neutral"} size={40} />
        </button>
      </div>
      {ghostNode}
      <p className="mre-sentence" key={`${at}-${key}`}>
        {at ? (
          <>
            Ravi is <b className="mre-prep mre-pop">{SPOTS[at].label.split(" ")[0]}</b> {SPOTS[at].label.split(" ").slice(1).join(" ")}.
          </>
        ) : (
          "Where is Ravi?"
        )}
      </p>
      <Say ok={at ? true : null}>{at ? "A preposition of position: it tells us where something is." : "Drag or tap to place Ravi."}</Say>
    </Lab>
  );
}

export function MrPrepPosDemo() {
  return (
    <ScenePlayer
      topicId="mrprep"
      conceptId="en-mr-prep-pos"
      title="Where is it? Ravi’s lost keys"
      place="library"
      time="3:00 pm"
      cast={["ravi", "rao", "priya"]}
      script={POS_SCRIPT}
      end={{ who: "ravi", great: "Keys in the bag, umbrella beside the door. Found everything!", keep: "Position words tell us where something is. Try the practice." }}
      extra={<CampusMap />}
      challenges={[
        { kind: "choice", prompt: "Prepositions of position tell us…", options: ["where something is", "where someone is going"], answer: 0, explain: "Prepositions of position tell us where something is." },
        { kind: "choice", prompt: "Which one is a preposition of position?", options: ["opposite", "into", "across"], answer: 0, explain: "Others: behind, in front of, above, below, near, opposite." },
        { kind: "choice", prompt: "Please keep the umbrella ___ the door.", options: ["beside", "through", "up"], answer: 0, explain: "beside / next to: Please keep the umbrella beside the door." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. Movement */

const MOVE_SCRIPT: Beat[] = [
  { say: "arjun", text: "Prepositions of movement tell us where something or someone is going. Let me retell our fort trip." },
  {
    ask: "arjun",
    text: "“We walked ____ a narrow bridge.”",
    options: ["across", "under", "in"],
    answer: 0,
    why: "across: We walked across a narrow bridge (from one side to the other).",
    board: fillBlanks("We walked ____ a narrow bridge.", [], 0, { label: "F2 · movement", boxes: MOVE_BOXES }),
    then: fillBlanks("We walked ____ a narrow bridge.", ["across"], 1, { label: "F2 · movement", boxes: MOVE_BOXES, box: ["move"], fresh: true, marks: { walked: { clue: true } } }),
  },
  {
    ask: "meera",
    text: "“We climbed ____ the hill.”",
    options: ["up", "into", "between"],
    answer: 0,
    why: "up / down: We climbed up the hill.",
    board: fillBlanks("We climbed ____ the hill.", [], 0, { label: "F2 · movement", boxes: MOVE_BOXES }),
    then: fillBlanks("We climbed ____ the hill.", ["up"], 1, { label: "F2 · movement", boxes: MOVE_BOXES, box: ["move"], fresh: true, marks: { climbed: { clue: true } } }),
  },
  {
    ask: "arjun",
    text: "“The guide led us ____ a dark tunnel.”",
    options: ["through", "on", "beside"],
    answer: 0,
    why: "through: The guide led us through a dark tunnel.",
    board: fillBlanks("The guide led us ____ a dark tunnel.", [], 0, { label: "F2 · movement", boxes: MOVE_BOXES }),
    then: fillBlanks("The guide led us ____ a dark tunnel.", ["through"], 1, { label: "F2 · movement", boxes: MOVE_BOXES, box: ["move"], fresh: true, marks: { led: { clue: true } } }),
  },
  {
    ask: "meera",
    text: "Back at college: “She walked ____ the classroom.”",
    options: ["into", "between", "under"],
    answer: 0,
    why: "into / out of: She walked into the classroom.",
    board: fillBlanks("She walked ____ the classroom.", [], 0, { label: "F2 · movement", boxes: MOVE_BOXES }),
    then: fillBlanks("She walked ____ the classroom.", ["into"], 1, { label: "F2 · movement", boxes: MOVE_BOXES, box: ["move"], fresh: true }),
  },
  {
    ask: "kiran",
    text: "Last one: “The cat jumped ____ the wall.”",
    options: ["over", "in", "beside"],
    answer: 0,
    why: "along / towards / over: The cat jumped over the wall.",
    board: fillBlanks("The cat jumped ____ the wall.", [], 0, { label: "F2 · movement", boxes: MOVE_BOXES }),
    then: fillBlanks("The cat jumped ____ the wall.", ["over"], 1, { label: "F2 · movement", boxes: MOVE_BOXES, box: ["move"], fresh: true }),
  },
  { say: "arjun", mood: "happy", text: "And: “We walked along the beach.” Watch me walk the trip in the panel below." },
];

type Move = "across" | "up" | "through";
const MOVES: Record<Move, { sentence: [string, string]; note: string }> = {
  across: { sentence: ["We walked", "a narrow bridge."], note: "across: from one side of the bridge to the other." },
  up: { sentence: ["We climbed", "the hill."], note: "up: moving to a higher place." },
  through: { sentence: ["The guide led us", "a dark tunnel."], note: "through: inside the tunnel from one end to the other." },
};

function TripMoves() {
  const [move, setMove] = useState<Move | null>(null);
  const [key, replay] = useReplay();
  return (
    <Lab title="Watch Arjun move" note="Choose a movement. Arjun walks it, and the preposition appears as he moves." onReplay={move ? replay : undefined}>
      <Picker
        label="Movement"
        options={[
          { value: "across", label: "across the bridge" },
          { value: "up", label: "up the hill" },
          { value: "through", label: "through the tunnel" },
        ]}
        value={move}
        onPick={setMove}
      />
      <div className="mre-path" aria-hidden="true">
        <span className="mre-path-river" />
        <span className="mre-path-bridge" />
        <span className="mre-path-hill" />
        <span className="mre-path-tunnel" />
        <span key={`${move}-${key}`} className={`mre-walk${move ? ` is-${move}` : ""}`}>
          <Avatar who="arjun" mood="happy" size={34} />
          {move ? <b className="mre-walk-word">{move}</b> : null}
        </span>
      </div>
      <p className="mre-sentence" key={`s${move}-${key}`}>
        {move ? (
          <>
            {MOVES[move].sentence[0]} <b className="mre-prep mre-pop">{move}</b> {MOVES[move].sentence[1]}
          </>
        ) : (
          "Pick a movement."
        )}
      </p>
      <Say ok={move ? true : null}>{move ? MOVES[move].note : "Prepositions of movement tell us where something or someone is going."}</Say>
    </Lab>
  );
}

export function MrPrepMoveDemo() {
  return (
    <ScenePlayer
      topicId="mrprep"
      conceptId="en-mr-prep-move"
      title="Arjun retells the trip"
      place="canteen"
      time="5:00 pm"
      cast={["arjun", "meera", "kiran"]}
      script={MOVE_SCRIPT}
      end={{ who: "arjun", great: "Across, up, through — you followed the whole trip!", keep: "Picture where the person is going. Try the practice." }}
      extra={<TripMoves />}
      challenges={[
        { kind: "choice", prompt: "Prepositions of movement tell us…", options: ["where something or someone is going", "where something is"], answer: 0, explain: "Prepositions of movement tell us where something or someone is going." },
        { kind: "choice", prompt: "We walked ___ the beach.", options: ["along", "between", "under"], answer: 0, explain: "along / towards / over: We walked along the beach." },
        { kind: "choice", prompt: "Which pair are both prepositions of movement?", options: ["into / out of", "in / on", "beside / between"], answer: 0, explain: "into / out of: She walked into the classroom." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 3. across, through, over */

const ATO_BOXES: BBox[] = [
  { id: "across", label: "across · flat, side to side", tone: 1 },
  { id: "through", label: "through · inside, end to end", tone: 2 },
  { id: "over", label: "over · above", tone: 3 },
];

const ATO_SCRIPT: Beat[] = [
  { say: "meera", mood: "confused", text: "across, through and over all go to the other side. How do I choose?" },
  { say: "rao", text: "across: from one side of a flat surface to the other side. through: from one end to the other INSIDE something. over: above something, often going to the other side." },
  {
    ask: "rao",
    text: "A road is a flat surface. Which fits: “____ the road”?",
    options: ["across", "through", "over"],
    answer: 0,
    why: "across: from one side of a flat surface to the other side (across a bridge, across the road).",
    then: board("across the road", { label: "F3", boxes: ATO_BOXES, marks: { across: { box: "across" } } }),
  },
  {
    ask: "meera",
    text: "A forest is all around you. Which fits: “____ a forest”?",
    options: ["through", "across", "over"],
    answer: 0,
    why: "through: from one end to the other INSIDE something (through a tunnel, through a forest).",
    then: board("through a forest", { label: "F3", boxes: ATO_BOXES, marks: { through: { box: "through" } } }),
  },
  {
    ask: "kiran",
    text: "Going above the water to the other side. Which fits: “____ the river”?",
    options: ["over", "through", "across"],
    answer: 0,
    why: "over: above something, often going to the other side (over a wall, over the river).",
    then: board("over the river", { label: "F3", boxes: ATO_BOXES, marks: { over: { box: "over" } } }),
  },
  {
    ask: "rao",
    text: "And the tunnel on the trip?",
    options: ["through a tunnel", "over a tunnel", "across a tunnel"],
    answer: 0,
    why: "We are INSIDE the tunnel, going from one end to the other.",
    then: board("through a tunnel", { label: "F3", boxes: ATO_BOXES, marks: { through: { box: "through" } } }),
  },
];

const ATO_ITEMS: { icon: string; thing: string; answer: "across" | "through" | "over"; why: string }[] = [
  { icon: "🌉", thing: "a bridge", answer: "across", why: "across: from one side of a flat surface to the other side." },
  { icon: "🚇", thing: "a tunnel", answer: "through", why: "through: from one end to the other INSIDE something." },
  { icon: "🧱", thing: "a wall", answer: "over", why: "over: above something, often going to the other side." },
  { icon: "🌲", thing: "a forest", answer: "through", why: "through a forest: inside it, end to end." },
  { icon: "🛣️", thing: "the road", answer: "across", why: "across the road: a flat surface, side to side." },
  { icon: "🏞️", thing: "the river", answer: "over", why: "over the river: above it, going to the other side." },
];

function AtoPicker() {
  const [picks, setPicks] = useState<Record<number, string>>({});
  const [key, replay] = useReplay();
  const score = ATO_ITEMS.filter((t, i) => picks[i] === t.answer).length;
  return (
    <Lab title="across, through or over?" note="One try for each picture." onReplay={replay}>
      <ul className="mre-ato" key={key}>
        {ATO_ITEMS.map((t, i) => {
          const p = picks[i];
          const ok = p == null ? null : p === t.answer;
          return (
            <li key={t.thing} className="mre-rise">
              <span className="mre-ato-pic" aria-hidden="true">
                {t.icon}
              </span>
              <span className="mre-ato-thing">
                <span className={`mre-slot${ok == null ? "" : ok ? " is-ok" : " is-bad"}`}>{p ?? "_____"}</span> {t.thing}
              </span>
              {p == null ? (
                <Picker label={t.thing} options={(["across", "through", "over"] as const).map((v) => ({ value: v, label: v }))} value={null} onPick={(v) => setPicks((s) => ({ ...s, [i]: v }))} />
              ) : (
                <Say ok={ok}>{ok ? t.why : `You chose “${p}”, but the answer is “${t.answer}”. Why: ${t.why}`}</Say>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mre-count">
        {Object.keys(picks).length}/6 answered · {score} correct
      </p>
    </Lab>
  );
}

export function MrPrepAtoDemo() {
  return (
    <ScenePlayer
      topicId="mrprep"
      conceptId="en-mr-prep-ato"
      title="Three ways to the other side"
      place="classroom"
      time="11:30 am"
      cast={["meera", "rao", "kiran"]}
      script={ATO_SCRIPT}
      end={{ who: "meera", great: "On it, inside it, above it — now I can choose!", keep: "Ask: on a flat surface, inside, or above? Try the practice." }}
      extra={<AtoPicker />}
      challenges={[
        { kind: "choice", prompt: "through means…", options: ["from one end to the other INSIDE something", "above something", "on a flat surface, side to side"], answer: 0, explain: "through: from one end to the other INSIDE something." },
        { kind: "choice", prompt: "We walked ___ a narrow bridge.", options: ["across", "through", "over"], answer: 0, explain: "across a bridge: a flat surface, side to side." },
        { kind: "choice", prompt: "over means…", options: ["above something, often going to the other side", "inside something"], answer: 0, explain: "over: above something, often going to the other side (over a wall, over the river)." },
      ]}
    />
  );
}
