import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requestChatCompletion } from "./ai.server";

const Input = z.object({
  type: z.string(),
  busId: z.string(),
  message: z.string(),
  severity: z.string(),
});

const LOCAL_EXPLANATIONS: Record<string, { cause: string; action: string }> = {
  bunching: {
    cause: "Two buses on the same corridor caught consecutive market signals and converged.",
    action: "Hold the trailing bus for 3 minutes at the next major stand to restore headway.",
  },
  traffic_jam: {
    cause: "Heavy local congestion near junction/market corridor slowing movement below 5 km/h.",
    action:
      "Alert downstream stops via SMS/IVR and check if a reserve bus should cover the next trip.",
  },
  overspeed: {
    cause: "Driver is compensating for earlier delay on an open highway stretch.",
    action: "Send a speed advisory to the driver and monitor the next 2 GPS pings.",
  },
  long_idle: {
    cause:
      "Bus stationary for over 5 minutes — possible unscheduled halt, breakdown, or shift break.",
    action: "Call the assigned driver to confirm vehicle health and dispatch relief if stalled.",
  },
  ghost_bus: {
    cause:
      "GPS telemetry dropped in a low-coverage patch or phone battery/location permission paused.",
    action: "Contact driver via phone and switch passenger ETAs to the next scheduled bus.",
  },
  route_deviation: {
    cause: "Vehicle left the planned polyline, likely due to local roadwork or diversion.",
    action: "Confirm the detour with the driver and notify affected stop commuters.",
  },
};

export const explainAnomaly = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    const prompt = `You are an Indian city bus operations expert. A live anomaly was detected:
- Type: ${data.type}
- Bus: ${data.busId}
- Severity: ${data.severity}
- Detail: ${data.message}

Reply with EXACTLY two short lines:
LIKELY CAUSE: <one line, plain English, India-context (traffic, festival, market, school, breakdown)>
ACTION: <one concrete action the depot supervisor should take in the next 5 minutes>`;

    const completion = await requestChatCompletion({
      messages: [{ role: "user", content: prompt }],
    });

    if (!completion) {
      const fallback = LOCAL_EXPLANATIONS[data.type] ?? {
        cause: `Operational irregularity detected for ${data.busId}: ${data.message}`,
        action: "Verify telemetry with the assigned driver and keep a reserve bus on standby.",
      };
      return {
        explanation: `LIKELY CAUSE: ${fallback.cause}\nACTION: ${fallback.action}`,
        mode: "local" as const,
      };
    }

    return { explanation: completion.content || "—", mode: "cloud" as const };
  });
