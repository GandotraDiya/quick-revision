import { useEffect, useState } from "react";
import { BoardCheck } from "../components/Board";
import { DragCheck } from "../components/DragCheck";
import { DemoFrame, Readout, Segmented, Slider } from "../components/DemoControls";
import { Stepper } from "../components/Stepper";
import { useRounds } from "../components/useRounds";

export function SectorDemo() {
  return (
    <DemoFrame caption="Place each activity in its sector, then submit.">
      <DragCheck
        options={[
          { id: "cover", label: "Hospital cover" },
          { id: "loan", label: "A car loan" },
          { id: "bonds", label: "Government bonds" },
          { id: "retire", label: "A retirement portfolio" },
        ]}
        slots={[
          { id: "ins", prompt: "Insurance", answerId: "cover" },
          { id: "bank", prompt: "Banking", answerId: "loan" },
          { id: "cap", prompt: "Capital markets", answerId: "bonds" },
          { id: "wealth", prompt: "Wealth management", answerId: "retire" },
        ]}
        answerNote="Cover is insurance, the loan is banking, bonds are capital markets, the portfolio is wealth management."
      />
    </DemoFrame>
  );
}

export function ThreePiecesDemo() {
  return (
    <DemoFrame caption="The institution offers the instrument. The market is where it trades.">
      <div className="pipe">
        <p className="pipe-step">Instrument — a share, an FD, a bond, a policy</p>
        <p className="pipe-step">Institution — SBI, LIC, a mutual fund</p>
        <p className="pipe-step">Market — NSE or BSE</p>
      </div>
    </DemoFrame>
  );
}

export function ChallengesDemo() {
  return (
    <DemoFrame caption="Three pressures the paper names.">
      <div className="pipe">
        <p className="pipe-step">Fraud is faster than a human review.</p>
        <p className="pipe-step">Rules change, so a fixed checklist goes stale.</p>
        <p className="pipe-step">The volume of transactions and documents is too large to read by hand.</p>
      </div>
    </DemoFrame>
  );
}

export function FraudDemo() {
  return (
    <DemoFrame caption="The same payment, two moments.">
      <Stepper labels={["Hours later", "At authorisation"]}>
        {(index) => (
          <p className="pipe-step is-on">
            {index === 0
              ? "A person reviews the payment hours later. The money has already moved."
              : "A score is ready at authorisation. The payment can be stopped before the loss."}
          </p>
        )}
      </Stepper>
    </DemoFrame>
  );
}

export function CreditDemo() {
  return (
    <DemoFrame caption="A thin file and a wider set of signals. The wider set needs a fairness check.">
      <div className="pipe">
        <p className="pipe-step">Thin file: too little history for a traditional score.</p>
        <p className="pipe-step">Wider signals can score that borrower. Bias is the risk.</p>
      </div>
    </DemoFrame>
  );
}

export function ComplianceDemo() {
  return (
    <DemoFrame caption="Three jobs, in order.">
      <Stepper labels={["Monitor", "Interpret", "Report"]}>
        {(index) => <p className="pipe-step is-on">{["Watch the stream.", "Say what the rule requires.", "Write the report."][index]}</p>}
      </Stepper>
    </DemoFrame>
  );
}

const STAGES = [
  "Load — PyPDFLoader",
  "Split — RecursiveCharacterTextSplitter",
  "Embed — HuggingFaceEmbeddings",
  "Store — Chroma",
  "Retrieve — similarity search, k chunks",
  "Generate — prompt, chunks, citation",
];

export function RagWhyDemo() {
  return (
    <DemoFrame caption="A plain model can invent the rate. RAG reads a document first.">
      <Stepper labels={["Plain model", "RAG"]}>
        {(index) => (
          <p className="pipe-step is-on">
            {index === 0 ? "Current GST on laptops: the model may be past its cutoff, or it may invent a rate." : "Retrieve the notice, then generate the rate from that notice."}
          </p>
        )}
      </Stepper>
    </DemoFrame>
  );
}

const SHUFFLED = [STAGES[3], STAGES[0], STAGES[5], STAGES[1], STAGES[4], STAGES[2]];

