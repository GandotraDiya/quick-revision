import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CodeBlock } from "../components/CodeBlock";
import { DemoFrame, Readout, Segmented, Slider } from "../components/DemoControls";

/** A real document at a chosen CSS width, scaled down so the stage can show it. Media queries follow that width. */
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
        <iframe title={title} sandbox="" srcDoc={srcDoc} style={{ width, height, transform: `scale(${scale})`, transformOrigin: "top left" }} />
      </div>
      <p className="stage-label">
        {width}px wide{scale < 1 ? ` · shown at ${Math.round(scale * 100)}%` : ""}
      </p>
    </div>
  );
}

function LivePage({ title, html, height = 260 }: { title: string; html: string; height?: number }) {
  return <iframe className="frame" title={title} sandbox="" srcDoc={html} style={{ width: "100%", height }} />;
}

function Source({ label, code, mark }: { label: string; code: string; mark?: string }) {
  const parts = mark ? code.split(mark) : [code];
  return (
    <figure className="code">
      <figcaption>{label}</figcaption>
      <pre>
        <code>
          {parts.map((part, index) => (
            <span key={index}>
              {part}
              {mark && index < parts.length - 1 ? <mark style={{ background: "#fff3bf", color: "#1c2430" }}>{mark}</mark> : null}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}

function makeWavUrl() {
  const rate = 8000;
  const count = rate * 2;
  const data = new Uint8Array(44 + count * 2);
  const view = new DataView(data.buffer);
  const text = (offset: number, value: string) => {
    for (let index = 0; index < value.length; index += 1) view.setUint8(offset + index, value.charCodeAt(index));
  };
  text(0, "RIFF");
  view.setUint32(4, 36 + count * 2, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, count * 2, true);
  for (let index = 0; index < count; index += 1) {
    const envelope = Math.min(1, index / 300, (count - index) / 300);
    const sample = Math.sin((2 * Math.PI * 440 * index) / rate) * 0.35 * envelope;
    view.setInt16(44 + index * 2, sample * 32767, true);
  }
  return URL.createObjectURL(new Blob([data], { type: "audio/wav" }));
}

function makePosterUrl() {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 180;
  const context = canvas.getContext("2d");
  if (!context) return "";
  const paint = context.createLinearGradient(0, 0, 320, 180);
  paint.addColorStop(0, "#f6d7a8");
  paint.addColorStop(1, "#e07a3d");
  context.fillStyle = paint;
  context.fillRect(0, 0, 320, 180);
  context.fillStyle = "#3a2410";
  context.font = "600 28px sans-serif";
  context.fillText("poster", 24, 100);
  return canvas.toDataURL("image/png");
}

function makeVideoUrl() {
  return new Promise<string>((resolve) => {
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 180;
    const context = canvas.getContext("2d");
    if (!context || typeof MediaRecorder === "undefined") {
      resolve("");
      return;
    }
    const stream = canvas.captureStream(12);
    let recorder: MediaRecorder;
    try {
      const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp8") ? "video/webm;codecs=vp8" : "video/webm";
      recorder = new MediaRecorder(stream, { mimeType });
    } catch {
      resolve("");
      return;
    }
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data);
    };
    recorder.onstop = () => resolve(URL.createObjectURL(new Blob(chunks, { type: "video/webm" })));
    recorder.start();
    let frame = 0;
    const timer = window.setInterval(() => {
      frame += 1;
      context.fillStyle = `hsl(${200 + frame * 4}, 48%, 36%)`;
      context.fillRect(0, 0, 320, 180);
      context.fillStyle = "#fff";
      context.fillRect(20 + (frame % 28) * 8, 78, 70, 28);
      context.font = "600 22px sans-serif";
      context.fillText("video", 24, 48);
      if (frame >= 28) {
        window.clearInterval(timer);
        recorder.stop();
      }
    }, 70);
  });
}

type Clip = { audio: string; video: string; poster: string };
let clipPromise: Promise<Clip> | null = null;

function loadClip() {
  if (!clipPromise) {
    clipPromise = makeVideoUrl().then((video) => ({ audio: makeWavUrl(), video, poster: makePosterUrl() }));
  }
  return clipPromise;
}

function useClip() {
  const [clip, setClip] = useState<Clip | null>(null);
  useEffect(() => {
    let alive = true;
    loadClip().then((next) => {
      if (alive) setClip(next);
    });
    return () => {
      alive = false;
    };
  }, []);
  return clip;
}

const features = ["semantic", "media", "graphics", "forms", "storage", "geo"] as const;

function Toggle({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" className="toggle" aria-pressed={on} onClick={onClick}>
      {label}
    </button>
  );
}

export function Html5FeaturesDemo() {
  const [feature, setFeature] = useState<(typeof features)[number]>("semantic");
  const [parts, setParts] = useState({ header: true, nav: true, article: true, footer: true });
  const [shapes, setShapes] = useState({ circle: true, rect: true });
  const [inputs, setInputs] = useState({ email: true, date: true, number: true, range: true });
  const [note, setNote] = useState("Revision");
  const [saved, setSaved] = useState({ local: "", session: "" });
  const [place, setPlace] = useState("");
  const [coords, setCoords] = useState("Location is read only after you allow it.");
  const clip = useClip();

  function save(store: "local" | "session") {
    const box = store === "local" ? localStorage : sessionStorage;
    box.setItem("wa-demo-note", note);
    setPlace(store);
    setSaved({ local: localStorage.getItem("wa-demo-note") ?? "", session: sessionStorage.getItem("wa-demo-note") ?? "" });
  }

  const semanticCode = [
    parts.header ? "<header>\n  <h1>My Website</h1>\n</header>" : "",
    parts.nav ? "<nav>\n  <a href=\"home.html\">Home</a>\n</nav>" : "",
    parts.article ? "<article>\n  <h2>HTML5 Features</h2>\n</article>" : "",
    parts.footer ? "<footer>\n  <p>Copyright 2026</p>\n</footer>" : "",
  ].filter(Boolean).join("\n");

  const shapeCode = `<svg width="220" height="90">\n${shapes.circle ? '  <circle cx="46" cy="45" r="22">\n' : ""}${shapes.rect ? '  <rect x="86" y="22" width="110" height="46">\n' : ""}</svg>`;
  const formCode = ["email", "date", "number", "range"].filter((type) => inputs[type as keyof typeof inputs]).map((type) => `<input type="${type}">`).join("\n");
  const storageCode = place ? `${place}Storage.setItem("note", "${note}");` : 'localStorage.setItem("note", "Revision");\nsessionStorage.setItem("note", "Revision");';
  const code = {
    semantic: semanticCode || "<!-- no elements selected -->",
    media: '<video controls>\n  <source src="movie.mp4" type="video/mp4">\n</video>\n<audio controls>\n  <source src="song.mp3" type="audio/mpeg">\n</audio>',
    graphics: shapeCode,
    forms: formCode || "<!-- no inputs selected -->",
    storage: storageCode,
    geo: 'navigator.geolocation\n  .getCurrentPosition(show);',
  }[feature];

  return (
    <DemoFrame
      wide
      title="Change the markup and watch the page"
      caption="Pick a feature, then turn pieces on and off. The code under the page is the markup you are changing, and the page is what that markup produces."
      controls={
        <>
          <Segmented
            label="Feature"
            value={feature}
            onChange={setFeature}
            options={[
              { value: "semantic", label: "Semantic" },
              { value: "media", label: "Multimedia" },
              { value: "graphics", label: "Graphics" },
              { value: "forms", label: "Forms" },
              { value: "storage", label: "Storage" },
              { value: "geo", label: "Geolocation" },
            ]}
          />
          {feature === "semantic" ? (
            <div className="toggle-list">
              {(Object.keys(parts) as (keyof typeof parts)[]).map((part) => (
                <Toggle key={part} label={part} on={parts[part]} onClick={() => setParts((current) => ({ ...current, [part]: !current[part] }))} />
              ))}
            </div>
          ) : null}
          {feature === "graphics" ? (
            <div className="toggle-list">
              <Toggle label="circle" on={shapes.circle} onClick={() => setShapes((current) => ({ ...current, circle: !current.circle }))} />
              <Toggle label="rectangle" on={shapes.rect} onClick={() => setShapes((current) => ({ ...current, rect: !current.rect }))} />
            </div>
          ) : null}
          {feature === "forms" ? (
            <div className="toggle-list">
              {(Object.keys(inputs) as (keyof typeof inputs)[]).map((type) => (
                <Toggle key={type} label={type} on={inputs[type]} onClick={() => setInputs((current) => ({ ...current, [type]: !current[type] }))} />
              ))}
            </div>
          ) : null}
          {feature === "geo" ? (
            <button
              type="button"
              className="button button-small"
              onClick={() => {
                if (!navigator.geolocation) {
                  setCoords("Geolocation is not available in this browser.");
                  return;
                }
                navigator.geolocation.getCurrentPosition(
                  (position) => setCoords(`${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`),
                  () => setCoords("Permission was denied, so no location is read."),
                );
              }}
            >
              Read location
            </button>
          ) : null}
          {feature === "storage" ? (
            <>
              <label className="slider">
                <span>Note to store</span>
                <input value={note} onChange={(event) => setNote(event.target.value)} />
              </label>
              <div className="toggle-list">
                <button type="button" className="button button-small" onClick={() => save("local")}>Save in local storage</button>
                <button type="button" className="button button-small" onClick={() => save("session")}>Save in session storage</button>
              </div>
            </>
          ) : null}
        </>
      }
      footer={<CodeBlock code={code} label={feature === "storage" || feature === "geo" ? "JavaScript" : "HTML"} />}
    >
      <div className="layout-box" style={{ overflow: "hidden", minHeight: 160 }}>
        {feature === "semantic" ? (
          <>
            {parts.header ? <div className="area area-header" style={{ borderRadius: 0 }}>My Website</div> : null}
            {parts.nav ? <nav style={{ display: "flex", gap: 8, padding: 8, background: "#e5f4f2" }}><a href="#home">Home</a></nav> : null}
            {parts.article ? <article style={{ margin: 10, padding: 10, border: "1px solid #d5dde3", borderRadius: 8 }}><h3 style={{ margin: 0 }}>HTML5 Features</h3></article> : null}
            {parts.footer ? <footer className="area area-footer" style={{ borderRadius: 0 }}>Copyright 2026</footer> : null}
          </>
        ) : null}
        {feature === "media" ? (
          <div style={{ padding: 10, display: "grid", gap: 8 }}>
            {clip?.video ? <video src={clip.video} controls style={{ width: "100%", maxHeight: 140, background: "#111" }} /> : <p>Preparing the video…</p>}
            {clip?.audio ? <audio src={clip.audio} controls /> : null}
          </div>
        ) : null}
        {feature === "graphics" ? (
          <svg width="220" height="90" viewBox="0 0 220 90" style={{ margin: 12 }}>
            <rect width="220" height="90" rx="8" fill="#e5f4f2" />
            {shapes.circle ? <circle cx="46" cy="45" r="22" fill="#0f6e6a" /> : null}
            {shapes.rect ? <rect x="86" y="22" width="110" height="46" rx="6" fill="#1e4d8c" /> : null}
          </svg>
        ) : null}
        {feature === "forms" ? (
          <form style={{ display: "grid", gap: 8, padding: 12, maxWidth: 260 }} onSubmit={(event) => event.preventDefault()}>
            {inputs.email ? <input type="email" defaultValue="ada@school.edu" aria-label="Email" /> : null}
            {inputs.date ? <input type="date" defaultValue="2026-12-07" aria-label="Date" /> : null}
            {inputs.number ? <input type="number" defaultValue="3" aria-label="Number" /> : null}
            {inputs.range ? <input type="range" defaultValue="60" aria-label="Range" /> : null}
          </form>
        ) : null}
        {feature === "storage" ? (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: 12 }}>
            <div style={{ border: "1px solid #d5dde3", borderRadius: 8, padding: 8 }}><b>local storage</b><p style={{ margin: "6px 0 0" }}>{saved.local || "empty"}</p></div>
            <div style={{ border: "1px solid #d5dde3", borderRadius: 8, padding: 8 }}><b>session storage</b><p style={{ margin: "6px 0 0" }}>{saved.session || "empty"}</p></div>
          </div>
        ) : null}
        {feature === "geo" ? (
          <div style={{ padding: 12 }}>
            <div style={{ height: 90, borderRadius: 8, background: "linear-gradient(#d9ead3,#b7d7a8)", display: "grid", placeItems: "center", padding: 12, textAlign: "center" }}>{coords}</div>
          </div>
        ) : null}
      </div>
    </DemoFrame>
  );
}

