import { useState } from "react";
import { CodeBlock } from "../components/CodeBlock";
import { DemoFrame, Field, Readout, Segmented, Slider } from "../components/DemoControls";

const items = ["One", "Two", "Three", "Four"];

export function FrDemo() {
  const ratios = ["1fr 1fr", "1fr 2fr", "2fr 3fr"] as const;
  const [ratio, setRatio] = useState<(typeof ratios)[number]>("1fr 2fr");
  return (
    <DemoFrame
      title="The fr unit"
      caption="fr shares the free space that remains after gaps. 1fr 2fr gives the second column twice the first."
      controls={
        <>
          <Segmented label="Column ratio" value={ratio} onChange={setRatio} options={ratios.map((value) => ({ value, label: value }))} />
          <Readout>grid-template-columns: {ratio};</Readout>
        </>
      }
    >
      <div className="layout-box" style={{ display: "grid", gridTemplateColumns: ratio, gap: 8, padding: 8 }}>
        {ratio.split(" ").map((part, index) => (
          <div key={part + index} className="chip">
            {part}
          </div>
        ))}
      </div>
    </DemoFrame>
  );
}

export function FlexVsGridDemo() {
  const [mode, setMode] = useState<"flex" | "grid">("flex");
  return (
    <DemoFrame
      title="Flexbox and Grid"
      caption="The same four items. Flex keeps them on one axis. Grid places them in two dimensions."
      controls={
        <>
          <Segmented
            label="Layout"
            value={mode}
            onChange={setMode}
            options={[
              { value: "flex", label: "Flexbox" },
              { value: "grid", label: "Grid" },
            ]}
          />
          <p className="panel-note">
            {mode === "flex" ? "One-dimensional: a single row." : "Two-dimensional: rows and columns together."}
          </p>
          <Readout>{mode === "flex" ? "display: flex;" : "display: grid;\ngrid-template-columns: 1fr 1fr;"}</Readout>
        </>
      }
    >
      <div
        className="layout-box"
        style={
          mode === "flex"
            ? { display: "flex", gap: 8, padding: 8 }
            : { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: 8 }
        }
      >
        {items.map((item) => (
          <div key={item} className="chip">
            {item}
          </div>
        ))}
      </div>
    </DemoFrame>
  );
}

const justifyOptions = ["flex-start", "center", "flex-end", "space-between", "space-around", "space-evenly"] as const;
const alignOptions = ["stretch", "flex-start", "center", "flex-end"] as const;

export function AxesDemo() {
  const [direction, setDirection] = useState<"row" | "column">("row");
  const [justify, setJustify] = useState<(typeof justifyOptions)[number]>("center");
  const [align, setAlign] = useState<(typeof alignOptions)[number]>("center");
  const main = direction === "row" ? "horizontal" : "vertical";
  const cross = direction === "row" ? "vertical" : "horizontal";
  return (
    <DemoFrame
      title="Main axis, cross axis, justify-content, and align-items"
      caption="Changing flex-direction swaps which way is main and which way is cross. justify-content follows the main axis. align-items follows the cross axis."
      controls={
        <>
          <Segmented
            label="flex-direction"
            value={direction}
            onChange={setDirection}
            options={[
              { value: "row", label: "row" },
              { value: "column", label: "column" },
            ]}
          />
          <Segmented label="justify-content" value={justify} onChange={setJustify} options={justifyOptions.map((value) => ({ value, label: value }))} />
          <Segmented label="align-items" value={align} onChange={setAlign} options={alignOptions.map((value) => ({ value, label: value }))} />
        </>
      }
      footer={<CodeBlock code={`display: flex;\nflex-direction: ${direction};\njustify-content: ${justify};\nalign-items: ${align};`} label="CSS" />}
    >
      <div className="axes">
        <span aria-hidden="true" className={direction === "row" ? "axis axis-top is-main" : "axis axis-top"}>
          {direction === "row" ? "main axis" : "cross axis"} →
        </span>
        <span aria-hidden="true" className={direction === "column" ? "axis axis-side is-main" : "axis axis-side"}>
          {direction === "column" ? "main axis" : "cross axis"} →
        </span>
        <div
          className="layout-box"
          style={{ display: "flex", flexDirection: direction, justifyContent: justify, alignItems: align, gap: 8, padding: 8, height: 220 }}
        >
          {items.slice(0, 3).map((item) => (
            <div key={item} className="chip">
              {item}
            </div>
          ))}
        </div>
      </div>
      <p className="axis-label">Main axis is {main}. justify-content moves along it.</p>
      <p className="axis-label">Cross axis is {cross}. align-items moves along it.</p>
    </DemoFrame>
  );
}