export function RagPipelineDemo() {
  const [order, setOrder] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [frame, setFrame] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const pool = SHUFFLED.filter((stage) => !order.includes(stage));
  const correct = order.length === STAGES.length && order.every((stage, index) => stage === STAGES[index]);

  useEffect(() => {
    if (!playing) return;
    if (frame >= STAGES.length - 1) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setFrame((value) => value + 1), 700);
    return () => window.clearTimeout(id);
  }, [playing, frame]);

  return (
    <DemoFrame caption="Play the pipeline, then put the shuffled stages back into that order.">
      <p className={frame >= 0 ? "pipe-step is-on run-step" : "pipe-step"} key={frame}>
        {frame < 0 ? "The notice is waiting." : STAGES[frame]}
      </p>
      <button
        type="button"
        className="button"
        disabled={playing}
        onClick={() => {
          setFrame(-1);
          setPlaying(true);
        }}
      >
        Play the pipeline
      </button>
      <p className="pipe-step">{order.length ? order.map((stage) => stage.split(" — ")[0]).join(" → ") : "Your order is empty."}</p>
      <div className="stepper-bar">
        {pool.map((stage) => (
          <button
            key={stage}
            type="button"
            className="button"
            onClick={() => {
              setOrder((items) => [...items, stage]);
              setChecked(false);
            }}
          >
            {stage.split(" — ")[0]}
          </button>
        ))}
      </div>
      <BoardCheck
        ready={order.length === STAGES.length}
        checked={checked}
        correct={correct}
        onCheck={() => setChecked(true)}
        onReset={() => {
          setOrder([]);
          setChecked(false);
        }}
        success="Load, split, embed, store, retrieve, generate. Retrieval cannot run before the store exists."
        hint="Start with load. The store has to exist before retrieve."
      />
    </DemoFrame>
  );
}

export function RagChunksDemo() {
  const [overlap, setOverlap] = useState(0);
  const [points, setPoints] = useState(0);
  const kept = overlap > 0;

  useEffect(() => {
    if (kept) setPoints(10);
  }, [kept]);

  return (
    <DemoFrame
      caption="Drag the overlap. At 0 the sentence is cut off one chunk. Past 0 it sits in both, and the line underneath changes."
      headAction={<span className="score-pill">{points} pts</span>}
      controls={
        <>
          <Slider label="Overlap" value={overlap} min={0} max={40} onChange={setOverlap} />
          <p className="panel-note">{kept ? "The sentence survives the cut." : "Give the cut enough overlap that the sentence survives."}</p>
        </>
      }
      footer={<Readout>{kept ? "Both chunks keep the sentence, so retrieval can still see it." : "A cut with no overlap hides the sentence from one chunk."}</Readout>}
    >
      <div className="chunk-stage">
        <p className="pipe-step">Chunk 1</p>
        <p className="chunk-share" style={{ opacity: kept ? 1 : 0.35, transform: `scaleX(${kept ? 0.55 + overlap / 90 : 0.45})` }}>
          Tax is charged when the shares are sold.
        </p>
        <p className="pipe-step">Chunk 2 {kept ? "keeps that sentence too." : "starts after the cut."}</p>
      </div>
    </DemoFrame>
  );
}

export function RagEmbedDemo() {
  return (
    <DemoFrame caption="Nearby means the same idea. Apart means a different sense of the word.">
      <p className="pipe-step is-on">“Tax on selling shares held for two years” sits next to “long-term capital gains on equity”.</p>
      <p className="pipe-step">“Interest” as curiosity stays apart from “interest” as bank interest.</p>
    </DemoFrame>
  );
}

export function RagToolsDemo() {
  const [tool, setTool] = useState("docs");
  return (
    <DemoFrame
      caption="The question chooses the tool."
      controls={
        <Segmented
          label="Question"
          value={tool}
          options={[
            { value: "docs", label: "GST or ELSS" },
            { value: "price", label: "Gold price" },
          ]}
          onChange={setTool}
        />
      }
    >
      <p className="pipe-step is-on">{tool === "docs" ? "search_finance_docs" : "get_market_price"}</p>
    </DemoFrame>
  );
}

