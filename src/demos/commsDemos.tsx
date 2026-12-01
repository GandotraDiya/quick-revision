import { useState } from "react";
import { BoardCheck } from "../components/Board";
import { DragCheck } from "../components/DragCheck";
import { DemoFrame, Segmented } from "../components/DemoControls";

function WordPick({
  prompt,
  choices,
  answer,
  success,
  line,
  onCorrect,
}: {
  prompt: string;
  choices: string[];
  answer: string;
  success: string;
  line: (choice: string) => string;
  onCorrect: () => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [paid, setPaid] = useState(false);
  return (
    <div className="pipe">
      <p className="pipe-step">{prompt}</p>
      <p className={picked ? "sentence-live is-in" : "sentence-live"} key={picked ?? "blank"}>
        {picked ? line(picked) : "Pick a word. The sentence rewrites around it."}
      </p>
      <div className="stepper-bar">
        {choices.map((choice) => (
          <button
            key={choice}
            type="button"
            className={picked === choice ? "button button-primary" : "button"}
            onClick={() => {
              setPicked(choice);
              setChecked(false);
            }}
          >
            {choice}
          </button>
        ))}
      </div>
      <BoardCheck
        ready={picked != null}
        checked={checked}
        correct={picked === answer}
        onCheck={() => {
          setChecked(true);
          if (picked === answer && !paid) {
            setPaid(true);
            onCorrect();
          }
        }}
        onReset={() => {
          setPicked(null);
          setChecked(false);
        }}
        success={success}
        hint="That word does not repair the sentence. The line above is the one you built."
      />
    </div>
  );
}

export function ConnectorDemo() {
  const [index, setIndex] = useState(0);
  const [scored, setScored] = useState<number[]>([]);
  const items = [
    {
      prompt: "It was raining heavily. The match continued. Pick the connector.",
      choices: ["although", "because"],
      answer: "although",
      success: "Although marks the contrast. The match continued despite the rain.",
      line: (choice: string) =>
        choice === "although"
          ? "Although it was raining heavily, the match continued."
          : "Because it was raining heavily, the match continued.",
    },
    {
      prompt: "She practised every day ___ she won. Pick the connector.",
      choices: ["therefore", "however"],
      answer: "therefore",
      success: "Therefore marks the result. A semicolon comes before it.",
      line: (choice: string) => `She practised every day; ${choice} she won.`,
    },
    {
      prompt: "Although the road was blocked, but the ambulance reached on time. What do you drop?",
      choices: ["although", "but"],
      answer: "but",
      success: "One contrast uses one connector. Drop but.",
      line: (choice: string) =>
        choice === "but"
          ? "Although the road was blocked, the ambulance reached on time."
          : "The road was blocked, but the ambulance reached on time.",
    },
  ];
  const item = items[index];
  return (
    <DemoFrame
      caption="Pick a word. The sentence rewrites at once. Check scores the repair."
      headAction={<span className="score-pill">{scored.length * 10} pts</span>}
    >
      <WordPick
        key={index}
        {...item}
        onCorrect={() => setScored((itemsScored) => (itemsScored.includes(index) ? itemsScored : [...itemsScored, index]))}
      />
      <button type="button" className="button" onClick={() => setIndex((value) => (value + 1) % items.length)}>
        Next sentence
      </button>
    </DemoFrame>
  );
}

export function AgreementDemoPaper() {
  const [points, setPoints] = useState(0);
  return (
    <DemoFrame caption="Pick the verb. The sentence rewrites, then check." headAction={<span className="score-pill">{points} pts</span>}>
      <WordPick
        prompt="Each of the students ___ submitted the assignment."
        choices={["have", "has"]}
        answer="has"
        success="Each is singular. The plural after of does not control the verb."
        line={(choice) => `Each of the students ${choice} submitted the assignment.`}
        onCorrect={() => setPoints(10)}
      />
    </DemoFrame>
  );
}

export function TagsDemo() {
  const [index, setIndex] = useState(0);
  const [scored, setScored] = useState<number[]>([]);
  const items = [
    {
      prompt: "You have submitted the form, ___",
      choices: ["haven't you?", "have you?"],
      answer: "haven't you?",
      success: "A positive statement takes a negative tag, with the same auxiliary.",
      line: (choice: string) => `You have submitted the form, ${choice}`,
    },
    {
      prompt: "Let's begin the discussion, ___",
      choices: ["shall we?", "will we?"],
      answer: "shall we?",
      success: "Let's always takes shall we.",
      line: (choice: string) => `Let's begin the discussion, ${choice}`,
    },
    {
      prompt: "Nobody was hurt in the incident, ___",
      choices: ["were they?", "weren't they?"],
      answer: "were they?",
      success: "Nobody is already negative, so the tag is positive.",
      line: (choice: string) => `Nobody was hurt in the incident, ${choice}`,
    },
  ];
  return (
    <DemoFrame caption="Pick the tag. The sentence finishes at once." headAction={<span className="score-pill">{scored.length * 10} pts</span>}>
      <WordPick
        key={index}
        {...items[index]}
        onCorrect={() => setScored((itemsScored) => (itemsScored.includes(index) ? itemsScored : [...itemsScored, index]))}
      />
      <button type="button" className="button" onClick={() => setIndex((value) => (value + 1) % items.length)}>
        Next tag
      </button>
    </DemoFrame>
  );
}

export function ClausesDemo() {
  return (
    <DemoFrame caption="The first half cannot stand alone. The second half can.">
      <p className="pipe-step">Although the projector failed,</p>
      <p className="pipe-step is-on">the meeting started on time.</p>
    </DemoFrame>
  );
}

export function OrderDemo() {
  return (
    <DemoFrame caption="The groups in the order the sentence needs.">
      <p className="pipe-step is-on">The committee approved the design that reduced the cost, but it asked for a safety review.</p>
    </DemoFrame>
  );
}

export function ParagraphDemoPaper() {
  return (
    <DemoFrame caption="Drag the hostel sentences into A–C–B–D–E, then submit.">
      <DragCheck
        options={[
          { id: "a", label: "A The bill had risen" },
          { id: "c", label: "C Lights were left on" },
          { id: "b", label: "B Motion-sensor lights" },
          { id: "d", label: "D A trial on two floors" },
          { id: "e", label: "E Consumption fell" },
        ]}
        slots={[
          { id: "1", prompt: "1", answerId: "a" },
          { id: "2", prompt: "2", answerId: "c" },
          { id: "3", prompt: "3", answerId: "b" },
          { id: "4", prompt: "4", answerId: "d" },
          { id: "5", prompt: "5", answerId: "e" },
        ]}
        answerNote="A – C – B – D – E. The canteen paragraph, separately, is Q – R – S – P."
      />
    </DemoFrame>
  );
}

export function EssayDemoPaper() {
  const [which, setWhich] = useState("attendance");
  return (
    <DemoFrame
      caption="The shape of the paper’s model. The full essay is the answer on the question card."
      controls={
        <Segmented
          label="Essay"
          value={which}
          options={[
            { value: "attendance", label: "Attendance" },
            { value: "social", label: "Social media" },
          ]}
          onChange={setWhich}
        />
      }
    >
      <p className="pipe-step is-on">
        {which === "attendance"
          ? "Agree, with flexibility: attendance, then the limit for illness and internships, then the position again."
          : "Both sides, then a position: a bridge when it is used with purpose and limits."}
      </p>
    </DemoFrame>
  );
}

export function PromptTypesDemo() {
  const [which, setWhich] = useState("role");
  const text = {
    role: "You are a tour guide in Jaipur. The identity shapes the tone.",
    socratic: "Why, what evidence, how might a critic respond. A chain of questions.",
    scenario: "The campus Wi-Fi fails on the morning of an exam. A situation to manage.",
  }[which];
  return (
    <DemoFrame
      caption="Three kinds. A rewritten prompt then names the reader, the parts and the length."
      controls={
        <Segmented
          label="Type"
          value={which}
          options={[
            { value: "role", label: "Role" },
            { value: "socratic", label: "Socratic" },
            { value: "scenario", label: "Scenario" },
          ]}
          onChange={setWhich}
        />
      }
    >
      <p className="pipe-step is-on">{text}</p>
    </DemoFrame>
  );
}

export function DialogueDemo() {
  const [points, setPoints] = useState(0);
  return (
    <DemoFrame caption="Pick the line you can say. It drops into the turn." headAction={<span className="score-pill">{points} pts</span>}>
      <WordPick
        prompt="Which line is correct?"
        choices={["I am totally agree with Priya.", "I totally agree with Priya."]}
        answer="I totally agree with Priya."
        success="Agree is a main verb. It does not follow am."
        line={(choice) => choice}
        onCorrect={() => setPoints(10)}
      />
    </DemoFrame>
  );
}