export function VideoAudioDemo() {
  const [kind, setKind] = useState<"video" | "audio">("video");
  const [controls, setControls] = useState(true);
  const [poster, setPoster] = useState(true);
  const [muted, setMuted] = useState(false);
  const [loop, setLoop] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const clip = useClip();
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const node = kind === "video" ? videoRef.current : audioRef.current;
    if (!node || !clip) return;
    node.muted = muted;
    if (autoplay) {
      node.play().then(() => setBlocked(false)).catch(() => {
        node.muted = true;
        setMuted(true);
        setBlocked(true);
        void node.play().catch(() => setBlocked(true));
      });
    } else {
      node.pause();
      setBlocked(false);
    }
  }, [autoplay, muted, kind, clip, loop, controls, poster]);

  const attrs = [controls ? "controls" : "", autoplay ? "autoplay" : "", muted ? "muted" : "", loop ? "loop" : "", kind === "video" && poster ? 'poster="preview.jpg"' : ""].filter(Boolean).join(" ");
  const open = attrs ? ` ${attrs}` : "";
  const code = kind === "video"
    ? `<video width="400"${open}>\n  <source src="movie.webm" type="video/webm">\n  Your browser does not support video.\n</video>`
    : `<audio${open}>\n  <source src="song.wav" type="audio/wav">\n  Your browser does not support audio.\n</audio>`;

  return (
    <DemoFrame
      title="A video and an audio file you can play"
      caption="These are real media elements. Press play, then turn controls, poster, muted, loop, and autoplay on or off. The markup under the player matches the attributes."
      controls={
        <>
          <Segmented label="Element" value={kind} onChange={setKind} options={[{ value: "video", label: "video" }, { value: "audio", label: "audio" }]} />
          <div className="toggle-list">
            <Toggle label="controls" on={controls} onClick={() => setControls((value) => !value)} />
            <Toggle label="autoplay" on={autoplay} onClick={() => setAutoplay((value) => !value)} />
            <Toggle label="muted" on={muted} onClick={() => setMuted((value) => !value)} />
            <Toggle label="loop" on={loop} onClick={() => setLoop((value) => !value)} />
            {kind === "video" ? <Toggle label="poster" on={poster} onClick={() => setPoster((value) => !value)} /> : null}
          </div>
          {blocked ? <p className="panel-note">The browser blocked autoplay with sound. Turn muted on, then autoplay can start.</p> : null}
        </>
      }
      footer={<CodeBlock code={code} label="HTML" />}
    >
      <div className="layout-box" style={{ padding: 12 }}>
        {!clip ? <p>Preparing a short clip…</p> : null}
        {clip && kind === "video" ? (
          <video
            ref={videoRef}
            src={clip.video || undefined}
            poster={poster ? clip.poster : undefined}
            controls={controls}
            muted={muted}
            loop={loop}
            style={{ width: "100%", maxHeight: 200, background: "#111" }}
          />
        ) : null}
        {clip && kind === "audio" ? <audio ref={audioRef} src={clip.audio} controls={controls} muted={muted} loop={loop} /> : null}
      </div>
    </DemoFrame>
  );
}

const regions = ["header", "nav", "section", "article", "footer", "div", "span"] as const;

