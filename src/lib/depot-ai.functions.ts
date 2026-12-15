import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requestChatCompletion } from "./ai.server";

/* ---------- Roster generator ---------- */
const RosterInput = z.object({
  date: z.string(),
  buses: z.array(
    z.object({ reg_no: z.string(), route: z.string().nullable(), status: z.string() }),
  ),
  drivers: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      role: z.string(),
      status: z.string(),
      rating: z.number(),
    }),
  ),
  notes: z.string().optional(),
});

function buildLocalRoster(data: z.infer<typeof RosterInput>) {
  const activeBuses = data.buses.filter((b) => b.status !== "maintenance");
  const sortedDrivers = data.drivers
    .filter((d) => d.role === "driver" && d.status !== "inactive")
    .sort((a, b) => b.rating - a.rating);
  const conductors = data.drivers.filter(
    (d) => d.role === "conductor" && d.status !== "inactive",
  );

  const roster = activeBuses.slice(0, sortedDrivers.length).map((bus, index) => {
    const driver = sortedDrivers[index];
    const conductor = conductors[index % Math.max(1, conductors.length)];
    return {
      bus_reg: bus.reg_no,
      driver_id: driver.id,
      conductor_id: conductor?.id ?? driver.id,
      route: bus.route ?? "R1",
      shift_start: index % 2 === 0 ? "06:00" : "14:00",
      shift_end: index % 2 === 0 ? "14:00" : "22:00",
    };
  });

  return {
    roster,
    reasoning: `Local scheduler matched ${roster.length} active buses to top-rated available crew for ${data.date}.`,
    mode: "local" as const,
  };
}

export const generateRoster = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => RosterInput.parse(d))
  .handler(async ({ data }) => {
    const sys = `You are the depot scheduling AI for a small Indian city bus operation. Assign EXACTLY ONE driver and ONE conductor per active bus (skip buses with status='maintenance'). Rules:
- A driver appears at most once for the date.
- Prefer drivers with rating >= 4.5 for morning peak (6:00-10:00).
- Output strict JSON only, no prose.`;
    const user = `Date: ${data.date}
BUSES: ${JSON.stringify(data.buses)}
CREW:  ${JSON.stringify(data.drivers)}
NOTES: ${data.notes ?? "(none)"}

Return JSON: { "roster": [ { "bus_reg":"...", "driver_id":"uuid", "conductor_id":"uuid", "route":"R1", "shift_start":"06:00", "shift_end":"14:00" } ], "reasoning": "1-2 short lines" }`;

    const completion = await requestChatCompletion({
      messages: [
        { role: "system", content: sys },
        { role: "user", content: user },
      ],
      jsonMode: true,
    });

    if (!completion) return buildLocalRoster(data);

    try {
      return JSON.parse(completion.content || "{}");
    } catch {
      return { roster: [], reasoning: "AI returned malformed JSON." };
    }
  });

/* ---------- NL command parser ---------- */
const CmdInput = z.object({ text: z.string().min(1).max(400) });

function parseLocalDepotCommand(text: string) {
  const busMatch = text.match(/MH\d{2}-[A-Z]{1,3}-\d{3,4}/i);
  const busReg = busMatch?.[0]?.toUpperCase();
  const lower = text.toLowerCase();

  if (lower.includes("idle") || lower.includes("free driver")) {
    return {
      action: "query",
      args: { what: "idle_drivers" },
      speak: "Checking idle drivers in crew list.",
    };
  }
  if (lower.includes("roster") || lower.includes("schedule today")) {
    return {
      action: "query",
      args: { what: "today_roster" },
      speak: "Showing today's roster summary.",
    };
  }
  if (lower.includes("overdue") || lower.includes("service due")) {
    return {
      action: "query",
      args: { what: "overdue_service" },
      speak: "Checking buses overdue for service.",
    };
  }
  if (lower.includes("health") || lower.includes("low health")) {
    return {
      action: "query",
      args: { what: "low_health_buses" },
      speak: "Checking buses with low health score.",
    };
  }
  if (busReg && (lower.includes("maintenance") || lower.includes("repair"))) {
    return {
      action: "set_bus_status",
      args: { bus_reg: busReg, status: "maintenance" },
      speak: `Marked ${busReg} as maintenance.`,
    };
  }
  if (busReg && (lower.includes("reserve") || lower.includes("standby"))) {
    return {
      action: "set_bus_status",
      args: { bus_reg: busReg, status: "reserve" },
      speak: `Moved ${busReg} to reserve status.`,
    };
  }
  if (busReg && (lower.includes("active") || lower.includes("resume"))) {
    return {
      action: "set_bus_status",
      args: { bus_reg: busReg, status: "active" },
      speak: `Marked ${busReg} as active.`,
    };
  }
  const fuelMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:l|liters?|litres?)/i);
  if (busReg && fuelMatch) {
    const liters = Number(fuelMatch[1]);
    return {
      action: "log_fuel",
      args: { bus_reg: busReg, liters },
      speak: `Logged ${liters} L fuel for ${busReg}.`,
    };
  }

  return {
    action: "unknown",
    args: {},
    speak:
      "Local parser couldn't match a command. Try: 'show idle drivers', 'mark MH17-AB-1023 maintenance', or 'log 40L fuel for MH17-AB-1023'.",
  };
}

export const depotCommand = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => CmdInput.parse(d))
  .handler(async ({ data }) => {
    const sys = `You parse depot supervisor commands into structured actions. Available actions:
- assign_driver { driver_name, bus_reg, shift_start?, shift_end? }
- set_bus_status { bus_reg, status: "active"|"maintenance"|"reserve" }
- log_fuel       { bus_reg, liters, cost? }
- schedule_service { bus_reg, kind, when? }
- query          { what: "idle_drivers"|"today_roster"|"overdue_service"|"low_health_buses" }
Reply ONLY with JSON: { "action":"...", "args":{...}, "speak":"short confirmation in English" }`;

    const completion = await requestChatCompletion({
      messages: [
        { role: "system", content: sys },
        { role: "user", content: data.text },
      ],
      jsonMode: true,
    });

    if (!completion) return parseLocalDepotCommand(data.text);

    try {
      return JSON.parse(completion.content || "{}");
    } catch {
      return { action: "unknown", args: {}, speak: "Sorry, I couldn't parse that command." };
    }
  });
