import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { ClientMap } from "@/components/ClientMap";
import { SarthiChat } from "@/components/SarthiChat";
import { SosButton } from "@/components/SosButton";
import { useFleetPreview } from "@/hooks/useFleetPreview";
import { estimateLiveEtaMinutes } from "@/lib/live-fleet";
import { ROUTES, STOPS } from "@/lib/mockData";
import {
  Bus as BusIcon,
  Clock,
  Navigation,
  Play,
  Radio,
  Search,
  Square,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

export const Route = createFileRoute("/live")({
  head: () => ({
    meta: [
      { title: "Live Tracking — Sarthi" },
      {
        name: "description",
        content: "Real-time bus positions, ETAs and seat availability across the city.",
      },
    ],
  }),
  component: LivePage,
});

function LivePage() {
  const { buses, realBuses, isSimulated, simEnabled, setSimEnabled } = useFleetPreview();
  const [route, setRoute] = useState<string | null>(null);
  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const visible = buses.filter(
    (b) =>
      (!route || b.route === route) &&
      (!q ||
        b.id.toLowerCase().includes(q.toLowerCase()) ||
        b.nextStop.toLowerCase().includes(q.toLowerCase()) ||
        b.routeName.toLowerCase().includes(q.toLowerCase())),
  );

  const selectedStop = selectedStopId ? STOPS.find((s) => s.id === selectedStopId) : null;
  const visibleStops = STOPS.filter((s) => !route || s.routes.includes(route));

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-3xl font-bold">Live Tracking</h1>
              {isSimulated && (
                <span className="text-[11px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-accent/15 text-accent border border-accent/30">
                  Demo Simulation
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {realBuses.length > 0
                ? `${realBuses.length} registered bus${realBuses.length === 1 ? "" : "es"} with a fresh driver GPS signal`
                : isSimulated
                  ? `Showing ${buses.length} simulated Sangamner buses (no live driver GPS online)`
                  : "0 registered buses with a fresh driver GPS signal right now"}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {realBuses.length === 0 && (
              <button
                type="button"
                onClick={() => setSimEnabled((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-sm border inline-flex items-center gap-1.5 transition-colors ${
                  simEnabled
                    ? "bg-accent/15 text-accent border-accent/40 hover:bg-accent/20"
                    : "bg-eco/15 text-eco border-eco/40 hover:bg-eco/20"
                }`}
              >
                {simEnabled ? (
                  <>
                    <Square className="size-3.5" /> Stop Demo Fleet
                  </>
                ) : (
                  <>
                    <Play className="size-3.5" /> Preview Demo Fleet
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setRoute(null);
                setSelectedBusId(null);
                setSelectedStopId(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-sm border ${
                !route
                  ? "bg-primary text-primary-foreground border-primary"
                  : "surface border-border"
              }`}
            >
              All routes
            </button>
            {Object.entries(ROUTES).map(([rid, r]) => (
              <button
                key={rid}
                type="button"
                onClick={() => {
                  setRoute(rid);
                  setSelectedBusId(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-sm border flex items-center gap-2 ${
                  route === rid
                    ? "bg-primary text-primary-foreground border-primary"
                    : "surface border-border"
                }`}
              >
                <span className="size-2 rounded-full" style={{ background: r.color }} />
                {rid}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_360px] gap-4">
          {/* Map */}
          <div className="surface border border-border rounded-2xl overflow-hidden h-[58vh] lg:h-[70vh] min-h-[380px]">
            <ClientMap
              buses={visible}
              selectedRoute={route}
              selectedBusId={selectedBusId}
              selectedStopId={selectedStopId}
              onSelectBus={(id) => {
                setSelectedStopId(null);
                setSelectedBusId((prev) => (prev === id ? null : id));
              }}
              onSelectStop={(id) => {
                setSelectedBusId(null);
                setSelectedStopId((prev) => (prev === id ? null : id));
              }}
            />
          </div>

          {/* Side panel */}
          <div className="space-y-3">
            <div className="surface border border-border rounded-2xl p-3 flex items-center gap-2">
              <Search className="size-4 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search bus, route, or stop…"
                className="bg-transparent outline-none text-sm flex-1 placeholder:text-muted-foreground"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  aria-label="Clear search"
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            <div className="space-y-2 max-h-[45vh] overflow-y-auto pr-1">
              {visible.map((b) => {
                const isSelected = selectedBusId === b.id;
                const stopEta =
                  selectedStop && b.speed > 0
                    ? estimateLiveEtaMinutes(b.lat, b.lng, b.speed, selectedStop.id, b.route)
                    : null;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setSelectedStopId(null);
                      setSelectedBusId((prev) => (prev === b.id ? null : b.id));
                    }}
                    className={`w-full text-left surface border rounded-xl p-4 transition ${
                      isSelected
                        ? "border-primary bg-primary/5 ring-1 ring-primary/40"
                        : "border-border hover:border-primary/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="size-8 rounded-lg bg-primary/15 grid place-items-center text-primary">
                          <BusIcon className="size-4" />
                        </div>
                        <div>
                          <div className="font-mono text-xs flex items-center gap-1.5">
                            {b.id}
                            {b.live ? (
                              <span className="rounded bg-eco/20 px-1.5 py-0.5 text-[9px] font-bold text-eco animate-pulse">
                                ● LIVE GPS
                              </span>
                            ) : (
                              <span className="rounded bg-accent/20 px-1.5 py-0.5 text-[9px] font-bold text-accent">
                                DEMO
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-muted-foreground">{b.routeName}</div>
                        </div>
                      </div>
                      <div
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          b.status === "on-time"
                            ? "bg-eco/15 text-eco"
                            : b.status === "delayed"
                              ? "bg-accent/15 text-accent"
                              : "bg-warn/15 text-warn"
                        }`}
                      >
                        {b.status}
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                      <Pill
                        icon={Clock}
                        label={selectedStop ? `To ${selectedStop.name.split(" ")[0]}` : "ETA"}
                        value={
                          stopEta !== null ? `${stopEta}m` : b.etaMin > 0 ? `${b.etaMin}m` : "—"
                        }
                      />
                      <Pill icon={Users} label="Occupancy" value={b.occupancy} />
                      <Pill icon={Navigation} label="km/h" value={Math.round(b.speed)} />
                    </div>
                    <div className="mt-2 text-[11px] text-muted-foreground">
                      Next: <span className="text-foreground">{b.nextStop}</span>
                    </div>
                  </button>
                );
              })}

              {visible.length === 0 && (
                <div className="surface border border-border rounded-2xl p-5 text-center space-y-3">
                  <div className="size-10 rounded-xl bg-primary/10 text-primary grid place-items-center mx-auto">
                    <Radio className="size-5" />
                  </div>
                  <div className="text-sm font-medium">
                    {buses.length === 0
                      ? "No drivers are sharing live GPS right now"
                      : "No buses match your search"}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {buses.length === 0
                      ? "Preview the 6-bus Sangamner simulation or open the Driver Cockpit to stream real GPS."
                      : "Clear the search filter or switch routes to see active buses."}
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center pt-1">
                    {buses.length === 0 && (
                      <button
                        type="button"
                        onClick={() => setSimEnabled(true)}
                        className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Play className="size-3.5" /> Preview Demo Fleet
                      </button>
                    )}
                    <Link
                      to="/driver"
                      className="px-3 py-1.5 rounded-lg surface-2 border border-border text-xs font-medium hover:border-primary"
                    >
                      Open Driver Cockpit
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <SosButton busId={selectedBusId ?? undefined} />

            <div className="surface border border-border rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
                  Stops {route ? `(${route})` : ""}
                </div>
                {selectedStopId && (
                  <button
                    type="button"
                    onClick={() => setSelectedStopId(null)}
                    className="text-[11px] text-primary hover:underline"
                  >
                    Clear stop
                  </button>
                )}
              </div>
              <ul className="text-sm space-y-1 max-h-40 overflow-y-auto">
                {visibleStops.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBusId(null);
                        setSelectedStopId((prev) => (prev === s.id ? null : s.id));
                      }}
                      className={`w-full flex justify-between items-center px-2 py-1.5 rounded-lg text-left transition-colors ${
                        selectedStopId === s.id
                          ? "bg-primary/15 text-primary font-medium"
                          : "hover:bg-surface-2"
                      }`}
                    >
                      <span>{s.name}</span>
                      <span className="text-muted-foreground text-xs font-mono">
                        {s.routes.join(", ")}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <SarthiChat buses={buses} />
      <Footer />
    </div>
  );
}

function Pill({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="surface-2 rounded-lg p-2 border border-border">
      <div className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-muted-foreground truncate">
        <Icon className="size-3 shrink-0" />
        <span className="truncate">{label}</span>
      </div>
      <div className="font-mono text-sm mt-0.5 capitalize">{value}</div>
    </div>
  );
}
