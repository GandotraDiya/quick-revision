import { useMemo } from "react";
import { CodeView, PyConsole, fmt, outputs, runProgram, stripComment, typeName, viewOf, type Run, type ViewLine } from "../pyEngine";
import { StepPlayer, useStepPlayer, type StepState } from "./StepPlayer";
import { VarBoxes, type VarItem } from "./VarBoxes";

/**
 * Runs a Python program one traced line at a time (using the site's own Python simulator, pyEngine).
 * Each step highlights the running line in amber, updates the variable lockers and the Output panel,
 * and gets a plain-English caption such as "Step 3: line 2 checks marks >= 35 → True, so its block runs."
 */
export function useCodeRun(source: string, inputs: string[] = [], start: "first" | "last" = "last") {
  const full = useMemo(() => runProgram(source, inputs), [source, inputs]);
  const total = Math.max(1, full.trace.length);
  const steps = useStepPlayer(total, start);
  const partial = useMemo(() => (full.trace.length ? runProgram(source, inputs, steps.index + 1) : full), [full, source, inputs, steps.index]);
  const before = useMemo(() => (steps.index > 0 ? runProgram(source, inputs, steps.index) : null), [source, inputs, steps.index]);
  const atEnd = steps.index >= total - 1;
  // On the last step show the whole finished run (including a final error or a pause at input()).
  const shown: Run = atEnd ? full : partial;
  const line = shown.trace[steps.index] ?? null;
  const caption = captionFor(source, steps.index, shown, before, atEnd ? full : null);

  const tones: Record<number, ViewLine["tone"]> = {};
  const ran = new Set(shown.trace);
  source.split("\n").forEach((raw, i) => {
    if (!stripComment(raw).trim()) return;
    if (!ran.has(i + 1) && full.done) tones[i + 1] = "skip";
  });
  if (line) tones[line] = "run";
  if (shown.errorLine) tones[shown.errorLine] = "bad";

  const vars: VarItem[] = Object.entries(shown.env).map(([name, value]) => ({ name, value: value.t === "str" ? `"${fmt(value)}"` : fmt(value), type: typeName(value) }));
  return { full, shown, steps, caption, lines: viewOf(source, tones), vars, line };
}

function captionFor(source: string, index: number, run: Run, before: Run | null, finished: Run | null): string {
  const n = index + 1;
  const lineNo = run.trace[index];
  if (finished?.errorLine && (lineNo == null || finished.errorLine === lineNo || index >= run.trace.length - 1)) {
    const err = finished.lines.find((l) => l.kind === "err");
    return `Step ${n}: line ${finished.errorLine} stops the program with an error → ${err && err.kind === "err" ? err.text : "error"}`;
  }
  if (finished?.waiting && index >= run.trace.length - 1) return `Step ${n}: input() waits for the user to type a value.`;
  if (lineNo == null) return `Step ${n}`;
  const code = stripComment(source.split("\n")[lineNo - 1] ?? "").trim();
  const head = `Step ${n}: line ${lineNo}`;
  const cond = code.match(/^(if|elif)\s+(.*):$/);
  if (cond) {
    const value = run.conds[lineNo];
    return `${head} checks ${cond[2]} → ${value ? "True, so its block runs" : "False, so its block is skipped"}.`;
  }
  if (/^else\s*:$/.test(code)) return `${head}: every condition above was False, so the else block runs.`;
  const newOut = before ? outputs(run).slice(outputs(before).length) : outputs(run);
  const assign = code.match(/^([A-Za-z_]\w*)\s*=(?!=)/);
  if (assign) {
    const name = assign[1];
    const value = run.env[name];
    const old = before?.env[name];
    if (value) {
      const shown = value.t === "str" ? `"${fmt(value)}"` : fmt(value);
      if (old && fmt(old) !== fmt(value)) return `${head}: ${name} changes from ${old.t === "str" ? `"${fmt(old)}"` : fmt(old)} to ${shown}; the old value is gone.`;
      return `${head}: ${name} gets ${shown} (${typeName(value)}).`;
    }
  }
  if (newOut.length) return `${head} prints ${newOut.map((t) => `“${t}”`).join(", ")}.`;
  return `${head} runs.`;
}

/** The full runner in one block: code with the running line, variable lockers, Output, and the step controls. */
export function CodeRunner({
  source,
  inputs,
  onInputs,
  label = "main.py",
  start = "last",
  showVars = true,
}: {
  source: string;
  inputs?: string[];
  onInputs?: (inputs: string[]) => void;
  label?: string;
  start?: "first" | "last";
  showVars?: boolean;
}) {
  const r = useCodeRun(source, inputs ?? [], start);
  return <CodeRunnerParts run={r} inputs={inputs} onInputs={onInputs} label={label} showVars={showVars} />;
}

export function CodeRunnerParts({
  run,
  inputs,
  onInputs,
  label = "main.py",
  showVars = true,
}: {
  run: ReturnType<typeof useCodeRun>;
  inputs?: string[];
  onInputs?: (inputs: string[]) => void;
  label?: string;
  showVars?: boolean;
}) {
  return (
    <div className="cr">
      <CodeView label={label} lines={run.lines} />
      {showVars ? <VarBoxes items={run.vars} /> : null}
      <PyConsole run={run.shown} inputs={inputs} onInputs={onInputs} />
      <StepPlayer steps={run.steps as StepState} caption={run.caption} label="Run the program step by step" />
    </div>
  );
}
