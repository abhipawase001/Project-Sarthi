import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { detectAnomalies } from "./anomaly";
import type { Bus } from "./mockData";

const baseBus = (overrides: Partial<Bus>): Bus => ({
  id: "MH17-TEST-01",
  route: "R1",
  routeName: "Depot ↔ Malpani",
  driver: "Test Driver",
  lat: 19.57,
  lng: 74.22,
  speed: 30,
  heading: 90,
  occupancy: "medium",
  seatsAvailable: 14,
  seatsTotal: 42,
  status: "on-time",
  nextStop: "Market Yard",
  etaMin: 4,
  ...overrides,
});

describe("anomaly detector", () => {
  it("flags overspeeding buses above 55 km/h", () => {
    const anomalies = detectAnomalies([baseBus({ id: "MH17-FAST-01", speed: 68 })]);
    assert.equal(anomalies.length, 1);
    assert.equal(anomalies[0]?.type, "overspeed");
    assert.equal(anomalies[0]?.busId, "MH17-FAST-01");
  });

  it("flags bus bunching when two buses on the same route are within 400m", () => {
    const anomalies = detectAnomalies([
      baseBus({ id: "MH17-B1", lat: 19.57, lng: 74.22 }),
      baseBus({ id: "MH17-B2", lat: 19.5705, lng: 74.2205 }),
    ]);
    const bunch = anomalies.find((a) => a.type === "bunching");
    assert.ok(bunch);
    assert.equal(bunch.severity, "medium");
  });
});
