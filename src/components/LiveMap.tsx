import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  Polyline,
  Tooltip,
  Marker,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { CITY_CENTER, ROUTES, STOPS, type Bus } from "@/lib/mockData";

const occupancyColor = (o: Bus["occupancy"]) =>
  o === "low" ? "#a3e635" : o === "medium" ? "#22d3ee" : "#fbbf24";

function busIcon(b: Bus, selected: boolean) {
  const color = occupancyColor(b.occupancy);
  const ring = selected
    ? "box-shadow:0 0 0 4px #ffffff, 0 0 24px " + color + ";"
    : `box-shadow:0 0 18px ${color}cc;`;
  return L.divIcon({
    className: "",
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    html: `
      <div style="position:relative;width:44px;height:44px;display:grid;place-items:center;">
        <div style="position:absolute;inset:0;border-radius:9999px;background:${color};opacity:${selected ? "0.4" : "0.25"};animation:ping 1.8s cubic-bezier(0,0,0.2,1) infinite;"></div>
        <div style="width:32px;height:32px;border-radius:9999px;background:${color};display:grid;place-items:center;${ring}border:2px solid rgba(255,255,255,0.85);transform:rotate(${b.heading}deg);">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0b1220" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6v6"/><path d="M16 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><circle cx="16" cy="18" r="2"/></svg>
        </div>
      </div>`,
  });
}

function makeStopIcon(selected: boolean) {
  return L.divIcon({
    className: "",
    iconSize: [selected ? 18 : 12, selected ? 18 : 12],
    iconAnchor: [selected ? 9 : 6, selected ? 9 : 6],
    html: `<div style="width:${selected ? 18 : 12}px;height:${selected ? 18 : 12}px;border-radius:9999px;background:${selected ? "#22d3ee" : "#0b1220"};border:2px solid ${selected ? "#ffffff" : "#22d3ee"};box-shadow:0 0 10px #22d3eecc;"></div>`,
  });
}

function MapViewportController({ focusCoords }: { focusCoords: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (!focusCoords) return;
    map.flyTo(focusCoords, 15, { duration: 0.7 });
  }, [focusCoords, map]);
  return null;
}

export interface LiveMapProps {
  buses: Bus[];
  selectedRoute?: string | null;
  selectedBusId?: string | null;
  selectedStopId?: string | null;
  onSelectBus?: (busId: string) => void;
  onSelectStop?: (stopId: string) => void;
}

export function LiveMap({
  buses,
  selectedRoute,
  selectedBusId,
  selectedStopId,
  onSelectBus,
  onSelectStop,
}: LiveMapProps) {
  const stopById = Object.fromEntries(STOPS.map((s) => [s.id, s]));
  const focusedBus = selectedBusId ? buses.find((b) => b.id === selectedBusId) : undefined;
  const focusedStop = selectedStopId ? stopById[selectedStopId] : undefined;
  const focusCoords: [number, number] | null = focusedBus
    ? [focusedBus.lat, focusedBus.lng]
    : focusedStop
      ? [focusedStop.lat, focusedStop.lng]
      : null;

  return (
    <div className="relative h-full w-full">
      <MapContainer center={CITY_CENTER} zoom={14} className="h-full w-full" scrollWheelZoom>
        <MapViewportController focusCoords={focusCoords} />
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {/* Route polylines */}
        {Object.entries(ROUTES).map(([rid, r]) => {
          if (selectedRoute && selectedRoute !== rid) return null;
          const pts = r.path.map(
            (sid) => [stopById[sid].lat, stopById[sid].lng] as [number, number],
          );
          return (
            <Polyline
              key={rid}
              positions={pts}
              pathOptions={{ color: r.color, weight: 4, opacity: 0.65, dashArray: "8 6" }}
            />
          );
        })}
        {/* Stops */}
        {STOPS.map((s) => {
          if (selectedRoute && !s.routes.includes(selectedRoute)) return null;
          const isSelected = selectedStopId === s.id;
          return (
            <Marker
              key={s.id}
              position={[s.lat, s.lng]}
              icon={makeStopIcon(isSelected)}
              eventHandlers={onSelectStop ? { click: () => onSelectStop(s.id) } : undefined}
            >
              <Tooltip direction="top" offset={[0, -6]}>
                {s.name} ({s.routes.join(", ")})
              </Tooltip>
            </Marker>
          );
        })}
        {/* Buses */}
        {buses.map((b) => {
          const isSelected = selectedBusId === b.id;
          return (
            <Marker
              key={b.id}
              position={[b.lat, b.lng]}
              icon={busIcon(b, isSelected)}
              eventHandlers={onSelectBus ? { click: () => onSelectBus(b.id) } : undefined}
            >
              <Popup>
                <div className="font-sans" style={{ minWidth: 200 }}>
                  <div className="font-bold text-sm">{b.id}</div>
                  <div className="text-xs opacity-70">{b.routeName}</div>
                  <div className="mt-2 text-xs grid grid-cols-2 gap-1">
                    <span>Speed:</span>
                    <span>{Math.round(b.speed)} km/h</span>
                    <span>Occupancy:</span>
                    <span className="capitalize">{b.occupancy}</span>
                    <span>Next:</span>
                    <span>{b.nextStop}</span>
                    <span>ETA:</span>
                    <span>{b.etaMin > 0 ? `${b.etaMin} min` : "Unavailable"}</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
        {/* Bus accuracy ring */}
        {buses.map((b) => (
          <CircleMarker
            key={`r-${b.id}`}
            center={[b.lat, b.lng]}
            radius={selectedBusId === b.id ? 28 : 20}
            pathOptions={{
              color: occupancyColor(b.occupancy),
              opacity: selectedBusId === b.id ? 0.55 : 0.25,
              fillOpacity: selectedBusId === b.id ? 0.12 : 0.05,
            }}
          />
        ))}
      </MapContainer>

      {/* Compact legend */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] rounded-xl surface/90 backdrop-blur-md border border-border px-3 py-2 text-[11px] flex flex-wrap items-center gap-3 shadow-lg">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#a3e635]" /> Low seats
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#22d3ee]" /> Medium
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-[#fbbf24]" /> Crowded
        </span>
      </div>
    </div>
  );
}