export function SemanticDemo() {
  const [tag, setTag] = useState<(typeof regions)[number]>("header");
  const mark = (name: (typeof regions)[number], extra?: CSSProperties): CSSProperties => ({
    outline: tag === name ? "3px solid #0f6e6a" : undefined,
    outlineOffset: 2,
    ...extra,
  });
  return (
    <DemoFrame
      title="Where each element sits on the page"
      caption="Select a tag. That part of the page is outlined, and the same tag is marked in the code below."
      controls={
        <>
          <Segmented label="Element" value={tag} onChange={setTag} options={regions.map((value) => ({ value, label: value }))} />
          <Readout>
            {{
              header: "Introductory content of the page.",
              nav: "The navigation links.",
              section: "Related content under one theme.",
              article: "Independent content, such as a post.",
              footer: "Copyright or contact information.",
              div: "A block container. It starts on a new line.",
              span: "An inline container. It stays inside the line.",
            }[tag]}
          </Readout>
        </>
      }
      footer={<Source code={semanticSource} mark={`<${tag}`} label="HTML" />}
    >
      <div className="layout-box" style={{ overflow: "hidden" }}>
        <div className="area area-header" style={mark("header", { borderRadius: 0 })}>My Website</div>
        <nav style={mark("nav", { display: "flex", gap: 12, padding: "8px 12px", background: "#e5f4f2" })}>
          <a href="#home">Home</a>
          <a href="#about">About</a>
        </nav>
        <section style={mark("section", { padding: 12 })}>
          <article style={mark("article", { border: "1px solid #d5dde3", borderRadius: 8, padding: 10 })}>
            <h3 style={{ margin: "0 0 6px" }}>HTML5 Features</h3>
            <p style={{ margin: 0 }}>
              HTML5 supports{" "}
              <span style={mark("span", { background: "#fff3bf", padding: "0 3px" })}>multimedia</span> elements.
            </p>
            <div style={mark("div", { marginTop: 8, padding: 8, background: "#f4f7f8" })}>A div groups this block.</div>
          </article>
        </section>
        <footer className="area area-footer" style={mark("footer", { borderRadius: 0 })}>Copyright 2026</footer>
      </div>
    </DemoFrame>
  );
}

const semanticSource = `<header>
  <h1>My Website</h1>
</header>
<nav>
  <a href="home.html">Home</a>
  <a href="about.html">About</a>
</nav>
<section>
  <article>
    <h2>HTML5 Features</h2>
    <p>HTML5 supports <span>multimedia</span> elements.</p>
    <div>A div groups this block.</div>
  </article>
</section>
<footer>
  <p>Copyright 2026</p>
</footer>`;

const fixes = ["width: 145%;", "width: 100%;", "flex-wrap: wrap;"] as const;

export function GenAiWebDemo() {
  const [mode, setMode] = useState<"build" | "debug" | "review">("build");
  const [step, setStep] = useState(1);
  const [rule, setRule] = useState<(typeof fixes)[number]>("width: 145%;");
  const [over, setOver] = useState(false);

  const built = [
    step >= 1 ? "<header>\n  <h1>Header</h1>\n</header>" : "",
    step >= 2 ? "<nav>\n  <a>Home</a>\n  <a>About</a>\n</nav>" : "",
    step >= 3 ? "<article>\n  <p>Article generated from the description</p>\n</article>" : "",
  ].filter(Boolean).join("\n");
  const debugCss = `.row {\n  display: flex;\n  ${rule}\n}`;
  const reviewCode = "<header>\n  <h1>Semantic header kept</h1>\n</header>";
  const code = mode === "build" ? built || "<!-- describe the page to generate markup -->" : mode === "debug" ? debugCss : reviewCode;
  const fits = rule !== "width: 145%;";

  return (
    <DemoFrame
      wide
      title="The code sits next to the page"
      caption="Building adds regions and grows the markup. Debugging starts with a row that is too wide: drag a declaration onto the rule. Review keeps the semantic tags and the checks."
      controls={
        <>
          <Segmented
            label="Use"
            value={mode}
            onChange={setMode}
            options={[
              { value: "build", label: "Building" },
              { value: "debug", label: "Debugging" },
              { value: "review", label: "Review" },
            ]}
          />
          {mode === "build" ? <Slider label="Parts generated" value={step} min={0} max={3} onChange={setStep} /> : null}
        </>
      }
    >
      <div className="split">
        <div className="layout-box" style={{ overflow: "hidden", minHeight: 180 }}>
          {mode === "build" ? (
            <>
              {step >= 1 ? <div className="area area-header" style={{ borderRadius: 0 }}>Header</div> : <p className="stage-label">Empty page</p>}
              {step >= 2 ? (
                <nav style={{ display: "flex", gap: 8, padding: 8, background: "#e5f4f2" }}>
                  <span className="chip">Home</span>
                  <span className="chip">About</span>
                </nav>
              ) : null}
              {step >= 3 ? <div style={{ padding: 10 }} className="area area-main">Article generated from the description</div> : null}
            </>
          ) : null}
          {mode === "debug" ? (
            <div style={{ padding: 10, display: "grid", gap: 10 }}>
              <div style={{ width: "100%", overflow: "hidden", border: "1px solid #d5dde3" }}>
                <div style={{ display: "flex", gap: 8, width: rule.startsWith("width: 100") ? "100%" : rule.startsWith("width: 145") ? "145%" : undefined, flexWrap: rule.includes("wrap") ? "wrap" : undefined }}>
                  <div className="chip" style={{ flex: "1 0 140px" }}>Card</div>
                  <div className="chip" style={{ flex: "1 0 140px", background: fits ? undefined : "#f8ecec" }}>Second card</div>
                </div>
              </div>
              <p className="stage-label">{fits ? "Both cards fit the page." : "The row is wider than the page, so the second card is cut off."}</p>
              <div className="toggle-list">
                {fixes.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className="chip"
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData("text/plain", value);
                      event.dataTransfer.effectAllowed = "copy";
                    }}
                    onDragEnd={() => setOver(false)}
                  >
                    {value}
                  </button>
                ))}
              </div>
              <div
                id="genai-rule"
                onDragOver={(event) => {
                  event.preventDefault();
                  setOver(true);
                }}
                onDragLeave={() => setOver(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  const value = event.dataTransfer.getData("text/plain");
                  if ((fixes as readonly string[]).includes(value)) setRule(value as (typeof fixes)[number]);
                  setOver(false);
                }}
                style={{ border: over ? "2px solid #0f6e6a" : "2px dashed #aab7c2", borderRadius: 8, padding: 8, background: over ? "#e5f4f2" : "#fff" }}
              >
                Drop onto the rule: <b>{rule}</b>
              </div>
            </div>
          ) : null}
          {mode === "review" ? (
            <div>
              <div className="area area-header" style={{ borderRadius: 0 }}>Semantic header kept</div>
              <div style={{ padding: 10, display: "grid", gap: 6 }}>
                {["Matches the requirement", "No console error", "Checked on a narrow screen"].map((item) => (
                  <p key={item} className="logic-light is-on" style={{ margin: 0 }}>{item}</p>
                ))}
              </div>
            </div>
          ) : null}
        </div>
        <CodeBlock code={code} label={mode === "debug" ? "CSS" : "HTML"} />
      </div>
    </DemoFrame>
  );
}

export function MarginPaddingDemo() {
  const [margin, setMargin] = useState(20);
  const [padding, setPadding] = useState(15);
  return (
    <DemoFrame
      title="Space outside and space inside"
      caption="Margin pushes the card away from the heading and the next card. Padding pushes the words away from the card's border."
      controls={
        <>
          <Slider label="margin" value={margin} min={0} max={40} unit="px" onChange={setMargin} />
          <Slider label="padding" value={padding} min={0} max={40} unit="px" onChange={setPadding} />
        </>
      }
      footer={<CodeBlock code={`.box {\n  margin: ${margin}px;\n  padding: ${padding}px;\n  border: 2px solid black;\n}`} label="CSS" />}
    >
      <div className="layout-box" style={{ padding: 8 }}>
        <p style={{ margin: 0 }}>Heading above the card</p>
        <div style={{ margin, padding, border: "2px solid #1c2430", background: "#e5f4f2" }}>Hello World</div>
        <div className="chip">Next card</div>
      </div>
    </DemoFrame>
  );
}

