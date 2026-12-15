import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Navigation,
  Pause,
  Play,
  RotateCcw,
  Siren,
  Users,
  Zap,
} from "lucide-react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";

export const Route = createFileRoute("/demo")({
  head: () => ({
    meta: [
      { title: "Interactive Walkthrough — Sarthi Smart Transit" },
      {
        name: "description",
        content:
          "Guided walkthrough of every Sarthi capability: live tracking, AI anomaly detection, SOS, and depot automation.",
      },
    ],
  }),
  component: DemoPage,
});

type Scenario = {
  id: string;
  title: string;
  icon: typeof AlertTriangle;
  color: string;
  linkTo: "/live" | "/portal" | "/channels";
  linkLabel: string;
  steps: { t: number; label: string; detail: string }[];
};

const SCENARIOS: Scenario[] = [
  {
    id: "breakdown",
    title: "Bus Breakdown Recovery",
    icon: AlertTriangle,
    color: "text-warn",
    linkTo: "/portal",
    linkLabel: "Open Operations Portal",
    steps: [
      {
        t: 0,
        label: "Bus MH17-CD-4521 stalls on Route R1",
        detail: "GPS pings stop updating for 90 seconds near Sangamner College.",
      },
      {
        t: 2,
        label: "AI flags 'Ghost Bus' anomaly",
        detail: "Anomaly engine raises a high-priority alert on the Authority Command Center.",
      },
      {
        t: 4,
        label: "Sarthi notifies waiting passengers",
        detail: "Multilingual SMS/app update: 'Bus delayed — next R1 arriving in 12 min.'",
      },
      {
        t: 6,
        label: "Depot AI dispatches relief bus",
        detail: "Supervisor runs a single command to reassign reserve fleet capacity.",
      },
      {
        t: 9,
        label: "Resolved — service restored",
        detail: "Anomaly clears automatically once telemetry resumes; logged for maintenance.",
      },
    ],
  },
  {
    id: "deviation",
    title: "Route Deviation Detected",
    icon: Navigation,
    color: "text-primary",
    linkTo: "/live",
    linkLabel: "Open Live Map",
    steps: [
      {
        t: 0,
        label: "Driver takes detour on Route R2",
        detail: "Bus drifts 340m off the planned corridor near Akole Road.",
      },
      {
        t: 2,
        label: "Corridor check triggers",
        detail: "Real-time geofence monitor detects off-route movement within seconds.",
      },
      {
        t: 4,
        label: "AI explains likely cause",
        detail:
          "Operations brief: 'Likely roadwork on Akole Rd — confirm detour via Civil Hospital.'",
      },
      {
        t: 7,
        label: "Live ETAs recalculate",
        detail: "Downstream stops receive updated arrival estimates automatically.",
      },
    ],
  },
  {
    id: "crowd",
    title: "Crowd Surge Forecast",
    icon: Users,
    color: "text-eco",
    linkTo: "/channels",
    linkLabel: "Open SMS & IVR",
    steps: [
      {
        t: 0,
        label: "5 PM rush detected at Market Yard",
        detail: "Hourly ridership model forecasts 640+ commuters incoming.",
      },
      {
        t: 3,
        label: "Depot schedules extra departures",
        detail: "AI roster generator assigns available reserve drivers to peak slots.",
      },
      {
        t: 6,
        label: "Commuters notified across channels",
        detail: "App, SMS 56161, and IVR reflect added R1 departures immediately.",
      },
    ],
  },
  {
    id: "sos",
    title: "Emergency SOS Triggered",
    icon: Siren,
    color: "text-destructive",
    linkTo: "/live",
    linkLabel: "View SOS Controls",
    steps: [
      {
        t: 0,
        label: "Passenger taps SOS button",
        detail: "Live coordinates, bus ID, and optional context sent to Authority immediately.",
      },
      {
        t: 2,
        label: "Control room receives live alert",
        detail: "Incident appears in the Authority Live Incidents feed with timestamp and bus ID.",
      },
      {
        t: 4,
        label: "Dispatcher coordinates response",
        detail: "Control room contacts the driver and local emergency services with exact GPS.",
      },
      {
        t: 7,
        label: "Incident logged & audited",
        detail: "Row-level security protected audit trail recorded in the operations database.",
      },
    ],
  },
];

