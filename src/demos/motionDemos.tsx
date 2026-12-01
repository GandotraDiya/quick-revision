import { useState } from "react";
import { CodeBlock } from "../components/CodeBlock";
import { DemoFrame, Readout, Segmented, Slider } from "../components/DemoControls";

function usePlay() {
  const [playId, setPlayId] = useState(0);
  return { playId, replay: () => setPlayId((value) => value + 1) };
}

export function TransitionVsAnimationDemo() {
  const { playId, replay } = usePlay();
  const [held, setHeld] = useState(false);
  return (
    <DemoFrame
      title="Transition and animation"
      caption="The button changes colour when the state changes. The square plays a keyframe sequence when you replay it."
    >
      <div className="split">
        <div className="versus">
          <p className="versus-title">Transition</p>
          <div className="lane lane-center">
            <button type="button" className={held ? "hover-btn is-on" : "hover-btn"} onClick={() => setHeld((value) => !value)}>
              {held ? "Teal state" : "Navy state"}
            </button>
          </div>
          <p className="stage-label">Hover, or press the button, to change state. The colour moves over 0.5s.</p>
        </div>
        <div className="versus">
          <p className="versus-title">Animation</p>
          <div className="lane">
            <div key={playId} className={playId > 0 ? "sequence is-playing" : "sequence"} />
          </div>
          <button type="button" className="button button-small" onClick={replay}>
            ▶ Replay animation
          </button>
        </div>
      </div>
    </DemoFrame>
  );
}

export function TransitionPropsDemo() {
  const [duration, setDuration] = useState(0.5);
  const [held, setHeld] = useState(false);
  const css = `.btn {\n  background: navy;\n  transition: background-color ${duration}s ease;\n}\n.btn:hover { background: teal; }`;
  return (
    <DemoFrame
      title="Transition properties"
      caption="The model answer uses 0.5 seconds and ease. Change the duration and press the button."
      controls={
        <>
          <Slider label="Duration" value={duration} min={0.1} max={2} step={0.1} unit="s" onChange={setDuration} />
          <p className="panel-note">Press or hover the button after each change to feel the new duration.</p>
        </>
      }
      footer={<CodeBlock code={css} label="CSS" />}
    >
      <div className="stage-center">
        <button
          type="button"
          className={held ? "hover-btn is-on" : "hover-btn"}
          style={{ transitionDuration: `${duration}s` }}
          onClick={() => setHeld((value) => !value)}
        >
          background-color
        </button>
      </div>
    </DemoFrame>
  );
}

export function TransformDemo() {
  const [x, setX] = useState(30);
  const [y, setY] = useState(20);
  const [scale, setScale] = useState(1.2);
  const [rotate, setRotate] = useState(15);
  const [skewX, setSkewX] = useState(0);
  const [skewY, setSkewY] = useState(0);
  const transform = `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale}) skew(${skewX}deg, ${skewY}deg)`;

  function reset() {
    setX(0);
    setY(0);
    setScale(1);
    setRotate(0);
    setSkewX(0);
    setSkewY(0);
  }

  return (
    <DemoFrame
      title="Transform playground"
      caption="The square uses the transform below. The dashed outline is where it started. Reset clears it. The opening values are the worked example."
      controls={
        <>
          <Slider label="translateX" value={x} min={-80} max={120} unit="px" onChange={setX} />
          <Slider label="translateY" value={y} min={-40} max={80} unit="px" onChange={setY} />
          <Slider label="scale" value={scale} min={0.4} max={2} step={0.1} onChange={setScale} />
          <Slider label="rotate" value={rotate} min={-180} max={180} unit="deg" onChange={setRotate} />
          <Slider label="skewX" value={skewX} min={-40} max={40} unit="deg" onChange={setSkewX} />
          <Slider label="skewY" value={skewY} min={-40} max={40} unit="deg" onChange={setSkewY} />
          <button type="button" className="button button-small" onClick={reset}>
            Reset
          </button>
        </>
      }
      footer={<CodeBlock code={`transform: ${transform};`} label="CSS" />}
    >
      <div className="motion-area">
        <div className="ghost-wrap">
          <span className="ghost" />
          <div className="origin-el" style={{ transform }} />
        </div>
      </div>
    </DemoFrame>
  );
}

