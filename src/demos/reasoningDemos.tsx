import { useEffect, useState } from "react";
import { BoardCheck } from "../components/Board";
import { DemoFrame, Segmented } from "../components/DemoControls";
import { Stepper } from "../components/Stepper";

function PlaceSeats({
  people,
  answer,
  clue,
}: {
  people: string[];
  answer: (string | null)[];
  clue: string;
}) {
  const [seats, setSeats] = useState<(string | null)[]>(answer.map(() => null));
  const [who, setWho] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [watching, setWatching] = useState(false);
  const [shown, setShown] = useState(0);
  const [points, setPoints] = useState(0);
  const used = new Set(seats.filter((seat): seat is string => Boolean(seat)));
  const correct = seats.every((seat, index) => seat === answer[index]);
  const view = watching ? answer.map((seat, index) => (index < shown ? seat : null)) : seats;

  useEffect(() => {
    if (!watching) return;
    if (shown >= answer.length) return;
    const id = window.setTimeout(() => setShown((value) => value + 1), 420);
    return () => window.clearTimeout(id);
  }, [watching, shown, answer.length]);

  return (
    <>
      <p className="score-pill">{points} pts</p>
      <p>{clue}</p>
      <button
        type="button"
        className="button"
        onClick={() => {
          if (watching && shown >= answer.length) {
            setWatching(false);
            setShown(0);
            setSeats(answer.map(() => null));
            setChecked(false);
            return;
          }
          setShown(0);
          setWatching(true);
          setChecked(false);
        }}
      >
        {watching && shown >= answer.length ? "Your turn" : "Watch the row"}
      </button>
      <div className="stepper-bar">
        {people.map((person) => (
          <button
            key={person}
            type="button"
            className={who === person ? "button button-primary" : "button"}
            disabled={used.has(person)}
            onClick={() => setWho(person)}
          >
            {person}
          </button>
        ))}
      </div>
      <div className="seat-row">
        {view.map((seat, index) => (
          <button
            key={index}
            type="button"
            className={seat ? "seat is-on" : "seat"}
            disabled={watching}
            onClick={() => {
              if (watching || !who || used.has(who)) return;
              setSeats((items) => items.map((item, seatIndex) => (seatIndex === index ? who : item)));
              setWho(null);
              setChecked(false);
            }}
          >
            <small>{index + 1}</small>
            {seat ?? "·"}
          </button>
        ))}
      </div>
      <BoardCheck
        ready={seats.every((seat, index) => (answer[index] == null ? true : seat != null))}
        checked={checked}
        correct={correct}
        onCheck={() => {
          setChecked(true);
          if (correct) setPoints(10);
        }}
        onReset={() => {
          setSeats(answer.map(() => null));
          setWho(null);
          setChecked(false);
        }}
        success={answer.filter(Boolean).join(" ")}
        hint="A seat does not match the clue. Reset and place again."
      />
    </>
  );
}

export function LinearDemo() {
  const [which, setWhich] = useState("six");
  const puzzle =
    which === "six"
      ? { people: ["R", "P", "S", "Q", "T", "U"], answer: ["R", "P", "S", "Q", "T", "U"], clue: "Facing North. R is the left end, U the right end, S is third from the left." }
      : which === "eight"
        ? { people: ["E", "A", "H", "D", "C", "F", "G", "B"], answer: ["E", "A", "H", "D", "C", "F", "G", "B"], clue: "Facing North. D is fourth from the left. B is the right end." }
        : { people: ["N", "Q", "R"], answer: [null, "N", null, "Q", "R", null, null], clue: "Facing South. Q is in the middle. Right points toward smaller seat numbers." };
  return (
    <DemoFrame
      caption="Pick a person, then click their seat. Check when the row is full."
      controls={
        <Segmented
          label="Row"
          value={which}
          options={[
            { value: "six", label: "Six, North" },
            { value: "eight", label: "Eight, North" },
            { value: "south", label: "Seven, South" },
          ]}
          onChange={setWhich}
        />
      }
    >
      <PlaceSeats key={which} people={puzzle.people} answer={puzzle.answer} clue={puzzle.clue} />
    </DemoFrame>
  );
}