function DemoPage() {
  const [active, setActive] = useState<Scenario>(SCENARIOS[0]);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const ref = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;
    ref.current = window.setInterval(() => setElapsed((e) => e + 0.5), 500);
    return () => {
      if (ref.current) clearInterval(ref.current);
    };
  }, [playing]);

  useEffect(() => {
    const last = active.steps[active.steps.length - 1].t + 3;
    if (elapsed >= last) setPlaying(false);
  }, [elapsed, active]);

  function play(s: Scenario) {
    setActive(s);
    setElapsed(0);
    setPlaying(true);
  }

  const currentStep = [...active.steps].reverse().find((s) => elapsed >= s.t);
  const totalDuration = active.steps[active.steps.length - 1].t + 3;

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1 mx-auto max-w-7xl w-full px-6 py-10">
        <div className="flex items-center gap-3 mb-2">
          <div className="size-10 rounded-xl bg-gradient-to-br from-primary to-eco grid place-items-center glow">
            <Zap className="size-5 text-primary-foreground" />
          </div>
          <h1 className="font-display text-3xl font-bold">Interactive System Walkthrough</h1>
        </div>
        <p className="text-muted-foreground max-w-2xl">
          Select an operational scenario below to watch Sarthi handle telemetry, commuter alerts,
          and dispatch end-to-end. Tap any timeline step to jump directly to it.
        </p>

        <div className="grid lg:grid-cols-[1fr_1.4fr] gap-6 mt-8">
          {/* Scenario picker */}
          <div className="space-y-3">
            {SCENARIOS.map((s) => {
              const Icon = s.icon;
              const isActive = s.id === active.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => play(s)}
                  className={`w-full text-left surface border rounded-2xl p-4 transition-all hover:border-primary/50 ${
                    isActive ? "border-primary shadow-lg shadow-primary/10" : "border-border"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`size-10 rounded-lg surface-2 grid place-items-center ${s.color}`}
                    >
                      <Icon className="size-5" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold">{s.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {s.steps.length} steps · ~{s.steps[s.steps.length - 1].t + 3}s
                      </div>
                    </div>
                    <Play className="size-4 text-muted-foreground" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Player */}
          <div className="surface border border-border rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-gradient-to-r from-primary/5 to-eco/5">
              <div className="flex items-center gap-2">
                <active.icon className={`size-5 ${active.color}`} />
                <h2 className="font-display font-semibold">{active.title}</h2>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={active.linkTo}
                  className="hidden sm:inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg surface-2 border border-border hover:border-primary text-muted-foreground hover:text-foreground"
                >
                  {active.linkLabel} <ArrowRight className="size-3" />
                </Link>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="p-2 rounded-lg surface-2 hover:bg-surface text-foreground"
                  aria-label={playing ? "Pause" : "Play"}
                >
                  {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setElapsed(0);
                    setPlaying(true);
                  }}
                  className="p-2 rounded-lg surface-2 hover:bg-surface text-foreground"
                  aria-label="Restart"
                >
                  <RotateCcw className="size-4" />
                </button>
              </div>
            </div>

            {/* Timeline scrubber */}
            <div className="px-5 pt-4">
              <div className="h-1.5 bg-surface-2 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-primary to-eco"
                  style={{ width: `${Math.min(100, (elapsed / totalDuration) * 100)}%` }}
                />
              </div>
              <div className="text-[10px] text-muted-foreground font-mono mt-1 text-right">
                {elapsed.toFixed(1)}s / {totalDuration}s
              </div>
            </div>

            {/* Narrator */}
            <div className="px-5 py-5">
              <AnimatePresence mode="wait">
                {currentStep ? (
                  <motion.div
                    key={currentStep.t}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="surface-2 border border-border rounded-xl p-4"
                  >
                    <div className="flex items-center gap-2 text-xs text-eco font-mono mb-2">
                      <CheckCircle2 className="size-3.5" /> T+{currentStep.t}s
                    </div>
                    <div className="font-semibold text-lg">{currentStep.label}</div>
                    <div className="text-sm text-muted-foreground mt-1">{currentStep.detail}</div>
                  </motion.div>
                ) : (
                  <div className="text-muted-foreground text-sm text-center py-8">
                    Press play or select any step below to start scenario…
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* All steps */}
            <div className="px-5 pb-5 space-y-1.5">
              {active.steps.map((s, i) => {
                const reached = elapsed >= s.t;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setElapsed(s.t);
                      setPlaying(false);
                    }}
                    className={`w-full flex items-start gap-3 text-left text-sm p-2 rounded-xl hover:bg-surface-2 transition-opacity ${
                      reached ? "opacity-100" : "opacity-50"
                    }`}
                  >
                    <div
                      className={`mt-1.5 size-2 rounded-full shrink-0 ${
                        reached ? "bg-eco" : "bg-border"
                      }`}
                    />
                    <div className="flex-1">
                      <div
                        className={
                          reached ? "text-foreground font-medium" : "text-muted-foreground"
                        }
                      >
                        {s.label}
                      </div>
                    </div>
                    <div className="text-[10px] font-mono text-muted-foreground mt-0.5">{s.t}s</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-8 surface-2 border border-border rounded-2xl p-5 text-sm text-muted-foreground">
          <strong className="text-foreground">Live platform integration:</strong> Each scenario
          above corresponds directly to working modules on the{" "}
          <Link to="/live" className="text-primary hover:underline">
            Live Map
          </Link>
          ,{" "}
          <Link to="/channels" className="text-primary hover:underline">
            SMS &amp; IVR Consoles
          </Link>
          , and{" "}
          <Link to="/portal" search={{ tab: "ops" }} className="text-primary hover:underline">
            Operations Portal
          </Link>
          .
        </div>
      </main>
      <Footer />
    </div>
  );
}