const origins = [
  { id: "center", label: "Center", css: "center", x: "50%", y: "50%" },
  { id: "top left", label: "Top-left", css: "top left", x: "0%", y: "0%" },
  { id: "top right", label: "Top-right", css: "top right", x: "100%", y: "0%" },
  { id: "bottom left", label: "Bottom-left", css: "bottom left", x: "0%", y: "100%" },
  { id: "bottom right", label: "Bottom-right", css: "bottom right", x: "100%", y: "100%" },
] as const;

export function TransformOriginDemo() {
  const [origin, setOrigin] = useState<(typeof origins)[number]["css"]>("center");
  const { playId, replay } = usePlay();
  const current = origins.find((item) => item.css === origin) ?? origins[0];
  return (
    <DemoFrame
      title="transform-origin"
      caption="The orange dot is the pivot. The square is held at 40 degrees until you replay a full turn."
      controls={
        <>
          <Segmented
            label="transform-origin"
            value={origin}
            onChange={setOrigin}
            options={origins.map((item) => ({ value: item.css, label: item.label }))}
          />
          <button type="button" className="button button-small" onClick={replay}>
            ▶ Replay rotation
          </button>
          <Readout>transform-origin: {current.css};</Readout>
        </>
      }
    >
      <div className="motion-area">
        <div className="ghost-wrap">
          <span className="ghost" />
          <div
            key={playId}
            className={playId > 0 ? "origin-el is-playing" : "origin-el"}
            style={{ transformOrigin: current.css }}
          />
          <span className="pivot" style={{ left: current.x, top: current.y }} />
        </div>
      </div>
    </DemoFrame>
  );
}

export function KeyframeDemo() {
  const [progress, setProgress] = useState(0);
  const css = `@keyframes move {\n  from { transform: translateX(0); }\n  50% { transform: translateX(100px); }\n  to { transform: translateX(200px); }\n}`;
  return (
    <DemoFrame
      title="Keyframe timeline"
      caption="from is 0% and to is 100%. The square is paused at the percentage you choose."
      controls={
        <>
          <Slider label="Progress" value={progress} min={0} max={100} unit="%" onChange={setProgress} />
          <Readout>{progress === 0 ? "from = 0%" : progress === 100 ? "to = 100%" : `${progress}%`}</Readout>
          <div className="segmented">
            {[0, 50, 100].map((stop) => (
              <button key={stop} type="button" aria-pressed={progress === stop} onClick={() => setProgress(stop)}>
                {stop === 0 ? "from" : stop === 100 ? "to" : "50%"}
              </button>
            ))}
          </div>
        </>
      }
      footer={<CodeBlock code={css} label="@keyframes" />}
    >
      <div className="scrub-stage">
        <div className="scrub-el" style={{ animationDelay: `${-progress / 100}s` }} />
        <div className="scrub-ticks" aria-hidden="true">
          <span style={{ left: 36 }}>from · 0%</span>
          <span style={{ left: 136 }}>50%</span>
          <span style={{ left: 236 }}>to · 100%</span>
        </div>
      </div>
    </DemoFrame>
  );
}

const timings = ["ease", "linear", "cubic-bezier(0.68, -0.55, 0.27, 1.55)"] as const;
const directions = ["normal", "reverse", "alternate"] as const;
const counts = ["1", "2", "infinite"] as const;

