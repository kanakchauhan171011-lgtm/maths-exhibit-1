import { useCallback, useEffect, useState, type ReactNode } from "react";
import BridgeScene from "./bridge/Scene";
import { TRI, VIEWS, leafAngles, sim, type ViewName } from "./bridge/sim";
import conceptImg from "./assets/concept.jpg";

const glass =
  "pointer-events-auto rounded-2xl border border-white/10 bg-slate-950/65 backdrop-blur-md shadow-2xl shadow-black/40";

function useReadout() {
  const [r, setR] = useState({ fold: sim.fold, auto: sim.auto, target: sim.target });
  const sync = useCallback(() => setR({ fold: sim.fold, auto: sim.auto, target: sim.target }), []);
  useEffect(() => {
    const id = setInterval(() => {
      setR((p) =>
        p.fold === sim.fold && p.auto === sim.auto && p.target === sim.target
          ? p
          : { fold: sim.fold, auto: sim.auto, target: sim.target }
      );
    }, 50);
    return () => clearInterval(id);
  }, []);
  return [r, sync] as const;
}

function Toggle({
  label,
  on,
  onChange,
  hint,
}: {
  label: string;
  on: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      className="flex w-full items-center justify-between gap-3 rounded-lg px-1 py-1.5 text-left transition hover:bg-white/5"
    >
      <span>
        <span className="block text-[13px] text-slate-200">{label}</span>
        {hint && <span className="block text-[11px] text-slate-500">{hint}</span>}
      </span>
      <span
        className={`relative h-5 w-9 shrink-0 rounded-full transition ${
          on ? "bg-fuchsia-500 shadow-[0_0_12px_rgba(217,70,239,0.7)]" : "bg-slate-700"
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${
            on ? "left-[18px]" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}

function Btn({
  children,
  onClick,
  active,
  className = "",
}: {
  children: ReactNode;
  onClick: () => void;
  active?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border px-3 py-2 text-[13px] font-medium transition active:scale-[0.97] ${
        active
          ? "border-fuchsia-400/60 bg-fuchsia-500/20 text-fuchsia-100 shadow-[0_0_16px_rgba(217,70,239,0.35)]"
          : "border-white/10 bg-white/5 text-slate-200 hover:border-white/25 hover:bg-white/10"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function Stat({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div className="rounded-lg border border-white/5 bg-white/[0.04] px-3 py-2">
      <div className="text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className="font-mono text-lg leading-tight text-slate-100">
        {value}
        {unit && <span className="ml-0.5 text-xs text-slate-500">{unit}</span>}
      </div>
    </div>
  );
}

function TriangleDiagram() {
  const f = (n: number) => n.toFixed(2);
  return (
    <svg viewBox="0 0 170 130" className="w-full">
      <defs>
        <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#38bdf8" stopOpacity="0.45" />
          <stop offset="1" stopColor="#38bdf8" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      <polygon points="35,104 135,104 85,10" fill="url(#tg)" stroke="#7dd3fc" strokeWidth="2" strokeLinejoin="round" />
      <line x1="85" y1="10" x2="85" y2="104" stroke="#7dd3fc" strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
      <text x="85" y="120" textAnchor="middle" fontSize="10" fill="#cbd5e1">
        base {f(TRI.base)} m
      </text>
      <text x="124" y="52" fontSize="10" fill="#fbbf24">
        leg {f(TRI.leg)}
      </text>
      <text x="6" y="52" fontSize="10" fill="#fbbf24">
        leg {f(TRI.leg)}
      </text>
      <text x="85" y="34" textAnchor="middle" fontSize="9" fill="#f0abfc">
        {TRI.apex.toFixed(1)}°
      </text>
      <text x="44" y="98" fontSize="9" fill="#94a3b8">
        {TRI.baseAngle.toFixed(1)}°
      </text>
      <text x="108" y="98" fontSize="9" fill="#94a3b8">
        {TRI.baseAngle.toFixed(1)}°
      </text>
    </svg>
  );
}

export default function App() {
  const [view, setView] = useState<{ name: ViewName; id: number }>({ name: "hero", id: 0 });
  const [showTri, setShowTri] = useState(true);
  const [showField, setShowField] = useState(true);
  const [autoOrbit, setAutoOrbit] = useState(false);
  const [showConcept, setShowConcept] = useState(() => window.innerWidth >= 900);
  const [panelOpen, setPanelOpen] = useState(() => window.innerWidth >= 640);
  const [speed, setSpeed] = useState(sim.speed);
  const [r, sync] = useReadout();

  // handy for debugging / scripted demos from the console
  useEffect(() => {
    (window as unknown as { __sim: typeof sim }).__sim = sim;
  }, []);

  const { b, c } = leafAngles(r.fold);
  const deg = (x: number) => Math.round((x * 180) / Math.PI);
  const lock =
    r.fold < 0.012
      ? { text: "ENGAGED", sub: "tip magnets locked", dot: "bg-fuchsia-400 shadow-[0_0_10px_#e879f9]" }
      : r.fold > 0.988
        ? { text: "RELEASED", sub: "channel open", dot: "bg-cyan-300 shadow-[0_0_10px_#67e8f9]" }
        : { text: "MOVING", sub: "levitation rings active", dot: "bg-amber-300 shadow-[0_0_10px_#fcd34d]" };

  const goView = (name: ViewName) => setView((v) => ({ name, id: v.id + 1 }));

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#050914] font-sans text-slate-100">
      <div className="absolute inset-0">
        <BridgeScene view={view} showTri={showTri} showField={showField} autoOrbit={autoOrbit} />
      </div>

      {/* header */}
      <div className="pointer-events-none absolute left-4 top-4 md:left-6 md:top-5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-fuchsia-400 shadow-[0_0_14px_#e879f9]" />
          <h1 className="text-lg font-semibold tracking-[0.18em] text-white md:text-xl">FOLDSPAN</h1>
        </div>
        <p className="mt-0.5 max-w-[16rem] text-[11px] leading-snug text-slate-400 md:max-w-xs md:text-xs">
          Magnetic folding truss bridge · isosceles-triangle Warren truss · ring-magnet pillars
        </p>
        <p className="mt-1 hidden text-[11px] text-slate-500 md:block">Drag to orbit · scroll to zoom · right-drag to pan</p>
      </div>

      {/* concept card */}
      <div className="pointer-events-none absolute right-3 top-3 flex w-[calc(100%-1.5rem)] flex-col items-end gap-2 md:right-5 md:top-5 md:w-72">
        <button
          type="button"
          onClick={() => setShowConcept((v) => !v)}
          className="pointer-events-auto rounded-full border border-white/10 bg-slate-950/70 px-3 py-1.5 text-xs text-slate-200 backdrop-blur-md transition hover:border-fuchsia-400/50"
        >
          {showConcept ? "Hide concept sketch" : "Show concept sketch"}
        </button>
        {showConcept && (
          <div className={`${glass} w-full overflow-hidden`}>
            <img src={conceptImg} alt="Concept image of the folding magnetic bridge" className="aspect-[3/2] w-full object-cover" />
            <div className="space-y-2 p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-fuchsia-300">
                Concept · what I understood
              </div>
              <ul className="space-y-1.5 text-[12px] leading-snug text-slate-300">
                <li>
                  <b className="text-white">Folding deck</b> – each half lifts at the pier hinge, then its tip curls up
                  to open a channel.
                </li>
                <li>
                  <b className="text-white">Isosceles truss</b> – every panel is an isosceles triangle (base{" "}
                  {TRI.base} m, legs {TRI.leg.toFixed(2)} m).
                </li>
                <li>
                  <b className="text-white">Ring magnets</b> – three levitating magenta rings on each pillar, with
                  field lines; tip rings latch the leaves shut.
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* triangle spec */}
      <div className="pointer-events-none absolute bottom-5 right-5 hidden w-56 lg:block">
        <div className={`${glass} p-3`}>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-sky-300">Truss panel</span>
            <span className="text-[10px] text-slate-500">isosceles</span>
          </div>
          <TriangleDiagram />
          <p className="text-[11px] leading-snug text-slate-400">
            Two equal legs and one base. Up-pointing and down-pointing triangles alternate along the chords.
          </p>
        </div>
      </div>

      {/* controls */}
      <div className="pointer-events-none absolute bottom-3 left-3 w-[calc(100%-1.5rem)] md:bottom-5 md:left-5 md:w-[350px]">
        <div className={`${glass} max-h-[58vh] overflow-y-auto p-4 md:max-h-[calc(100vh-9rem)]`}>
          <div className="mb-3 flex items-center justify-between">
            <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">Fold control</div>
            <button
              type="button"
              onClick={() => setPanelOpen((v) => !v)}
              className="text-[11px] text-slate-500 hover:text-slate-200"
            >
              {panelOpen ? "collapse ▾" : "expand ▴"}
            </button>
          </div>

          {/* slider */}
          <div className="mb-1 flex items-baseline justify-between">
            <span className="text-[13px] text-slate-300">Fold</span>
            <span className="font-mono text-sm text-fuchsia-300">{Math.round(r.fold * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(r.fold * 100)}
            onChange={(e) => {
              const v = Number(e.target.value) / 100;
              sim.auto = false;
              sim.fold = v;
              sim.target = v;
              sync();
            }}
            className="h-2 w-full cursor-pointer accent-fuchsia-500"
          />

          <div className="mt-3 grid grid-cols-3 gap-2">
            <Btn
              active={!r.auto && r.target === 0}
              onClick={() => {
                sim.auto = false;
                sim.target = 0;
                sync();
              }}
            >
              Close
            </Btn>
            <Btn
              active={!r.auto && r.target === 1}
              onClick={() => {
                sim.auto = false;
                sim.target = 1;
                sync();
              }}
            >
              Open
            </Btn>
            <Btn
              active={r.auto}
              onClick={() => {
                sim.auto = !sim.auto;
                sim.hold = 0.4;
                sync();
              }}
            >
              Auto ⟳
            </Btn>
          </div>

          {panelOpen && (
            <>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <Stat label="Leaf lift" value={String(deg(b))} unit="°" />
                <Stat label="Tip curl" value={String(deg(c))} unit="°" />
                <Stat label="Clearance" value={(Math.sin(b) * 4 + Math.sin(b + c) * 2).toFixed(1)} unit="m" />
              </div>

              <div className="mt-3 flex items-center gap-3 rounded-lg border border-white/5 bg-white/[0.04] px-3 py-2.5">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${lock.dot}`} />
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">Magnetic lock</div>
                  <div className="text-[13px] font-semibold text-slate-100">
                    {lock.text} <span className="font-normal text-slate-500">· {lock.sub}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <div className="mb-1 flex justify-between text-[13px] text-slate-300">
                  <span>Speed</span>
                  <span className="font-mono text-xs text-slate-500">{speed.toFixed(2)}×</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={60}
                  value={Math.round(speed * 100)}
                  onChange={(e) => {
                    const v = Number(e.target.value) / 100;
                    sim.speed = v;
                    setSpeed(v);
                  }}
                  className="h-2 w-full cursor-pointer accent-sky-400"
                />
              </div>

              <div className="mt-4 text-[11px] font-semibold uppercase tracking-widest text-slate-400">Camera</div>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {(Object.keys(VIEWS) as ViewName[]).map((k) => (
                  <Btn key={k} active={view.name === k && view.id > 0} onClick={() => goView(k)} className="px-1">
                    {VIEWS[k].label}
                  </Btn>
                ))}
              </div>

              <div className="mt-4 text-[11px] font-semibold uppercase tracking-widest text-slate-400">Display</div>
              <div className="mt-1 divide-y divide-white/5">
                <Toggle label="Isosceles triangle overlay" hint="blue ▲ up · amber ▼ down" on={showTri} onChange={setShowTri} />
                <Toggle label="Magnetic field lines" hint="dipole loops around each pillar" on={showField} onChange={setShowField} />
                <Toggle label="Auto-orbit camera" on={autoOrbit} onChange={setAutoOrbit} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