export function SpanPercentDemo() {
  const [width, setWidth] = useState(50);
  return (
    <DemoFrame
      title="Inline span, and a percentage of the container"
      caption="The highlighted word stays on the same line. The blue bar is a percentage of the column around it. The column has a set height, so the bar can also be 50% tall."
      controls={
        <>
          <Slider label="width and height" value={width} min={20} max={100} unit="%" onChange={setWidth} />
          <Readout>width: {width}%; height: {width}%;</Readout>
        </>
      }
    >
      <div className="layout-box" style={{ padding: 12 }}>
        <p style={{ marginTop: 0 }}>
          Welcome to <span style={{ color: "#9b2c2c", fontWeight: 700 }}>HTML</span> learning.
        </p>
        <div style={{ height: 120, background: "#f4f7f8", border: "1px dashed #aab7c2" }}>
          <div style={{ width: `${width}%`, height: `${width}%`, background: "#0f6e6a", color: "#fff", display: "grid", placeItems: "center" }}>
            {width}%
          </div>
        </div>
      </div>
    </DemoFrame>
  );
}

export function InheritDemo() {
  const [color, setColor] = useState(true);
  const [font, setFont] = useState(true);
  const [background, setBackground] = useState(false);
  const [border, setBorder] = useState(false);
  const [override, setOverride] = useState(false);
  const lines = [
    color ? "  color: blue;" : "",
    font ? "  font-family: Arial;" : "",
    background ? "  background-color: yellow;" : "",
    border ? "  border: 2px solid black;" : "",
  ].filter(Boolean);
  const css = `.parent {\n${lines.join("\n") || "  /* no properties selected */"}\n}${override ? "\n.child {\n  color: crimson;\n}" : ""}`;
  return (
    <DemoFrame
      wide
      title="Turn properties on and the child changes only when they inherit"
      caption="color and font-family pass to the paragraph. background-color and border stay on the parent. A color on the child replaces the inherited color."
      controls={
        <div className="toggle-list">
          <Toggle label="color" on={color} onClick={() => setColor((value) => !value)} />
          <Toggle label="font-family" on={font} onClick={() => setFont((value) => !value)} />
          <Toggle label="background-color" on={background} onClick={() => setBackground((value) => !value)} />
          <Toggle label="border" on={border} onClick={() => setBorder((value) => !value)} />
          <Toggle label="child color" on={override} onClick={() => setOverride((value) => !value)} />
        </div>
      }
      footer={<CodeBlock code={css} label="CSS" />}
    >
      <div
        className="layout-box"
        style={{
          padding: 16,
          color: color ? "#1d4e89" : "#1c2430",
          fontFamily: font ? "Arial, sans-serif" : "inherit",
          background: background ? "#fff3bf" : "#fff",
          border: border ? "2px solid #1c2430" : "1px dashed #aab7c2",
        }}
      >
        <p className="stage-label">parent</p>
        <p style={{ margin: 0, color: override ? "#9b2c2c" : undefined }}>Hello World</p>
      </div>
    </DemoFrame>
  );
}

const simpleHtml = `<header id="header">Site name</header>
<h2 class="title">Welcome</h2>
<p class="title">Intro line</p>
<p>Second paragraph</p>
<button>Save</button>`;

export function SimpleSelectorDemo() {
  const [sel, setSel] = useState<"p" | "#header" | ".title" | "*">("p");
  const rule = sel === "p" ? "p { color: blue; }" : sel === "#header" ? "#header { background-color: yellow; }" : sel === ".title" ? ".title { font-size: 24px; }" : "* { outline: 2px solid teal; }";
  const hits = { p: 2, "#header": 1, ".title": 2, "*": 5 }[sel];
  const why = {
    p: "An element selector matches every p. The heading, the header, and the button are not p.",
    "#header": "An id selector matches the one element with id=\"header\".",
    ".title": "A class selector matches every element with class=\"title\": the heading and the intro. The second paragraph has no class.",
    "*": "The universal selector matches every element, including the button.",
  }[sel];
  const hit = (name: "header" | "h2" | "intro" | "second" | "button") => {
    const matched = sel === "*" || (sel === "p" && (name === "intro" || name === "second")) || (sel === "#header" && name === "header") || (sel === ".title" && (name === "h2" || name === "intro"));
    return matched;
  };
  const paint = (name: "header" | "h2" | "intro" | "second" | "button"): CSSProperties => {
    if (!hit(name)) return {};
    if (sel === "p") return { color: "#1d4e89" };
    if (sel === "#header") return { background: "#fff3bf" };
    if (sel === ".title") return { fontSize: 24 };
    return { outline: "2px solid #0f6e6a", outlineOffset: 2 };
  };
  return (
    <DemoFrame
      wide
      title="Which elements the selector matches"
      caption={why}
      controls={
        <>
          <Segmented label="Selector" value={sel} onChange={setSel} options={[{ value: "p", label: "p" }, { value: "#header", label: "#header" }, { value: ".title", label: ".title" }, { value: "*", label: "*" }]} />
          <Readout>{hits} matched</Readout>
        </>
      }
      footer={<CodeBlock code={`${simpleHtml}\n\n${rule}`} label="HTML and CSS" />}
    >
      <div className="layout-box" style={{ padding: 12, display: "grid", gap: 8 }}>
        <header id="header" style={{ padding: "8px 10px", background: hit("header") && sel === "#header" ? "#fff3bf" : "#0f6e6a", color: hit("header") && sel === "#header" ? "#1c2430" : "#fff", outline: sel === "*" ? "2px solid #0f6e6a" : undefined, outlineOffset: 2 }}>
          Site name {hit("header") ? <span className="chip">matched</span> : null}
        </header>
        <h2 className="title" style={{ ...paint("h2"), margin: 0 }}>Welcome {hit("h2") ? <span className="chip">matched</span> : null}</h2>
        <p className="title" style={{ ...paint("intro"), margin: 0 }}>Intro line {hit("intro") ? <span className="chip">matched</span> : null}</p>
        <p style={{ ...paint("second"), margin: 0 }}>Second paragraph {hit("second") ? <span className="chip">matched</span> : null}</p>
        <button type="button" className="button button-small" style={paint("button")}>Save {hit("button") ? "· matched" : ""}</button>
      </div>
    </DemoFrame>
  );
}

function attributeHtml(mode: "any" | "text" | "https" | "active") {
  const rule =
    mode === "any"
      ? "[type] { outline: 2px solid #1d4e89; }"
      : mode === "text"
        ? 'input[type="text"] { border: 2px solid blue; }'
        : mode === "https"
          ? 'a[href^="https"] { color: #0f6e6a; font-weight: 700; }'
          : '[class~="active"] { background: #fff3bf; }';
  return `<!doctype html><html><head><style>
    body { margin: 0; padding: 12px; font-family: sans-serif; display: grid; gap: 8px; }
    input { padding: 6px 8px; }
    a { color: #1c2430; }
    span { display: inline-block; padding: 6px 8px; }
    ${rule}
  </style></head><body>
    <input type="text" value="text input">
    <input type="email" value="email input">
    <a href="https://example.com">https link</a>
    <a href="http://example.com">http link</a>
    <span class="nav active">class active</span>
    <span class="nav">class nav</span>
  </body></html>`;
}

export function AttributeSelectorDemo() {
  const [mode, setMode] = useState<"any" | "text" | "https" | "active">("text");
  const rule = { any: "[type]", text: '[type="text"]', https: '[href^="https"]', active: '[class~="active"]' }[mode];
  return (
    <DemoFrame
      title="Only the matching attribute changes"
      caption="The blue border, the bold link, or the yellow chip is the element the selector matched."
      controls={<Segmented label="Selector" value={mode} onChange={setMode} options={[{ value: "any", label: "[type]" }, { value: "text", label: "text" }, { value: "https", label: "https" }, { value: "active", label: "active" }]} />}
      footer={<CodeBlock code={`${rule} { … }`} label="CSS" />}
    >
      <LivePage title="Attribute selectors on a form" html={attributeHtml(mode)} height={230} />
    </DemoFrame>
  );
}

