import { useEffect, useState } from "react";
import { useLiveBuses } from "@/hooks/useLiveBuses";
import type { LiveFleetBus } from "@/lib/live-fleet";
import { INITIAL_BUSES, stepBus, type Bus } from "@/lib/mockData";

export type DisplayBus = LiveFleetBus | (Bus & { live?: false });

/**
 * Combines real registered GPS buses from `useLiveBuses()` with an optional
 * client-side simulated fleet preview. Real GPS always takes priority when
 * present; simulated buses are explicitly flagged via `isSimulated`.
 */
export function useFleetPreview() {
  const realBuses = useLiveBuses(1500);
  const [simEnabled, setSimEnabled] = useState(false);
  const [simBuses, setSimBuses] = useState<Bus[]>(INITIAL_BUSES);

  useEffect(() => {
    if (!simEnabled || realBuses.length > 0) return;
    const timer = window.setInterval(() => {
      setSimBuses((prev) => prev.map(stepBus));
    }, 2000);
    return () => window.clearInterval(timer);
  }, [simEnabled, realBuses.length]);

  const isSimulated = realBuses.length === 0 && simEnabled;
  const buses: DisplayBus[] = realBuses.length > 0 ? realBuses : simEnabled ? simBuses : [];

  return {
    buses,
    realBuses,
    isSimulated,
    simEnabled,
    setSimEnabled,
  };
}
