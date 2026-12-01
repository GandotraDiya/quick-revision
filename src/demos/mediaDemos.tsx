import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { DemoFrame, Field, Readout, Segmented, Slider } from "../components/DemoControls";

/** A real document at `width` CSS pixels, scaled down to fit the space it is given. */
function ScaledFrame({ title, srcDoc, width, height }: { title: string; srcDoc: string; width: number; height: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState(0);
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    setAvailable(node.clientWidth);
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const scale = available > 0 ? Math.min(1, available / width) : 1;

  return (
    <div ref={ref} className="scaled">
      <div className="frame scaled-inner" style={{ width: width * scale, height: height * scale }}>
        <iframe
          title={title}
          sandbox=""
          srcDoc={srcDoc}
          style={{ width, height, transform: `scale(${scale})`, transformOrigin: "top left" }}
        />
      </div>
      <p className="stage-label">
        {width}px wide{scale < 1 ? ` · shown at ${Math.round(scale * 100)}%` : ""}
      </p>
    </div>
  );
}

const previewDocument = `<!doctype html><html><head><style>
  body { margin: 0; font-family: sans-serif; color: #1c2430; }
  header { background: #0f6e6a; color: white; padding: 12px 14px; font-weight: 600; }
  nav { display: flex; flex-direction: column; gap: 6px; padding: 10px; background: #e5f4f2; }
  nav a { color: #0b5552; text-decoration: none; }
  main { padding: 12px; }
  .cards { display: grid; gap: 8px; }
  .card { background: #f4f7f8; border: 1px solid #e3e8ee; border-radius: 8px; padding: 10px; }
  @media (min-width: 768px) {
    nav { flex-direction: row; }
    .cards { grid-template-columns: 1fr 1fr; }
  }
  @media (min-width: 1100px) {
    body { display: grid; grid-template-columns: 160px 1fr; }
    header { grid-column: 1 / -1; }
    nav { flex-direction: column; }
    .cards { grid-template-columns: 1fr 1fr 1fr; }
  }
</style></head><body>
  <header>Revision notes</header>
  <nav><a href="#">Box</a><a href="#">Media</a><a href="#">Motion</a></nav>
  <main><div class="cards"><div class="card">One</div><div class="card">Two</div><div class="card">Three</div></div></main>
</body></html>`;

function band(width: number) {
  if (width < 768) return "Mobile · under 768px";
  if (width < 1100) return "Tablet · 768px to 1099px";
  return "Desktop · 1100px and above";
}

export function ViewportDemo() {
  const [width, setWidth] = useState(390);
  return (
    <DemoFrame
      wide
      title="Responsive viewport"
      caption="The page is a real document. Its @media rules follow this frame's width."
      controls={
        <>
          <Field label="Device">
            <div className="segmented">
              {(
                [
                  [390, "Mobile"],
                  [768, "Tablet"],
                  [1200, "Desktop"],
                ] as const
              ).map(([value, label]) => (
                <button key={label} type="button" aria-pressed={width === value} onClick={() => setWidth(value)}>
                  {label}
                </button>
              ))}
            </div>
          </Field>
          <Slider label="Viewport width" value={width} min={320} max={1280} unit="px" onChange={setWidth} />
          <Readout>{band(width)}</Readout>
        </>
      }
    >
      <ScaledFrame title="Responsive page preview" srcDoc={previewDocument} width={width} height={300} />
    </DemoFrame>
  );
}

export function MediaTypesDemo() {
  const [context, setContext] = useState<"screen" | "print">("screen");
  const rows = [
    ["all", true],
    ["screen", context === "screen"],
    ["print", context === "print"],
  ] as const;
  return (
    <DemoFrame
      title="Media types"
      caption="all, screen, and print are the three types to name."
      controls={
        <>
          <Segmented
            label="Viewing context"
            value={context}
            onChange={setContext}
            options={[
              { value: "screen", label: "On a screen" },
              { value: "print", label: "Printing" },
            ]}
          />
          <p className="panel-note">Switch the context and watch which rules light up. all matches in both.</p>
        </>
      }
    >
      {rows.map(([type, matches]) => (
        <p key={type} className={matches ? "logic-light is-on" : "logic-light is-off"}>
          @media {type} {matches ? "matches" : "does not match"}
        </p>
      ))}
    </DemoFrame>
  );
}

export function BreakpointDemo() {
  const [width, setWidth] = useState(768);
  const minMatches = width >= 768;
  const maxMatches = width <= 768;
  return (
    <DemoFrame
      title="min-width and max-width"
      caption="Move through 768px. At that exact width, both conditions match."
      controls={
        <>
          <Slider label="Viewport width" value={width} min={320} max={1280} unit="px" onChange={setWidth} />
          <p className="panel-note">
            {width === 768
              ? "Exactly 768px: both queries match."
              : width > 768
                ? "Wider than 768px: only min-width matches."
                : "Narrower than 768px: only max-width matches."}
          </p>
        </>
      }
    >
      <div className="split">
        <div className="stack">
          <p className={minMatches ? "logic-light is-on" : "logic-light is-off"}>
            min-width: 768px {minMatches ? "matches" : "does not match"}
          </p>
          <Readout>@media (min-width: 768px)</Readout>
        </div>
        <div className="stack">
          <p className={maxMatches ? "logic-light is-on" : "logic-light is-off"}>
            max-width: 768px {maxMatches ? "matches" : "does not match"}
          </p>
          <Readout>@media (max-width: 768px)</Readout>
        </div>
      </div>
    </DemoFrame>
  );
}

function cascadeDocument(kind: "mobile" | "desktop") {
  const css =
    kind === "mobile"
      ? `.layout { display: grid; grid-template-columns: 1fr; gap: 8px; }
         @media (min-width: 800px) { .layout { grid-template-columns: 2fr 1fr; } }`
      : `.layout { display: grid; grid-template-columns: 2fr 1fr; gap: 8px; }
         @media (max-width: 799px) { .layout { grid-template-columns: 1fr; } }`;
  return `<!doctype html><html><head><style>
    body { margin: 8px; font-family: sans-serif; }
    ${css}
    .layout div { background: #e5f4f2; border-radius: 8px; padding: 10px; }
  </style></head><body><div class="layout"><div>Article</div><div>Sidebar</div></div></body></html>`;
}

export function MobileFirstDemo() {
  const [width, setWidth] = useState(420);
  return (
    <DemoFrame
      wide
      title="Mobile-first and desktop-first"
      caption="Both previews use the same width. The base styles and the query direction are different."
      controls={
        <>
          <Slider label="Viewport width" value={width} min={320} max={1100} unit="px" onChange={setWidth} />
          <p className="panel-note">
            {width >= 800
              ? "800px and above: both show two columns, reached from opposite directions."
              : "Under 800px: both show one column, reached from opposite directions."}
          </p>
        </>
      }
    >
      <div className="split">
        <div className="stack">
          <strong>Mobile-first</strong>
          <ScaledFrame title="Mobile-first layout" srcDoc={cascadeDocument("mobile")} width={width} height={140} />
          <Readout>Base: 1 column. @media (min-width: 800px) adds two columns.</Readout>
        </div>
        <div className="stack">
          <strong>Desktop-first</strong>
          <ScaledFrame title="Desktop-first layout" srcDoc={cascadeDocument("desktop")} width={width} height={140} />
          <Readout>Base: two columns. @media (max-width: 799px) stacks them.</Readout>
        </div>
      </div>
    </DemoFrame>
  );
}

export function QueryLogicDemo() {
  const [narrow, setNarrow] = useState(true);
  const [print, setPrint] = useState(false);
  const andMatch = !print && narrow;
  const orMatch = narrow || print;
  return (
    <DemoFrame
      title="AND and OR"
      caption="Toggle the conditions. and needs both. A comma matches either query."
      controls={
        <Field label="Conditions">
          <div className="toggle-list">
            <button type="button" className="toggle" aria-pressed={narrow} onClick={() => setNarrow((value) => !value)}>
              Viewport under 600px
            </button>
            <button type="button" className="toggle" aria-pressed={print} onClick={() => setPrint((value) => !value)}>
              Medium is print
            </button>
          </div>
        </Field>
      }
    >
      <div className="split">
        <div className="stack">
          <p className={andMatch ? "logic-light is-on" : "logic-light is-off"}>{andMatch ? "AND applies" : "AND does not apply"}</p>
          <Readout>@media screen and (max-width: 600px)</Readout>
        </div>
        <div className="stack">
          <p className={orMatch ? "logic-light is-on" : "logic-light is-off"}>{orMatch ? "OR applies" : "OR does not apply"}</p>
          <Readout>@media (max-width: 600px), print</Readout>
        </div>
      </div>
    </DemoFrame>
  );
}

const featureExamples = [
  ["orientation", "@media (orientation: landscape) { }"],
  ["prefers-color-scheme", "@media (prefers-color-scheme: dark) { }"],
  ["hover", "@media (hover: hover) { }"],
  ["resolution", "@media (min-resolution: 192dpi) { }"],
];

export function MediaFeaturesDemo() {
  const [mode, setMode] = useState<"light" | "dark" | "system">("dark");
  const [systemDark, setSystemDark] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemDark(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const dark = mode === "dark" || (mode === "system" && systemDark);

  return (
    <DemoFrame
      title="Media features and prefers-color-scheme"
      caption="The card follows the chosen scheme. This device's own preference is shown beside the control."
      controls={
        <>
          <Segmented
            label="Colour scheme preview"
            value={mode}
            onChange={setMode}
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
              { value: "system", label: "This device" },
            ]}
          />
          <p className="panel-note">This device prefers {systemDark ? "dark" : "light"}.</p>
        </>
      }
      footer={
        <dl className="feature-list">
          {featureExamples.map(([name, css]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>
                <code>{css}</code>
              </dd>
            </div>
          ))}
        </dl>
      }
    >
      <div className={dark ? "scheme-card is-dark" : "scheme-card"}>
        <strong>{dark ? "Dark theme" : "Light theme"}</strong>
        <p>@media (prefers-color-scheme: dark) swaps the surface colours when that feature matches.</p>
      </div>
    </DemoFrame>
  );
}