const pseudoDoc = `<!doctype html><html><head><style>
  body { margin: 0; padding: 16px; font-family: sans-serif; display: grid; gap: 14px; }
  button { background: #e8eef2; border: 0; border-radius: 8px; padding: 12px 16px; font: inherit; }
  button:hover { background: blue; color: white; }
  input { padding: 8px; font: inherit; }
  input:focus { outline: 3px solid #0f6e6a; }
  p { margin: 0; font-size: 18px; }
  p::first-letter { font-size: 30px; color: red; }
</style></head><body>
  <button type="button">Hover this button</button>
  <input placeholder="Click to focus">
  <p>Paragraph with a styled first letter.</p>
</body></html>`;

export function PseudoDemo() {
  return (
    <DemoFrame
      title="A state, and a part of the text"
      caption="Hover the button (:hover turns it blue). Click the field (:focus outlines it). The paragraph's first letter is already styled by ::first-letter."
      footer={<CodeBlock code={"button:hover { background-color: blue; }\ninput:focus { outline: 3px solid teal; }\np::first-letter { font-size: 30px; color: red; }"} label="CSS" />}
    >
      <LivePage title="Pseudo-class and pseudo-element" html={pseudoDoc} height={200} />
    </DemoFrame>
  );
}

function combinatorHtml(op: "space" | "child" | "plus" | "tilde") {
  const rule =
    op === "space"
      ? "div p { color: blue; font-weight: 700; }"
      : op === "child"
        ? "div > p { color: red; font-weight: 700; }"
        : op === "plus"
          ? "h2 + p { color: green; font-weight: 700; }"
          : "h2 ~ p { color: purple; font-weight: 700; }";
  return `<!doctype html><html><head><style>
    body { margin: 0; padding: 12px; font-family: sans-serif; color: #1c2430; }
    div { border: 1px dashed #aab7c2; padding: 8px; }
    span { display: block; margin-left: 16px; }
    h2 { margin: 10px 0 4px; font-size: 16px; }
    p { margin: 4px 0; }
    ${rule}
  </style></head><body>
    <div>
      <p>p that is a direct child of div</p>
      <span><p>p nested deeper inside div</p></span>
    </div>
    <h2>Heading</h2>
    <p>p immediately after the heading</p>
    <p>a later p after the heading</p>
  </body></html>`;
}

export function CombinatorDemo() {
  const [op, setOp] = useState<"space" | "child" | "plus" | "tilde">("space");
  const label = { space: "div p { color: blue; }", child: "div > p { color: red; }", plus: "h2 + p { color: green; }", tilde: "h2 ~ p { color: purple; }" }[op];
  return (
    <DemoFrame
      title="Which elements the combinator reaches"
      caption="The colored lines are the ones the combinator selected. The others stay in the default color."
      controls={
        <Segmented
          label="Combinator"
          value={op}
          onChange={setOp}
          options={[
            { value: "space", label: "space" },
            { value: "child", label: ">" },
            { value: "plus", label: "+" },
            { value: "tilde", label: "~" },
          ]}
        />
      }
      footer={<CodeBlock code={label} label="CSS" />}
    >
      <LivePage title="Combinators on a small page" html={combinatorHtml(op)} height={230} />
    </DemoFrame>
  );
}

function specificityHtml(important: boolean) {
  return `<!doctype html><html><head><style>
    body { margin: 0; padding: 16px; font-family: sans-serif; }
    p { color: green; }
    .text { color: blue; }
    #message { color: red; }
    ${important ? "p { color: purple !important; }" : ""}
  </style></head><body>
    <p id="message" class="text" style="font-size:28px;font-weight:700">Hello World</p>
  </body></html>`;
}

export function SpecificityDemo() {
  const [important, setImportant] = useState(false);
  return (
    <DemoFrame
      title="The winning color on the paragraph"
      caption="Three rules target the same paragraph. The ID wins, so the words are red. Turn on !important and the type selector's purple takes over."
      controls={
        <Segmented
          label="!important on p"
          value={important ? "on" : "off"}
          onChange={(value) => setImportant(value === "on")}
          options={[
            { value: "off", label: "Off" },
            { value: "on", label: "On" },
          ]}
        />
      }
      footer={<CodeBlock code={important ? "p { color: purple !important; }" : "#message { color: red; }  /* 1-0-0 wins */"} label="CSS" />}
    >
      <LivePage title="Specificity on one paragraph" html={specificityHtml(important)} height={120} />
    </DemoFrame>
  );
}

export function MinMaxDemo() {
  const [available, setAvailable] = useState(320);
  const used = Math.min(500, Math.max(200, available));
  return (
    <DemoFrame
      title="The card will not leave its floor or ceiling"
      caption="The dashed column is the space offered to the card. Below 200px the card stays 200px and spills. Above 500px the card stops and leaves empty space."
      controls={
        <>
          <Slider label="Space offered" value={available} min={80} max={640} unit="px" onChange={setAvailable} />
          <Readout>card is {used}px · min-width 200px · max-width 500px</Readout>
        </>
      }
    >
      <div style={{ width: available, maxWidth: "100%", minHeight: 72, border: "1px dashed #aab7c2", background: "#fff" }}>
        <div className="chip" style={{ width: used, maxWidth: "none", boxSizing: "border-box" }}>
          {used}px
        </div>
      </div>
    </DemoFrame>
  );
}

export function OverflowValuesDemo() {
  const [mode, setMode] = useState<"visible" | "hidden" | "scroll" | "auto">("visible");
  return (
    <DemoFrame
      title="Extra text against the next section"
      caption="visible spills onto the next section. hidden cuts the text. scroll always offers bars. auto offers them only because this text does not fit."
      controls={<Segmented label="overflow" value={mode} onChange={setMode} options={[{ value: "visible", label: "visible" }, { value: "hidden", label: "hidden" }, { value: "scroll", label: "scroll" }, { value: "auto", label: "auto" }]} />}
      footer={<CodeBlock code={`.box {\n  width: 200px;\n  height: 72px;\n  overflow: ${mode};\n}`} label="CSS" />}
    >
      <div className="layout-box" style={{ padding: 12 }}>
        <div style={{ width: 200, height: 72, overflow: mode, border: "2px solid #1c2430", background: "#fff", padding: 6 }}>
          This is a long paragraph containing more text than the available space inside the element.
        </div>
        <div className="chip" style={{ marginTop: 8 }}>Next section</div>
      </div>
    </DemoFrame>
  );
}

export function BoxSizingCalcDemo() {
  const [mode, setMode] = useState<"content-box" | "border-box">("content-box");
  const ref = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState(0);
  useLayoutEffect(() => {
    setMeasured(ref.current?.offsetWidth ?? 0);
  }, [mode]);
  const total = mode === "content-box" ? 230 : 200;
  const content = mode === "content-box" ? 200 : 170;
  return (
    <DemoFrame
      title="The same 200px declaration, two totals"
      caption="Width, padding and border stay the same. content-box grows to 230px on the page. border-box stays 200px, so the words have 170px."
      controls={
        <>
          <Segmented label="box-sizing" value={mode} onChange={setMode} options={[{ value: "content-box", label: "content-box" }, { value: "border-box", label: "border-box" }]} />
          <Readout>Measured border edge {measured}px. Content width {content}px.</Readout>
        </>
      }
    >
      <div className="sizing-wrap" style={{ width: "auto" }}>
        <div className="ruler" style={{ width: 200 }}>width: 200px</div>
        <div ref={ref} className="sizing-box" style={{ boxSizing: mode, width: 200, padding: 10, border: "5px solid #0f6e6a" }}>
          {mode}
        </div>
        <div className="ruler ruler-below" style={{ width: total }}>{total}px on the page</div>
      </div>
    </DemoFrame>
  );
}

