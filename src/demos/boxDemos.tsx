import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { DemoFrame, Field, Readout, Segmented, Slider } from "../components/DemoControls";
import { useRounds } from "../components/useRounds";

const layerCopy = {
  content: "Content is the inner area. Its size stays fixed here so padding, border, and margin can be seen adding around it.",
  padding: "Padding sits inside the border. It increases the box and keeps the element's background.",
  border: "The border wraps the padding. Under content-box it is added outside the content width.",
  margin: "Margin sits outside the border. It separates this element from others and has no background.",
} as const;

type Layer = keyof typeof layerCopy;

const BOX_GOALS = [
  { label: "Make the total width 200px.", hit: (total: number, pad: number, border: number, margin: number) => total === 200 && (pad > 0 || border > 0 || margin > 0) },
  { label: "Take padding, border, and margin to 0. Only the 140px content should remain.", hit: (total: number) => total === 140 },
  { label: "Set padding to 40px and leave border and margin at 0.", hit: (_total: number, pad: number, border: number, margin: number) => pad === 40 && border === 0 && margin === 0 },
];

export function BoxModelDemo() {
  const [pad, setPad] = useState(16);
  const [border, setBorder] = useState(6);
  const [margin, setMargin] = useState(24);
  const [layer, setLayer] = useState<Layer>("content");
  const round = useRounds(BOX_GOALS.length);
  const content = 140;
  const total = content + pad * 2 + border * 2 + margin * 2;
  const goal = BOX_GOALS[round.index];
  const cls = (name: Layer) => (layer === name ? `layer layer-${name} is-selected` : `layer layer-${name}`);

  useEffect(() => {
    if (goal.hit(total, pad, border, margin)) round.hit();
  }, [goal, total, pad, border, margin, round]);

  return (
    <DemoFrame
      title="Interactive box model"
      caption="Move a slider. The layers grow, and the total width changes with them. Content stays 140px, which is content-box behaviour."
      headAction={<span className="score-pill">{round.points} pts</span>}
      controls={
        <>
          <Field label="Layer">
            <div className="segmented">
              {(Object.keys(layerCopy) as Layer[]).map((name) => (
                <button key={name} type="button" aria-pressed={layer === name} onClick={() => setLayer(name)}>
                  {name}
                </button>
              ))}
            </div>
          </Field>
          <p className="panel-note">{layerCopy[layer]}</p>
          <Slider label="Padding" value={pad} min={0} max={40} unit="px" onChange={setPad} />
          <Slider label="Border" value={border} min={0} max={20} unit="px" onChange={setBorder} />
          <Slider label="Margin" value={margin} min={0} max={48} unit="px" onChange={setMargin} />
          <p className="panel-note">{round.scored ? (round.last ? "Three widths cleared." : "Width matched.") : goal.label}</p>
          {round.scored && !round.last ? (
            <button type="button" className="button button-primary" onClick={round.next}>
              Next width
            </button>
          ) : null}
        </>
      }
      footer={
        <Readout>
          Total width {total}px = content {content} + padding {pad * 2} + border {border * 2} + margin {margin * 2}
        </Readout>
      }
    >
      <div className="box-stage" aria-hidden="true">
        <div className={cls("margin")} style={{ padding: margin }} onClick={() => setLayer("margin")}>
          {margin >= 14 ? <span className="layer-tag">margin</span> : null}
          <div
            className={cls("border")}
            style={{ padding: border }}
            onClick={(event) => {
              event.stopPropagation();
              setLayer("border");
            }}
          >
            {border >= 14 ? <span className="layer-tag">border</span> : null}
            <div
              className={cls("padding")}
              style={{ padding: pad }}
              onClick={(event) => {
                event.stopPropagation();
                setLayer("padding");
              }}
            >
              {pad >= 14 ? <span className="layer-tag">padding</span> : null}
              <div
                className={cls("content")}
                style={{ width: content, height: 88 }}
                onClick={(event) => {
                  event.stopPropagation();
                  setLayer("content");
                }}
              >
                Content
              </div>
            </div>
          </div>
        </div>
      </div>
    </DemoFrame>
  );
}