export function GrowShrinkDemo() {
  const [width, setWidth] = useState(460);
  const [grow, setGrow] = useState([1, 1, 2]);
  const [shrink, setShrink] = useState([1, 1, 1]);

  function update(list: number[], index: number, value: number) {
    return list.map((item, itemIndex) => (itemIndex === index ? value : item));
  }

  return (
    <DemoFrame
      wide
      title="flex-grow, flex-shrink, and flex: 1"
      caption="Widen the container to watch grow share spare space. Narrow it to watch shrink give space back. The lower row is the shorthand."
      controls={
        <>
          <Slider label="Container width" value={width} min={180} max={680} unit="px" onChange={setWidth} />
          {["A", "B", "C"].map((label, index) => (
            <Slider key={label} label={`${label} grow`} value={grow[index]} min={0} max={5} onChange={(value) => setGrow((current) => update(current, index, value))} />
          ))}
          {["A", "B", "C"].map((label, index) => (
            <Slider key={`${label}-shrink`} label={`${label} shrink`} value={shrink[index]} min={0} max={5} onChange={(value) => setShrink((current) => update(current, index, value))} />
          ))}
        </>
      }
      footer={<Readout>flex: 1 means flex-grow: 1; flex-shrink: 1; flex-basis: 0%. The items share the space equally.</Readout>}
    >
      <div className="stack">
        <p className="versus-title">grow / shrink · each item starts from flex-basis 80px</p>
        <div className="layout-box" style={{ display: "flex", width, maxWidth: "100%", gap: 8, padding: 8 }}>
          {["A", "B", "C"].map((label, index) => (
            <div key={label} className="chip" style={{ flexGrow: grow[index], flexShrink: shrink[index], flexBasis: 80 }}>
              {label} · {grow[index]} / {shrink[index]}
            </div>
          ))}
        </div>
      </div>
      <div className="stack">
        <p className="versus-title">flex: 1</p>
        <div className="layout-box" style={{ display: "flex", gap: 8, padding: 8 }}>
          {["A", "B", "C"].map((label) => (
            <div key={label} className="chip" style={{ flex: "1 1 0%" }}>
              {label}
            </div>
          ))}
        </div>
      </div>
    </DemoFrame>
  );
}

export function AutoFitDemo() {
  const [count, setCount] = useState(2);
  const [width, setWidth] = useState(520);
  const cells = Array.from({ length: count }, (_, index) => index + 1);
  return (
    <DemoFrame
      wide
      title="auto-fill and auto-fit"
      caption="Both grids use the same items and the same width. Empty tracks stay with auto-fill and collapse with auto-fit."
      controls={
        <>
          <Slider label="Grid width" value={width} min={280} max={720} unit="px" onChange={setWidth} />
          <Field label={`Items · ${count}`}>
            <div className="segmented">
              <button type="button" disabled={count <= 1} onClick={() => setCount((value) => Math.max(1, value - 1))}>
                − Remove item
              </button>
              <button type="button" disabled={count >= 8} onClick={() => setCount((value) => Math.min(8, value + 1))}>
                + Add item
              </button>
            </div>
          </Field>
        </>
      }
    >
      {(["auto-fill", "auto-fit"] as const).map((mode) => (
        <div key={mode} className="stack">
          <p className="versus-title">
            <code>repeat({mode}, minmax(120px, 1fr))</code>
          </p>
          <div
            className="layout-box layout-box-short"
            style={{
              display: "grid",
              width,
              maxWidth: "100%",
              gap: 8,
              padding: 8,
              gridTemplateColumns: `repeat(${mode}, minmax(120px, 1fr))`,
            }}
          >
            {cells.map((cell) => (
              <div key={cell} className="chip">
                {cell}
              </div>
            ))}
          </div>
        </div>
      ))}
    </DemoFrame>
  );
}

