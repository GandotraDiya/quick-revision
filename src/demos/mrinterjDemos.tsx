import { useState } from "react";
import { INTERJ_ANSWERS, INTERJ_BOX, INTERJ_CHAT, INTERJ_WHY } from "../data/mrinterj";
import { fillBlanks, ScenePlayer, type BBox, type Beat } from "./enScene";
import { Lab, Picker, Say, useReplay } from "./mreKit";

/* ------------------------------------------------------------------------------------------------
 * Interjections (Malla Reddy): Riya and Arjun’s project day. Tap an interjection to see the face and the
 * feeling; then complete the Set 1 Q3 conversation while used words disappear from the box until the two
 * extra words are left. Every line comes from the question bank (F1, A1).
 * ---------------------------------------------------------------------------------------------- */

const INT_BOXES: BBox[] = [
  { id: "int", label: "Interjection", tone: 3 },
  { id: "adv", label: "Adverb", tone: 1 },
];

/* ----------------------------------------------------------------- 1. Feelings */

const FEEL_SCRIPT: Beat[] = [
  { say: "priya", text: "Riya was cutting chart paper for the project and shouted: “____! I’ve cut my finger.”", board: fillBlanks("____! I’ve cut my finger.", [], 0, { label: "F1 · which interjection?", boxes: INT_BOXES }) },
  { say: "rao", text: "An interjection is a short word that shows a sudden feeling. It is usually followed by an exclamation mark (!)." },
  {
    ask: "ravi",
    text: "Cutting a finger is sudden pain. Which interjection fits?",
    options: ["Ouch", "Bravo", "Wow"],
    answer: 0,
    why: "Ouch shows sudden pain: Ouch! I’ve cut my finger.",
    then: fillBlanks("____! I’ve cut my finger.", ["Ouch"], 1, { label: "Ouch → sudden pain", boxes: INT_BOXES, box: ["int"], fresh: true }),
  },
  {
    ask: "priya",
    text: "“____, I’ve spilled water.” A small accident. Which one?",
    options: ["Oops", "Hurray", "Alas"],
    answer: 0,
    why: "Oops shows a small mistake or accident.",
    then: fillBlanks("____, I’ve spilled water.", ["Oops"], 1, { label: "Oops → a small mistake or accident", boxes: INT_BOXES, box: ["int"], fresh: true }),
  },
  {
    ask: "rao",
    text: "“____! We’ve won!” Joy at success. Which one?",
    options: ["Hurray", "Alas", "Ouch"],
    answer: 0,
    why: "Hurray shows joy at success.",
    then: fillBlanks("____! We’ve won!", ["Hurray"], 1, { label: "Hurray → joy at success", boxes: INT_BOXES, box: ["int"], fresh: true }),
  },
  {
    ask: "ravi",
    text: "“____, the shop was closed.” Which one shows sadness or regret?",
    options: ["Alas", "Bravo", "Wow"],
    answer: 0,
    why: "Alas shows sadness or regret.",
    then: fillBlanks("____, the shop was closed.", ["Alas"], 1, { label: "Alas → sadness or regret", boxes: INT_BOXES, box: ["int"], fresh: true }),
  },
  { say: "priya", mood: "happy", text: "And Bravo praises a good performance, Wow shows surprise or admiration: Wow! What a view!" },
];

const FEELINGS: { w: string; face: string; feeling: string; example: string }[] = [
  { w: "Ouch", face: "😖", feeling: "sudden pain", example: "Ouch! I’ve cut my finger." },
  { w: "Oops", face: "😅", feeling: "a small mistake or accident", example: "Oops, I’ve spilled water." },
  { w: "Hurray", face: "🥳", feeling: "joy at success", example: "Hurray! We’ve won!" },
  { w: "Bravo", face: "👏", feeling: "praise for a good performance", example: "Bravo! You presented brilliantly." },
  { w: "Alas", face: "😢", feeling: "sadness or regret", example: "Alas, the shop was closed." },
  { w: "Wow", face: "😮", feeling: "surprise or admiration", example: "Wow! What a view!" },
];

function FaceBoard() {
  const [w, setW] = useState("Ouch");
  const [key, replay] = useReplay();
  const f = FEELINGS.find((x) => x.w === w)!;
  return (
    <Lab title="Tap an interjection: see the feeling" note="Each interjection shows one sudden feeling." onReplay={replay}>
      <Picker label="Interjection" options={FEELINGS.map((x) => ({ value: x.w, label: x.w }))} value={w} onPick={setW} />
      <div className="mre-face-row" key={`${w}-${key}`}>
        <span className="mre-bigface mre-pop" aria-hidden="true">
          {f.face}
        </span>
        <div className="mre-rise">
          <p className="mre-sentence" style={{ margin: 0 }}>
            <mark className="mre-hl is-freq">{f.w}</mark>
            {f.example.slice(f.w.length)}
          </p>
          <p className="mre-count">{f.feeling}</p>
        </div>
      </div>
    </Lab>
  );
}