export function AnimationPropsDemo() {
  const fill = usePlay();
  const panel = usePlay();
  const [view, setView] = useState<"playground" | "fill">("playground");
  const [duration, setDuration] = useState(1);
  const [delay, setDelay] = useState(0);
  const [timing, setTiming] = useState<(typeof timings)[number]>("ease");
  const [direction, setDirection] = useState<(typeof directions)[number]>("normal");
  const [count, setCount] = useState<(typeof counts)[number]>("1");
  const [fillMode, setFillMode] = useState<"none" | "forwards">("forwards");
  const css = `animation-name: shift;\nanimation-duration: ${duration}s;\nanimation-timing-function: ${timing};\nanimation-delay: ${delay}s;\nanimation-iteration-count: ${count};\nanimation-direction: ${direction};\nanimation-fill-mode: ${fillMode};`;

  const switcher = (
    <Segmented
      hideLabel
      label="Demonstration"
      value={view}
      onChange={setView}
      options={[
        { value: "playground", label: "Playground" },
        { value: "fill", label: "fill-mode compared" },
      ]}
    />
  );

  if (view === "fill") {
    return (
      <DemoFrame
        title="animation-fill-mode"
        caption="Both squares play the same shift. After it ends, none jumps back and forwards stays on the last keyframe."
        headAction={switcher}
        controls={
          <>
            <button type="button" className="button button-small button-primary" onClick={fill.replay}>
              ▶ Replay both
            </button>
            <p className="panel-note">Watch where each square rests once the movement has finished.</p>
          </>
        }
      >
        {(["none", "forwards"] as const).map((mode) => (
          <div key={mode} className="stack">
            <p className="versus-title">{mode === "none" ? "none, the default" : "forwards"}</p>
            <div className={fill.playId > 0 ? "lane fill-demo is-playing" : "lane fill-demo"}>
              <div key={`${mode}-${fill.playId}`} className={mode === "forwards" ? "mover forwards" : "mover"} />
            </div>
          </div>
        ))}
      </DemoFrame>
    );
  }

  return (
    <DemoFrame
      title="Animation properties"
      caption="Replay uses the values in the controls. Infinite keeps running until you choose 1 or 2 and replay."
      headAction={switcher}
      controls={
        <>
          <button type="button" className="button button-small button-primary" onClick={panel.replay}>
            ▶ Replay
          </button>
          <Slider label="Duration" value={duration} min={0.3} max={3} step={0.1} unit="s" onChange={setDuration} />
          <Slider label="Delay" value={delay} min={0} max={2} step={0.1} unit="s" onChange={setDelay} />
          <Segmented
            label="Timing function"
            value={timing}
            onChange={setTiming}
            options={timings.map((value) => ({ value, label: value.startsWith("cubic") ? "cubic-bezier()" : value }))}
          />
          <Segmented label="Direction" value={direction} onChange={setDirection} options={directions.map((value) => ({ value, label: value }))} />
          <Segmented label="Iteration count" value={count} onChange={setCount} options={counts.map((value) => ({ value, label: value }))} />
          <Segmented
            label="Fill mode for this replay"
            value={fillMode}
            onChange={setFillMode}
            options={[
              { value: "none", label: "none" },
              { value: "forwards", label: "forwards" },
            ]}
          />
        </>
      }
      footer={<CodeBlock code={css} label="CSS" />}
    >
      <div className="lane">
        <div
          key={panel.playId}
          className={panel.playId > 0 ? "panel-el is-playing" : "panel-el"}
          style={{
            marginLeft: 16,
            animationDuration: `${duration}s`,
            animationDelay: `${delay}s`,
            animationTimingFunction: timing,
            animationDirection: direction,
            animationIterationCount: count,
            animationFillMode: fillMode,
          }}
        />
      </div>
    </DemoFrame>
  );
}

const curves = [
  { name: "ease", cls: "ease", d: "M 0 70 C 25 63, 25 0, 100 0", note: "Starts slowly, speeds up, then slows down." },
  { name: "linear", cls: "linear", d: "M 0 70 L 100 0", note: "Constant speed." },
  { name: "cubic-bezier()", cls: "bezier", d: "M 0 70 C 68 108, 27 -28, 100 0", note: "Four numbers draw a custom curve, including this bounce." },
];

export function TimingDemo() {
  const { playId, replay } = usePlay();
  const playing = playId > 0;
  return (
    <DemoFrame
      title="ease, linear, and cubic-bezier()"
      caption="Replay watches the three motions together. The curves are the same timing functions."
      controls={
        <>
          <button type="button" className="button button-small button-primary" onClick={replay}>
            ▶ Replay
          </button>
          <div className="spinner-row">
            <div key={playId} className={playing ? "spinner is-playing" : "spinner"} />
            <p className="panel-note">A spinner that must turn at a constant speed uses linear, not ease.</p>
          </div>
        </>
      }
    >
      <div className="timing-rows">
        {curves.map((curve) => (
          <div key={curve.name} className="timing-row">
            <svg className="curve" viewBox="-10 -30 120 130" aria-hidden="true">
              <path d="M 0 70 H 100 M 0 70 V 0" fill="none" stroke="#c9d2d9" strokeWidth="1.5" />
              <path d={curve.d} fill="none" stroke="#0f6e6a" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <div className="stack">
              <p>
                <code>{curve.name}</code> <span className="stage-label">{curve.note}</span>
              </p>
              <div
                className={
                  playing ? `timing-track is-playing${curve.cls === "bezier" ? " overshoot" : ""}` : "timing-track"
                }
              >
                <span key={`${curve.cls}-${playId}`} className={`runner ${curve.cls}`} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </DemoFrame>
  );
}