type Areas = "classic" | "flipped" | "stacked";

const areaCss: Record<Areas, string> = {
  classic: `"header header"\n    "sidebar main"\n    "footer footer"`,
  flipped: `"header header"\n    "main sidebar"\n    "footer footer"`,
  stacked: `"header"\n    "main"\n    "sidebar"\n    "footer"`,
};

export function TemplateAreasDemo() {
  const [layout, setLayout] = useState<Areas>("classic");
  const columns = layout === "stacked" ? "1fr" : layout === "flipped" ? "1fr 160px" : "160px 1fr";
  const css = `.page {\n  display: grid;\n  grid-template-columns: ${columns};\n  grid-template-areas:\n    ${areaCss[layout]};\n}\n.header { grid-area: header; }\n.sidebar { grid-area: sidebar; }\n.main { grid-area: main; }\n.footer { grid-area: footer; }`;
  return (
    <DemoFrame
      title="grid-template-areas"
      caption="Choose a layout, or swap the sidebar and the main column."
      controls={
        <>
          <Segmented
            label="Layout"
            value={layout}
            onChange={setLayout}
            options={[
              { value: "classic", label: "Sidebar left" },
              { value: "flipped", label: "Sidebar right" },
              { value: "stacked", label: "Stacked" },
            ]}
          />
          <button
            type="button"
            className="button button-small"
            onClick={() => setLayout((value) => (value === "classic" ? "flipped" : "classic"))}
          >
            ⇄ Swap sidebar and main
          </button>
          <p className="panel-note">Only the area names move. The HTML order never changes.</p>
        </>
      }
      footer={<CodeBlock code={css} label="CSS" />}
    >
      <div className="layout-box" style={{ display: "grid", gridTemplateColumns: columns, gridTemplateAreas: areaCss[layout].replaceAll("\n    ", " "), gap: 8, padding: 8 }}>
        <div className="area area-header" style={{ gridArea: "header" }}>Header</div>
        <div className="area area-sidebar" style={{ gridArea: "sidebar" }}>Sidebar</div>
        <div className="area area-main" style={{ gridArea: "main" }}>Main content</div>
        <div className="area area-footer" style={{ gridArea: "footer" }}>Footer</div>
      </div>
    </DemoFrame>
  );
}

const columnPresets = ["1fr 1fr 1fr", "2fr 1fr", "120px 1fr 120px"] as const;

export function GridPropsDemo() {
  const [columns, setColumns] = useState<(typeof columnPresets)[number]>("1fr 1fr 1fr");
  const [gap, setGap] = useState(16);
  const css = `grid-template-columns: ${columns};\ngrid-template-rows: auto;\ngrid-gap: ${gap}px;\ngrid-area: main;`;
  return (
    <DemoFrame
      title="Grid properties"
      caption="Columns, rows, gap, and area are the four names from the starred question."
      controls={
        <>
          <Segmented label="grid-template-columns" value={columns} onChange={setColumns} options={columnPresets.map((value) => ({ value, label: value }))} />
          <Slider label="grid-gap" value={gap} min={0} max={32} unit="px" onChange={setGap} />
        </>
      }
      footer={<CodeBlock code={css} label="CSS" />}
    >
      <div className="layout-box" style={{ display: "grid", gridTemplateColumns: columns, gridTemplateRows: "auto", gap, padding: 8 }}>
        <div className="chip">side</div>
        <div className="chip" style={{ gridArea: columns.startsWith("1fr 1fr 1fr") ? "auto" : "main" }}>
          main
        </div>
        <div className="chip">end</div>
      </div>
    </DemoFrame>
  );
}