function FeelMatch() {
  const items = [
    { line: "____! You presented brilliantly.", answer: "Bravo" },
    { line: "____! What a view!", answer: "Wow" },
  ];
  const [picks, setPicks] = useState<(string | null)[]>([null, null]);
  return (
    <Lab title="Praise or surprise?" note="One try each.">
      {items.map((it, i) => {
        const p = picks[i];
        const ok = p === it.answer;
        return (
          <div key={i}>
            <p className="mre-sentence">
              <span className={p ? `mre-slot ${ok ? "is-ok" : "is-bad"}` : "mre-slot"}>{p ?? "____"}</span>
              {it.line.slice(4)}
            </p>
            {p ? (
              <Say ok={ok}>{ok ? `${it.answer}: ${FEELINGS.find((x) => x.w === it.answer)!.feeling}.` : `It is ${it.answer}: ${FEELINGS.find((x) => x.w === it.answer)!.feeling}.`}</Say>
            ) : (
              <Picker label={`Line ${i + 1}`} options={["Bravo", "Wow", "Alas"].map((v) => ({ value: v, label: v }))} value={null} onPick={(v) => setPicks((s) => s.map((x, k) => (k === i ? v : x)))} />
            )}
          </div>
        );
      })}
    </Lab>
  );
}

export function MrIntFeelDemo() {
  return (
    <ScenePlayer
      topicId="mrinterj"
      conceptId="en-mr-int-feel"
      title="Project day: pain, accidents and joy"
      place="lab"
      time="11:00 am"
      cast={["priya", "ravi", "rao"]}
      script={FEEL_SCRIPT}
      end={{ who: "priya", great: "One short word, one sudden feeling!", keep: "Match the feeling: pain, mistake, joy, praise, sadness, surprise. Try the practice." }}
      extra={
        <>
          <FaceBoard />
          <FeelMatch />
        </>
      }
      challenges={[
        { kind: "choice", prompt: "An interjection is usually followed by…", options: ["an exclamation mark (!)", "a question mark (?)", "a colon (:)"], answer: 0, explain: "It is usually followed by an exclamation mark (!)." },
        { kind: "choice", prompt: "Which interjection shows sadness or regret?", options: ["Alas", "Hurray", "Oops"], answer: 0, explain: "Alas: sadness or regret. Alas, the shop was closed." },
        { kind: "choice", prompt: "“Wow! What a view!” shows…", options: ["surprise or admiration", "sudden pain", "a small mistake"], answer: 0, explain: "Wow: surprise or admiration." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. Set 1 Q3 conversation */

const line = (i: number) => INTERJ_CHAT[i][1].replace(/\(\d+\) ______/, "____");
const lb = (i: number) => `Q3 (${i + 1}) · ${INTERJ_CHAT[i][0]}`;

const CHAT_SCRIPT: Beat[] = [
  { say: "rao", text: "Set 1 Q3: Riya and Arjun’s conversation. Ten blanks, twelve words in the box. Use each word only once; two words are extra." },
  {
    ask: "kiran",
    text: `${INTERJ_CHAT[0][0]}: “${line(0)}” Which word?`,
    options: ["Ouch", "Oops", "Alas"],
    answer: 0,
    why: "(1) pain from a cut.",
    then: fillBlanks(line(0), ["Ouch"], 1, { label: lb(0), boxes: INT_BOXES, box: ["int"], fresh: true }),
  },
  {
    ask: "meera",
    text: `${INTERJ_CHAT[6][0]}: “${line(6)}” always or never?`,
    options: ["always", "never"],
    answer: 0,
    why: "(7) “she never doubted”, so she believed in them every time.",
    then: fillBlanks(line(6), ["always"], 1, { label: lb(6), boxes: INT_BOXES, box: ["adv"], fresh: true, marks: { doubted: { clue: true } } }),
  },
  {
    ask: "kiran",
    text: `${INTERJ_CHAT[7][0]}: “${line(7)}” always or never?`,
    options: ["never", "always"],
    answer: 0,
    why: "(8) “I was sure we would lose”, so he did not expect to win at all.",
    then: fillBlanks(line(7), ["never"], 1, { label: lb(7), boxes: INT_BOXES, box: ["adv"], fresh: true, marks: { lose: { clue: true } } }),
  },
  {
    ask: "meera",
    text: `${INTERJ_CHAT[9][0]}: “${line(9)}” late or lately?`,
    options: ["late", "lately"],
    answer: 0,
    why: "(10) not at a late hour.",
    then: fillBlanks(line(9), ["late"], 1, { label: lb(9), boxes: INT_BOXES, box: ["adv"], fresh: true }),
  },
  { say: "rao", mood: "happy", text: "When all ten are filled, two words are left: Alas and lately. ½ mark per correct entry." },
];

function BoxGame() {
  const [picks, setPicks] = useState<(string | null)[]>(INTERJ_CHAT.map(() => null));
  const [at, setAt] = useState(0);
  // A word leaves the box once its own blank is filled (right or wrong, the right word is shown in the line).
  const used = new Set(picks.map((p, i) => (p ? INTERJ_ANSWERS[i] : null)).filter(Boolean) as string[]);
  const left = INTERJ_BOX.filter((w) => !used.has(w));
  const done = picks.every(Boolean);
  const score = picks.filter((p, i) => p === INTERJ_ANSWERS[i]).length;
  return (
    <Lab title="Words leave the box as you use them" note="Fill the blanks in order. One try each. Watch which two words are left.">
      <div className="mre-wordbox" aria-label="Box">
        {INTERJ_BOX.map((w) => (
          <span key={w} className={used.has(w) ? "mre-boxword is-gone" : done ? "mre-boxword is-extra mre-glow" : "mre-boxword"}>
            {w}
          </span>
        ))}
      </div>
      <div className="mre-chat">
        {INTERJ_CHAT.slice(0, Math.min(at + 1, INTERJ_CHAT.length)).map(([who, t], i) => {
          const p = picks[i];
          const ok = p === INTERJ_ANSWERS[i];
          const [a, b] = t.split(/\(\d+\) ______/);
          return (
            <div key={i} className={who === "Arjun" ? "mre-bubble is-right mre-rise" : "mre-bubble mre-rise"}>
              <b>{who}</b>
              <p>
                {a}
                <span className={p ? `mre-slot ${ok ? "is-ok" : "is-bad"}` : "mre-slot"}>{p ? INTERJ_ANSWERS[i] : `(${i + 1})`}</span>
                {b}
              </p>
              {p ? (
                <Say ok={ok}>{ok ? `(${i + 1}) ${INTERJ_WHY[i]}` : `You chose ${p}. (${i + 1}) ${INTERJ_ANSWERS[i]}: ${INTERJ_WHY[i]}`}</Say>
              ) : (
                <Picker
                  label={`Blank ${i + 1}`}
                  options={left.map((v) => ({ value: v, label: v }))}
                  value={null}
                  onPick={(v) => {
                    setPicks((s) => s.map((x, k) => (k === i ? v : x)));
                    setAt(i + 1);
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
      {done ? (
        <Say ok={score >= 8}>
          {score}/10 correct ({score / 2} marks). The two unused words are “Alas” and “lately”.
        </Say>
      ) : null}
      {done ? (
        <div className="mre-row">
          <button
            type="button"
            className="mre-btn is-quiet"
            onClick={() => {
              setPicks(INTERJ_CHAT.map(() => null));
              setAt(0);
            }}
          >
            Start again
          </button>
        </div>
      ) : null}
    </Lab>
  );
}

export function MrIntChatDemo() {
  return (
    <ScenePlayer
      topicId="mrinterj"
      conceptId="en-mr-int-chat"
      title="Riya and Arjun win the prize"
      place="classroom"
      time="2:00 pm"
      cast={["kiran", "meera", "rao"]}
      script={CHAT_SCRIPT}
      end={{ who: "meera", great: "Feelings for interjections, clues for adverbs!", keep: "Read the clue in each line and cross words off. Try the practice." }}
      extra={<BoxGame />}
      challenges={[
        { kind: "choice", prompt: "Riya: “Look, the results are out! ____! We’ve won the first prize!”", options: ["Hurray", "Bravo", "Alas"], answer: 0, explain: "(5) joy at winning." },
        { kind: "choice", prompt: "Arjun: “____! You presented our project brilliantly, Riya.”", options: ["Bravo", "Hurray", "Oops"], answer: 0, explain: "(6) praise for the presentation." },
        { kind: "choice", prompt: "“After a long wait, the judges ____ announced the results.”", options: ["finally", "lately", "never"], answer: 0, explain: "(9) “after a long wait”." },
      ]}
    />
  );
}