const directions = ["row", "row-reverse", "column", "column-reverse"] as const;

export function FlexDirectionDemo() {
  const [direction, setDirection] = useState<(typeof directions)[number]>("row");
  const horizontal = direction.startsWith("row");
  return (
    <DemoFrame
      title="The axis the items follow"
      caption="row lines the items across the page. column stacks them. The reverse values flip which item comes first."
      controls={<Segmented label="flex-direction" value={direction} onChange={setDirection} options={directions.map((value) => ({ value, label: value }))} />}
      footer={<CodeBlock code={`display: flex;\nflex-direction: ${direction};`} label="CSS" />}
    >
      <div className="axes">
        <span className={horizontal ? "axis axis-top is-main" : "axis axis-top"}>{horizontal ? "main axis" : "cross axis"} →</span>
        <span className={!horizontal ? "axis axis-side is-main" : "axis axis-side"}>{!horizontal ? "main axis" : "cross axis"} →</span>
        <div className="layout-box" style={{ display: "flex", flexDirection: direction, gap: 8, padding: 8, minHeight: 180 }}>
          {["Item 1", "Item 2", "Item 3"].map((item) => (
            <div key={item} className="chip">{item}</div>
          ))}
        </div>
      </div>
    </DemoFrame>
  );
}

const justify = ["flex-start", "flex-end", "center", "space-between", "space-around", "space-evenly"] as const;
const align = ["stretch", "flex-start", "flex-end", "center"] as const;

export function FlexAlignDemo() {
  const [justifyValue, setJustify] = useState<(typeof justify)[number]>("space-between");
  const [alignValue, setAlign] = useState<(typeof align)[number]>("center");
  const [wrap, setWrap] = useState<"nowrap" | "wrap" | "wrap-reverse">("nowrap");
  const [width, setWidth] = useState(280);
  return (
    <DemoFrame
      wide
      title="Main-axis packing, cross-axis alignment, and wrapping"
      caption="justify-content spreads the items along the row. align-items moves them up or down in the row. Narrow the row and wrap sends the last items to the next line."
      controls={
        <>
          <Segmented label="justify-content" value={justifyValue} onChange={setJustify} options={justify.map((value) => ({ value, label: value }))} />
          <Segmented label="align-items" value={alignValue} onChange={setAlign} options={align.map((value) => ({ value, label: value }))} />
          <Segmented label="flex-wrap" value={wrap} onChange={setWrap} options={[{ value: "nowrap", label: "nowrap" }, { value: "wrap", label: "wrap" }, { value: "wrap-reverse", label: "wrap-reverse" }]} />
          <Slider label="Row width" value={width} min={160} max={520} unit="px" onChange={setWidth} />
        </>
      }
      footer={<CodeBlock code={`justify-content: ${justifyValue};\nalign-items: ${alignValue};\nflex-wrap: ${wrap};`} label="CSS" />}
    >
      <div className="layout-box" style={{ display: "flex", justifyContent: justifyValue, alignItems: alignValue, flexWrap: wrap, gap: 10, padding: 8, width, maxWidth: "100%", minHeight: 160 }}>
        {["Item 1", "Item 2", "Item 3"].map((item) => (
          <div key={item} className="chip">{item}</div>
        ))}
      </div>
    </DemoFrame>
  );
}

export function FlexItemDemo() {
  const [width, setWidth] = useState(420);
  const [grow, setGrow] = useState(2);
  return (
    <DemoFrame
      title="One item moves, grows, and refuses to shrink"
      caption="Item 2 has the lower order, so it is painted first. It also takes more of the free space. Narrow the row: Item 2 keeps its width because flex-shrink is 0, and Item 1 gives space back."
      controls={
        <>
          <Slider label="Row width" value={width} min={180} max={520} unit="px" onChange={setWidth} />
          <Slider label="Item 2 flex-grow" value={grow} min={1} max={3} onChange={setGrow} />
        </>
      }
      footer={<CodeBlock code={`.item1 { order: 2; flex-grow: 1; flex-shrink: 1; }\n.item2 { order: 1; flex-grow: ${grow}; flex-shrink: 0; }`} label="CSS" />}
    >
      <div className="layout-box" style={{ display: "flex", gap: 8, padding: 8, width, maxWidth: "100%" }}>
        <div className="chip" style={{ order: 2, flexGrow: 1, flexShrink: 1, flexBasis: 90 }}>Item 1 · order 2</div>
        <div className="chip" style={{ order: 1, flexGrow: grow, flexShrink: 0, flexBasis: 140, alignSelf: "center" }}>Item 2 · order 1</div>
      </div>
    </DemoFrame>
  );
}

function mediaTypeHtml(type: "all" | "screen" | "print" | "speech") {
  const print = type === "print";
  const speech = type === "speech";
  return `<!doctype html><html><head><style>
    body { margin: 0; font-family: ${speech ? "Georgia, serif" : "sans-serif"}; color: ${print || speech ? "#000" : "#1c2430"}; background: ${print || speech ? "#fff" : "#fff"}; }
    header { background: ${print || speech ? "#fff" : "#0f6e6a"}; color: ${print || speech ? "#000" : "#fff"}; padding: 10px 12px; border-bottom: ${print ? "1px solid #000" : "0"}; }
    .card { margin: 10px; padding: 10px; background: ${print || speech ? "#fff" : "#e5f4f2"}; border: 1px solid ${print ? "#000" : "#d5dde3"}; }
  </style></head><body>
    <header>${speech ? "Spoken:" : print ? "Print preview" : "On a screen"} My Website</header>
    <div class="card">${speech ? "The heading is read aloud." : "The notes stay on the page."}</div>
  </body></html>`;
}

export function MediaTypesPickDemo() {
  const [type, setType] = useState<"all" | "screen" | "print" | "speech">("screen");
  return (
    <DemoFrame
      title="The same page, a different output"
      caption="Screen keeps the teal header. Print drops the color. Speech presents the same words as something to be read aloud."
      controls={<Segmented label="Media type" value={type} onChange={setType} options={[{ value: "all", label: "all" }, { value: "screen", label: "screen" }, { value: "print", label: "print" }, { value: "speech", label: "speech" }]} />}
    >
      <LivePage title="Media type preview" html={mediaTypeHtml(type)} height={160} />
    </DemoFrame>
  );
}

function featureDoc(width: number) {
  const match = width <= 600;
  return `<!doctype html><html><head><style>
    body { margin: 0; font-family: sans-serif; background: ${match ? "lightblue" : "#fff"}; color: #1c2430; }
    header { padding: 12px; background: #0f6e6a; color: #fff; }
    p { padding: 12px; }
  </style></head><body><header>Notes</header><p>${match ? "max-width: 600px matches, so the page is light blue." : "Wider than 600px, so the query does not apply."}</p></body></html>`;
}

export function MediaFeatureDemo() {
  const [width, setWidth] = useState(480);
  return (
    <DemoFrame
      wide
      title="The page changes when the feature matches"
      caption="Drag the viewport through 600px. The document's background follows @media (max-width: 600px)."
      controls={
        <>
          <Slider label="Viewport width" value={width} min={320} max={900} unit="px" onChange={setWidth} />
          <Readout>{width <= 600 ? "Query matches" : "Query does not match"}</Readout>
        </>
      }
    >
      <ScaledFrame title="Media feature page" srcDoc={featureDoc(width)} width={width} height={180} />
    </DemoFrame>
  );
}