const RAGAS_GOALS = ["generation", "retrieval"] as const;

export function RagasDemo() {
  const [recall, setRecall] = useState(80);
  const [faith, setFaith] = useState(80);
  const round = useRounds(RAGAS_GOALS.length);
  const stage =
    recall >= 70 && faith <= 55 ? "generation" : recall <= 55 && faith >= 70 ? "retrieval" : recall < 60 && faith < 60 ? "both weak" : "neither is failing";
  const goal = RAGAS_GOALS[round.index];

  useEffect(() => {
    if (stage === goal) round.hit();
  }, [stage, goal, round]);

  return (
    <DemoFrame
      caption="Drag the two scores. The failed stage changes with them. The paper’s cases are recall 0.92 with faithfulness 0.45, and recall 0.40 with faithfulness 0.90."
      headAction={<span className="score-pill">{round.points} pts</span>}
      controls={
        <>
          <Slider label="Recall" value={recall} min={0} max={100} onChange={setRecall} />
          <Slider label="Faithfulness" value={faith} min={0} max={100} onChange={setFaith} />
          <div className="meter" aria-hidden="true">
            <span style={{ width: `${recall}%` }} />
          </div>
          <div className="meter" aria-hidden="true">
            <span style={{ width: `${faith}%` }} />
          </div>
          <p className="panel-note">
            {round.scored ? (round.last ? "Both failures named." : "That stage matches.") : `Make the weak stage read ${goal}.`}
          </p>
          {round.scored && !round.last ? (
            <button type="button" className="button button-primary" onClick={round.next}>
              Next case
            </button>
          ) : null}
        </>
      }
      footer={
        <Readout>
          Recall {(recall / 100).toFixed(2)}, faithfulness {(faith / 100).toFixed(2)}. Weak stage: {stage}.
        </Readout>
      }
    >
      <p className="pipe-step is-on run-step" key={stage}>
        {stage === "generation"
          ? "The chunks were there. Fix generation, not the retriever."
          : stage === "retrieval"
            ? "The answer stayed faithful to a thin context. Fix retrieval."
            : "Move one score until a single stage is the weak one."}
      </p>
    </DemoFrame>
  );
}

export function RagJudgeDemo() {
  return (
    <DemoFrame caption="Scale, then spot-check. A fluent wrong answer is still wrong, and in finance it can cost money.">
      <p className="pipe-step">A judge model can score thousands of answers. It tends to reward fluent writing.</p>
      <p className="pipe-step">People still read a sample. A finance mistake can be a penalty. A film suggestion cannot.</p>
    </DemoFrame>
  );
}

export function AgentKindsDemo() {
  return (
    <DemoFrame caption="Same job, two places to run it.">
      <p className="pipe-step">IDE-native: Cursor, GitHub Copilot. Lower autonomy.</p>
      <p className="pipe-step">CLI-first: Claude Code, Gemini CLI. Higher autonomy.</p>
    </DemoFrame>
  );
}

export function AgentSkillDemo() {
  return (
    <DemoFrame caption="The folder is the skill. The spike is the rule inside it.">
      <p className="pipe-step">.claude/skills/monthly-spend-report/SKILL.md</p>
      <p className="pipe-step is-on">Flag a category above twice its 3-month average.</p>
    </DemoFrame>
  );
}

export function IndicatorsDemo() {
  const [cross, setCross] = useState("golden");
  return (
    <DemoFrame
      caption="The short average crosses the long one. RSI is a separate scale."
      controls={
        <Segmented
          label="Cross"
          value={cross}
          options={[
            { value: "golden", label: "Golden" },
            { value: "death", label: "Death" },
          ]}
          onChange={setCross}
        />
      }
    >
      <div className="cross" aria-hidden="true">
        <span className={cross === "golden" ? "" : "is-other"} />
      </div>
      <p>{cross === "golden" ? "50-day rises through the 200-day. Bullish." : "50-day falls through the 200-day. Bearish."}</p>
      <p>RSI: 30 oversold · between is neutral · 70 overbought.</p>
    </DemoFrame>
  );
}