export function BoxSizingDemo() {
  const [mode, setMode] = useState<"content-box" | "border-box">("border-box");
  const ref = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState(0);
  useLayoutEffect(() => {
    setMeasured(ref.current?.offsetWidth ?? 0);
  }, [mode]);
  const total = mode === "content-box" ? 180 : 150;
  const inner = mode === "content-box" ? 150 : 120;

  return (
    <DemoFrame
      title="content-box and border-box"
      caption="The declared values stay width 150px, padding 10px, and border 5px. Only box-sizing changes."
      controls={
        <>
          <Segmented
            label="box-sizing"
            value={mode}
            onChange={setMode}
            options={[
              { value: "content-box", label: "content-box" },
              { value: "border-box", label: "border-box" },
            ]}
          />
          <Readout>
            {mode === "border-box"
              ? "Total stays 150px. Content is 150 − 20 − 10 = 120px."
              : "Content stays 150px. Total is 150 + 20 + 10 = 180px."}
          </Readout>
          <dl className="measures">
            <div>
              <dt>Measured border-edge width</dt>
              <dd>{measured}px</dd>
            </div>
            <div>
              <dt>Expected total</dt>
              <dd>{total}px</dd>
            </div>
            <div>
              <dt>Content width</dt>
              <dd>{inner}px</dd>
            </div>
          </dl>
        </>
      }
    >
      <div className="sizing-wrap">
        <div className="ruler" style={{ width: 150 }}>
          width: 150px
        </div>
        <div ref={ref} className="sizing-box" style={{ boxSizing: mode, width: 150, padding: 10, border: "5px solid #0f6e6a" }}>
          {mode}
        </div>
        <div className="ruler ruler-below" style={{ width: total }}>
          {total}px on the page
        </div>
      </div>
    </DemoFrame>
  );
}

export function MarginCollapseDemo() {
  const [bottom, setBottom] = useState(20);
  const [top, setTop] = useState(30);
  const first = useRef<HTMLDivElement>(null);
  const second = useRef<HTMLDivElement>(null);
  const [gap, setGap] = useState(30);
  useLayoutEffect(() => {
    if (!first.current || !second.current) return;
    setGap(second.current.offsetTop - (first.current.offsetTop + first.current.offsetHeight));
  }, [bottom, top]);

  return (
    <DemoFrame
      title="Margin collapsing"
      caption="These are adjacent blocks. The gap is the larger margin, not the sum."
      controls={
        <>
          <Slider label="First margin-bottom" value={bottom} min={0} max={60} unit="px" onChange={setBottom} />
          <Slider label="Second margin-top" value={top} min={0} max={60} unit="px" onChange={setTop} />
          <Readout>
            Measured gap {gap}px. Larger margin {Math.max(bottom, top)}px. Sum would have been {bottom + top}px.
          </Readout>
        </>
      }
    >
      <div className="collapse-flow">
        <div ref={first} className="collapse-box" style={{ marginBottom: bottom }}>
          First block · margin-bottom {bottom}px
          {gap >= 14 ? (
            <span className="gap-marker" style={{ height: gap }} aria-hidden="true">
              {gap}px gap
            </span>
          ) : null}
        </div>
        <div ref={second} className="collapse-box" style={{ marginTop: top }}>
          Second block · margin-top {top}px
        </div>
      </div>
    </DemoFrame>
  );
}

const sample = "CSS sizing keywords wrap only when they must.";