export function MediaLogicDemo() {
  const [narrow, setNarrow] = useState(true);
  const [screen, setScreen] = useState(true);
  const [landscape, setLandscape] = useState(false);
  const andMatch = screen && narrow;
  const orMatch = narrow || landscape;
  const page = (on: boolean, label: string): ReactNode => (
    <div className="layout-box" style={{ padding: 12, background: on ? "#d9f2d9" : "#fff", minHeight: 90 }}>
      <strong>{label}</strong>
      <p style={{ margin: "8px 0 0", fontSize: orMatch && label.startsWith("OR") ? 14 : 16 }}>{on ? "This rule is changing the page." : "This rule is not applied."}</p>
    </div>
  );
  return (
    <DemoFrame
      title="and needs every condition, a comma needs one"
      caption="The left page turns green only when it is a screen and the viewport is narrow. The right page changes if the viewport is narrow or the device is landscape."
      controls={
        <>
          <Segmented label="Viewport" value={narrow ? "narrow" : "wide"} onChange={(value) => setNarrow(value === "narrow")} options={[{ value: "narrow", label: "Under 600px" }, { value: "wide", label: "Wide" }]} />
          <Segmented label="Medium" value={screen ? "screen" : "print"} onChange={(value) => setScreen(value === "screen")} options={[{ value: "screen", label: "screen" }, { value: "print", label: "print" }]} />
          <Segmented label="Orientation" value={landscape ? "landscape" : "portrait"} onChange={(value) => setLandscape(value === "landscape")} options={[{ value: "portrait", label: "portrait" }, { value: "landscape", label: "landscape" }]} />
        </>
      }
    >
      <div className="split">
        {page(andMatch, "AND · screen and max-width")}
        <div className="layout-box" style={{ padding: 12, background: orMatch ? "#fff8e8" : "#fff", minHeight: 90 }}>
          <strong>OR · narrow, or landscape</strong>
          <p style={{ margin: "8px 0 0", fontSize: orMatch ? 14 : 16 }}>{orMatch ? "font-size: 14px is applied." : "Neither condition matches."}</p>
        </div>
      </div>
    </DemoFrame>
  );
}

function responsiveDoc(width: number) {
  return `<!doctype html><html><head><style>
    body { margin: 0; font-family: sans-serif; }
    header { background: #0f6e6a; color: #fff; padding: 10px 12px; }
    .container { display: flex; flex-direction: column; gap: 8px; padding: 12px; }
    .container div { background: #e5f4f2; border-radius: 8px; padding: 12px; }
    @media (min-width: 768px) { .container { flex-direction: row; } }
    @media (min-width: 1024px) { .container { gap: 30px; } }
  </style></head><body>
    <header>${width < 768 ? "Mobile" : width < 1024 ? "Tablet" : "Desktop"} · ${width}px</header>
    <div class="container"><div>Article</div><div>Sidebar</div></div>
  </body></html>`;
}

export function ResponsiveStepsDemo() {
  const [width, setWidth] = useState(390);
  return (
    <DemoFrame
      wide
      title="Mobile first, then the breakpoints"
      caption="The page is a column under 768px, a row from 768px, and the gap grows at 1024px. The document's own media queries do the change."
      controls={
        <>
          <Slider label="Viewport width" value={width} min={320} max={1200} unit="px" onChange={setWidth} />
          <div className="segmented">
            {(
              [
                [390, "Mobile"],
                [768, "Tablet"],
                [1100, "Desktop"],
              ] as const
            ).map(([value, label]) => (
              <button key={label} type="button" aria-pressed={width === value} onClick={() => setWidth(value)}>
                {label}
              </button>
            ))}
          </div>
        </>
      }
    >
      <ScaledFrame title="Responsive page" srcDoc={responsiveDoc(width)} width={width} height={200} />
    </DemoFrame>
  );
}

export function GridPropsDemoWad() {
  const [columns, setColumns] = useState("1fr 2fr");
  const [gap, setGap] = useState(15);
  return (
    <DemoFrame
      title="Columns, rows and the gap between them"
      caption="1fr 2fr gives the second column twice the free space. repeat(3, 1fr) makes three equal columns. The gap opens space between the cards, not inside them."
      controls={
        <>
          <Segmented
            label="grid-template-columns"
            value={columns}
            onChange={setColumns}
            options={[
              { value: "100px 200px 100px", label: "100 200 100" },
              { value: "1fr 2fr", label: "1fr 2fr" },
              { value: "1fr 1fr 1fr", label: "repeat(3, 1fr)" },
            ]}
          />
          <Slider label="gap" value={gap} min={0} max={32} unit="px" onChange={setGap} />
        </>
      }
      footer={<CodeBlock code={`grid-template-columns: ${columns === "1fr 1fr 1fr" ? "repeat(3, 1fr)" : columns};\ngrid-template-rows: 72px;\ngap: ${gap}px;`} label="CSS" />}
    >
      <div className="layout-box" style={{ display: "grid", gridTemplateColumns: columns, gridTemplateRows: "72px", gap, padding: 8 }}>
        {columns.split(" ").map((part, index) => (
          <div key={part + index} className="chip">
            {index + 1}
          </div>
        ))}
      </div>
    </DemoFrame>
  );
}

export function GridAreasDemo() {
  const [layout, setLayout] = useState<"classic" | "flipped">("classic");
  const areas = layout === "classic" ? '"header header" "sidebar main" "footer footer"' : '"header header" "main sidebar" "footer footer"';
  const columns = layout === "classic" ? "1fr 3fr" : "3fr 1fr";
  return (
    <DemoFrame
      title="Named regions on the page"
      caption="The HTML order never changes. Swap the area names and the sidebar moves to the other side of the page."
      controls={
        <Segmented
          label="Layout"
          value={layout}
          onChange={setLayout}
          options={[
            { value: "classic", label: "Sidebar left" },
            { value: "flipped", label: "Sidebar right" },
          ]}
        />
      }
      footer={<CodeBlock code={`grid-template-columns: ${columns};\ngrid-template-areas:\n  ${areas};`} label="CSS" />}
    >
      <div className="layout-box" style={{ display: "grid", gridTemplateColumns: columns, gridTemplateAreas: areas, gap: 8, padding: 8 }}>
        <div className="area area-header" style={{ gridArea: "header" }}>Header</div>
        <div className="area area-sidebar" style={{ gridArea: "sidebar" }}>Sidebar</div>
        <div className="area area-main" style={{ gridArea: "main" }}>Main content</div>
        <div className="area area-footer" style={{ gridArea: "footer" }}>Footer</div>
      </div>
    </DemoFrame>
  );
}

export function GridAlignDemo() {
  const [place, setPlace] = useState<"stretch" | "center" | "start" | "end">("center");
  const [width, setWidth] = useState(640);
  return (
    <DemoFrame
      wide
      title="Cards inside their cells, and a wrapping row"
      caption="place-items moves each card inside its cell. Narrow the grid and repeat(auto-fit, minmax(160px, 1fr)) fits fewer columns. The exam value uses 250px the same way."
      controls={
        <>
          <Segmented label="place-items" value={place} onChange={setPlace} options={[{ value: "stretch", label: "stretch" }, { value: "start", label: "start" }, { value: "center", label: "center" }, { value: "end", label: "end" }]} />
          <Slider label="Grid width" value={width} min={180} max={720} unit="px" onChange={setWidth} />
        </>
      }
      footer={<CodeBlock code={`place-items: ${place};\ngrid-template-columns: repeat(auto-fit, minmax(160px, 1fr));`} label="CSS" />}
    >
      <div className="layout-box" style={{ display: "grid", width, maxWidth: "100%", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gridAutoRows: "88px", placeItems: place, gap: 12, padding: 8 }}>
        {["Card 1", "Card 2", "Card 3", "Card 4"].map((card) => (
          <div key={card} className="chip" style={{ width: place === "stretch" ? "100%" : undefined, height: place === "stretch" ? "100%" : undefined, boxSizing: "border-box" }}>
            {card}
          </div>
        ))}
      </div>
    </DemoFrame>
  );
}