export function CircularDemo() {
  return (
    <DemoFrame caption="Seats run clockwise. Facing the centre, left is clockwise. Place J first, opposite M.">
      <PlaceSeats
        people={["J", "O", "N", "M", "L", "K"]}
        answer={["J", "O", "N", "M", "L", "K"]}
        clue="J opposite M. K is immediately right of J. O sits between J and N."
      />
    </DemoFrame>
  );
}

export function RowsDemo() {
  const [row, setRow] = useState("south");
  const puzzle =
    row === "south"
      ? { people: ["A", "B", "C"], answer: ["A", "B", "C"], clue: "Row 1 faces South. B is in the middle. A is to B’s right, which is the observer’s left." }
      : { people: ["P", "Q", "R"], answer: ["P", "Q", "R"], clue: "Row 2 faces North. Q faces B. R does not face A." };
  return (
    <DemoFrame
      caption="Place one row, then the other. The same seat number faces the same seat number."
      controls={
        <Segmented
          label="Row"
          value={row}
          options={[
            { value: "south", label: "Row 1, South" },
            { value: "north", label: "Row 2, North" },
          ]}
          onChange={setRow}
        />
      }
    >
      <PlaceSeats key={row} people={puzzle.people} answer={puzzle.answer} clue={puzzle.clue} />
    </DemoFrame>
  );
}

export function StrategyDemo() {
  return (
    <DemoFrame caption="A, an empty seat, B. Do not place it until something else fixes one end of the block.">
      <div className="seat-row">
        <div className="seat is-on">A</div>
        <div className="seat">·</div>
        <div className="seat is-on">B</div>
      </div>
      <p>Place the ends and the middle first. Then drop this block into the gap that fits. Check every clue at the end.</p>
    </DemoFrame>
  );
}

export function RelationWordsDemo() {
  return (
    <DemoFrame caption="The stack is the generations. The label says which side of the family.">
      <p className="pipe-step">Parents’ generation: paternal uncle, maternal uncle</p>
      <p className="pipe-step is-on">Your generation: cousin</p>
      <p className="pipe-step">One generation down: nephew, niece</p>
    </DemoFrame>
  );
}

export function FamilyDemo() {
  const clues = ["M, the oldest", "O, M’s son", "P, O’s brother", "N, O’s child"];
  return (
    <DemoFrame caption="One generation at a time. P is N’s paternal uncle. M is N’s paternal grandmother.">
      <Stepper labels={clues}>
        {(index) => (
          <div className="pipe">
            {clues.slice(0, index + 1).map((clue) => (
              <p key={clue} className="pipe-step is-on">
                {clue}
              </p>
            ))}
          </div>
        )}
      </Stepper>
    </DemoFrame>
  );
}

export function CodeDemo() {
  const [which, setWhich] = useState("x");
  const pairs = which === "x" ? ["X is the father of Y", "Y is the sister of Z", "Z is the wife of W", "X is the father-in-law of W"] : ["A is the son of B", "B is the husband of C", "C is the daughter of D", "D is A’s maternal grandparent. Gender unknown."];
  return (
    <DemoFrame
      caption="Each Next reads one pair. Stop when the asked relation is on the page."
      controls={
        <Segmented
          label="Expression"
          value={which}
          options={[
            { value: "x", label: "X and W" },
            { value: "d", label: "D and A" },
          ]}
          onChange={setWhich}
        />
      }
    >
      <Stepper key={which} labels={pairs}>
        {(index) => <p className="pipe-step is-on">{pairs[index]}</p>}
      </Stepper>
    </DemoFrame>
  );
}