export function IntrinsicDemo() {
  const [available, setAvailable] = useState(220);
  const modes = ["min-content", "max-content", "fit-content"] as const;

  return (
    <DemoFrame
      wide
      title="min-content, max-content, fit-content"
      caption="Drag the available width. min-content wraps tightly, max-content stays on one line, and fit-content uses the space in between."
      controls={
        <>
          <Slider label="Available width" value={available} min={120} max={520} unit="px" onChange={setAvailable} />
          <p className="panel-note">
            min-content is the smallest width without overflow. max-content is one unwrapped line. fit-content will not
            grow past max-content.
          </p>
        </>
      }
    >
      <div className="intrinsic-set">
        {modes.map((mode) => (
          <div key={mode} className="intrinsic-card" style={{ width: available }}>
            <strong>{mode}</strong>
            <p style={{ width: mode }}>{sample}</p>
          </div>
        ))}
      </div>
    </DemoFrame>
  );
}

export function EmRemDemo() {
  const [root, setRoot] = useState(16);
  const [parent, setParent] = useState(20);
  const html = `<!doctype html><html><head><style>
    html { font-size: ${root}px; }
    body { margin: 12px; font-family: sans-serif; }
    .parent { font-size: ${parent}px; }
    .row { margin-top: 8px; }
    .em { font-size: 1.5em; }
    .rem { font-size: 1.5rem; }
  </style></head><body>
    <div>Root ${root}px</div>
    <div class="parent">Parent ${parent}px
      <div class="row em">1.5em child</div>
      <div class="row rem">1.5rem child</div>
    </div>
  </body></html>`;

  return (
    <DemoFrame
      title="em and rem"
      caption="The preview is a separate document, so rem follows that document's root and em follows the parent."
      controls={
        <>
          <Slider label="Root font size" value={root} min={12} max={28} unit="px" onChange={setRoot} />
          <Slider label="Parent font size" value={parent} min={12} max={32} unit="px" onChange={setParent} />
          <Readout>
            1.5em = {parent * 1.5}px from the parent.{"\n"}1.5rem = {root * 1.5}px from the root.
          </Readout>
        </>
      }
    >
      <iframe className="frame" title="em and rem preview" sandbox="" srcDoc={html} style={{ width: "100%", height: 220 }} />
    </DemoFrame>
  );
}

export function MinMaxDemo() {
  const [container, setContainer] = useState(240);
  const min = 160;
  const max = 280;
  const used = Math.min(max, Math.max(min, container));
  const state = container < min ? "The floor wins." : container > max ? "The ceiling wins." : "Between the limits, it fills the container.";

  return (
    <DemoFrame
      title="min-width and max-width"
      caption="The element asks for 100% of the container, then the floor and ceiling take over."
      controls={
        <>
          <Slider label="Container width" value={container} min={100} max={420} unit="px" onChange={setContainer} />
          <p className="panel-note">{state}</p>
          <Readout>
            min-width: {min}px stops it getting narrower. max-width: {max}px stops it getting wider. img {"{"} max-width: 100%; {"}"} keeps an image inside its container.
          </Readout>
        </>
      }
    >
      <div className="frame frame-visible" style={{ width: container, padding: 8 }}>
        <div className="chip" style={{ width: "100%", minWidth: min, maxWidth: max }}>
          Used width about {used}px
        </div>
      </div>
      <p className="stage-label">Outlined frame = container, {container}px</p>
    </DemoFrame>
  );
}

const overflowValues = ["visible", "hidden", "scroll", "auto"] as const;

export function OverflowDemo() {
  const [width, setWidth] = useState(220);
  const [mode, setMode] = useState<(typeof overflowValues)[number]>("auto");

  return (
    <DemoFrame
      title="Overflow"
      caption="The inner bar is 300px wide. The container width and the overflow value change around it."
      controls={
        <>
          <Segmented
            label="overflow"
            value={mode}
            onChange={setMode}
            options={overflowValues.map((value) => ({ value, label: value }))}
          />
          <Slider label="Container width" value={width} min={140} max={420} unit="px" onChange={setWidth} />
          <Readout>overflow: {mode};</Readout>
        </>
      }
    >
      <div className="frame" style={{ width, overflow: mode, padding: 8 }}>
        <div className="chip" style={{ width: 300 }}>
          300px of content
        </div>
        <p>visible spills, hidden clips, scroll always shows bars, auto shows them only when needed.</p>
      </div>
    </DemoFrame>
  );
}