export function FlexVsGridWadDemo() {
  const [mode, setMode] = useState<"flex" | "grid">("flex");
  return (
    <DemoFrame
      title="A bar, or a page of rows and columns"
      caption="Flexbox keeps the navigation on one line. Grid places the header, sidebar, article and footer in two dimensions."
      controls={<Segmented label="Layout" value={mode} onChange={setMode} options={[{ value: "flex", label: "Flexbox" }, { value: "grid", label: "Grid" }]} />}
      footer={<CodeBlock code={mode === "flex" ? ".navbar {\n  display: flex;\n  justify-content: space-between;\n}" : ".layout {\n  display: grid;\n  grid-template-columns: 1fr 3fr;\n  grid-template-rows: auto 1fr auto;\n}"} label="CSS" />}
    >
      {mode === "flex" ? (
        <div className="layout-box" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px" }}>
          <strong>Site</strong>
          <span style={{ display: "flex", gap: 8 }}>
            <span className="chip">Home</span>
            <span className="chip">About</span>
          </span>
        </div>
      ) : (
        <div className="layout-box" style={{ display: "grid", gridTemplateColumns: "1fr 3fr", gridTemplateRows: "auto 1fr auto", gap: 8, padding: 8, minHeight: 180 }}>
          <div className="area area-header" style={{ gridColumn: "1 / -1" }}>Header</div>
          <div className="area area-sidebar">Sidebar</div>
          <div className="area area-main">Main</div>
          <div className="area area-footer" style={{ gridColumn: "1 / -1" }}>Footer</div>
        </div>
      )}
    </DemoFrame>
  );
}

function positionHtml(value: "static" | "relative" | "absolute" | "fixed" | "sticky") {
  const shift = value === "relative" ? "top: 18px; left: 24px;" : value === "absolute" ? "top: 36px; left: 16px;" : value === "fixed" ? "bottom: 8px; right: 8px;" : value === "sticky" ? "top: 0;" : "";
  return `<!doctype html><html><head><style>
    body { margin: 0; font-family: sans-serif; }
    .scroll { height: 240px; overflow: auto; position: relative; background: #fff; }
    .badge { padding: 8px 10px; background: #0f6e6a; color: #fff; border-radius: 8px; display: inline-block; position: ${value}; ${shift} }
    p { margin: 0; padding: 10px 12px; }
    .block { height: 70px; margin: 8px 12px; background: #f4f7f8; border-radius: 8px; }
  </style></head><body>
    <div class="scroll">
      <p>Scroll this page.</p>
      <div class="badge">${value}</div>
      <div class="block"></div><div class="block"></div><div class="block"></div><div class="block"></div>
      <p>End of the page.</p>
    </div>
  </body></html>`;
}

export function PositionValuesDemo() {
  const [value, setValue] = useState<"static" | "relative" | "absolute" | "fixed" | "sticky">("relative");
  return (
    <DemoFrame
      title="How the badge sits in the page"
      caption="Scroll the page inside the frame. static ignores the offset. relative shifts and leaves its gap. absolute and fixed leave the flow. sticky rides with the scroll, then pins to the top. fixed stays in the corner of this frame."
      controls={<Segmented label="position" value={value} onChange={setValue} options={["static", "relative", "absolute", "fixed", "sticky"].map((item) => ({ value: item as typeof value, label: item }))} />}
      footer={<CodeBlock code={`position: ${value};`} label="CSS" />}
    >
      <LivePage title="Position values while scrolling" html={positionHtml(value)} height={250} />
    </DemoFrame>
  );
}

const fixedDoc = `<!doctype html><html><head><style>
  body { margin: 0; font-family: sans-serif; }
  .scroll { height: 260px; overflow: auto; }
  .parent { position: relative; height: 160px; margin: 12px; background: #f4f7f8; border: 1px dashed #aab7c2; }
  .absolute-box { position: absolute; top: 20px; left: 30px; background: #1e4d8c; color: #fff; padding: 8px; border-radius: 8px; }
  .fixed-box { position: fixed; bottom: 10px; right: 10px; background: #0f6e6a; color: #fff; padding: 8px; border-radius: 8px; }
  .spacer { height: 220px; }
</style></head><body>
  <div class="scroll">
    <div class="parent"><div class="absolute-box">Absolute · inside the parent</div></div>
    <div class="fixed-box">Fixed · stays while you scroll</div>
    <div class="spacer"></div>
    <p style="padding:12px">End of the page. The absolute box scrolled away with its parent.</p>
  </div>
</body></html>`;

export function FixedAbsoluteDemo() {
  return (
    <DemoFrame
      title="Scroll the page"
      caption="The blue box is absolute, so it sits 20px from the top of its parent and scrolls away with that parent. The teal box is fixed, so it stays at the corner of this frame."
      footer={<CodeBlock code={".parent { position: relative; }\n.absolute-box { position: absolute; top: 20px; left: 30px; }\n.fixed-box { position: fixed; bottom: 10px; right: 10px; }"} label="CSS" />}
    >
      <LivePage title="Fixed and absolute while scrolling" html={fixedDoc} height={270} />
    </DemoFrame>
  );
}

export function UtilityDemo() {
  const [bg, setBg] = useState(true);
  const [pad, setPad] = useState(true);
  const [round, setRound] = useState(true);
  const [bold, setBold] = useState(false);
  return (
    <DemoFrame
      title="Each class changes one thing on the card"
      caption="Turn the utilities on and off. The card picks up a blue background, padding, rounded corners, or bold text, one class at a time."
      controls={
        <>
          <Segmented label="bg-blue-500" value={bg ? "on" : "off"} onChange={(value) => setBg(value === "on")} options={[{ value: "on", label: "On" }, { value: "off", label: "Off" }]} />
          <Segmented label="p-4" value={pad ? "on" : "off"} onChange={(value) => setPad(value === "on")} options={[{ value: "on", label: "On" }, { value: "off", label: "Off" }]} />
          <Segmented label="rounded" value={round ? "on" : "off"} onChange={(value) => setRound(value === "on")} options={[{ value: "on", label: "On" }, { value: "off", label: "Off" }]} />
          <Segmented label="font-bold" value={bold ? "on" : "off"} onChange={(value) => setBold(value === "on")} options={[{ value: "on", label: "On" }, { value: "off", label: "Off" }]} />
        </>
      }
    >
      <div className="layout-box" style={{ padding: 12 }}>
        <div style={{ background: bg ? "#3b82f6" : "transparent", color: bg ? "#fff" : "inherit", padding: pad ? 16 : 0, borderRadius: round ? 8 : 0, fontWeight: bold ? 700 : 400, textAlign: "center" }}>
          Welcome to Tailwind CSS
        </div>
      </div>
    </DemoFrame>
  );
}

function prefixDoc(width: number) {
  return `<!doctype html><html><head><style>
    body { margin: 0; padding: 16px; font-family: sans-serif; }
    .text { font-size: 14px; }
    .row { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
    .row div { background: #e5f4f2; padding: 10px; border-radius: 8px; }
    @media (min-width: 768px) {
      .text { font-size: 18px; }
      .row { flex-direction: row; }
    }
    @media (min-width: 1024px) { .text { font-size: 28px; } }
  </style></head><body>
    <p class="text">Responsive Text</p>
    <div class="row"><div>Item 1</div><div>Item 2</div></div>
    <p style="color:#667085;font-size:12px">${width < 768 ? "default" : width < 1024 ? "md and above" : "lg and above"}</p>
  </body></html>`;
}

export function PrefixDemo() {
  const [width, setWidth] = useState(390);
  return (
    <DemoFrame
      wide
      title="The prefix waits for the width"
      caption="Below 768px the text is small and the items stack. From 768px they sit in a row and the type grows. From 1024px the type grows again."
      controls={
        <>
          <Slider label="Viewport width" value={width} min={320} max={1200} unit="px" onChange={setWidth} />
          <div className="segmented">
            {(
              [
                [390, "default"],
                [768, "md"],
                [1100, "lg"],
              ] as const
            ).map(([value, label]) => (
              <button key={label} type="button" aria-pressed={width === value} onClick={() => setWidth(value)}>
                {label}
              </button>
            ))}
          </div>
        </>
      }
    >
      <ScaledFrame title="Tailwind responsive prefixes" srcDoc={prefixDoc(width)} width={width} height={200} />
    </DemoFrame>
  );
}