const tinyPage = `<!doctype html><html><head><style>
  body { margin: 0; font-family: sans-serif; }
  header { background: #0f6e6a; color: white; padding: 16px 24px; }
  .row { display: grid; grid-template-columns: 1.4fr 0.6fr; gap: 16px; padding: 16px 24px; }
  article, aside { border: 1px solid #d5dee6; padding: 12px; }
</style></head><body><header>Notes</header><div class="row"><article>Article column written for a wide page.</article><aside>Sidebar</aside></div></body></html>`;

const fittedPage = `<!doctype html><html><head><style>
  body { margin: 0; font-family: sans-serif; font-size: 14px; }
  header { background: #0f6e6a; color: white; padding: 10px; }
  article, aside { border: 1px solid #d5dee6; margin: 8px; padding: 8px; }
</style></head><body><header>Notes</header><article>Article at device width.</article><aside>Sidebar stacks underneath.</aside></body></html>`;

export function ViewportMetaDemo() {
  return (
    <DemoFrame
      title="With and without the viewport meta tag"
      caption="Without the tag, a phone lays the page out near 980px and shrinks it. With width=device-width, the layout uses the phone width."
      footer={<Readout>{'<meta name="viewport" content="width=device-width, initial-scale=1">'}</Readout>}
    >
      <div className="phone-row">
        <figure>
          <div className="phone">
            <iframe title="Page without a viewport meta tag" sandbox="" srcDoc={tinyPage} style={{ width: 980, height: 980, transform: "scale(0.163)" }} />
          </div>
          <figcaption>Without the tag</figcaption>
        </figure>
        <figure>
          <div className="phone">
            <iframe title="Page with a viewport meta tag" sandbox="" srcDoc={fittedPage} style={{ width: 160, height: 260 }} />
          </div>
          <figcaption>With the tag</figcaption>
        </figure>
      </div>
    </DemoFrame>
  );
}
