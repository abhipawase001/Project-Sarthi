import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { parseSms, emptySession, type SmsSession } from "./sms-engine";
import { getFreshLiveFleet } from "./live-fleet.server";

const sessionSchema = z.object({
  route: z.string().max(16).nullish(),
  stopId: z.string().max(16).nullish(),
  lang: z.enum(["en", "hi", "mr"]).default("en"),
  lastBuses: z.array(z.string().max(32)).max(3).nullish(),
});

const inputSchema = z.object({
  body: z.string().max(320),
  session: sessionSchema.optional(),
});

/**
 * Simulator-facing RPC. Runs the exact same engine as the provider webhook,
 * but keeps the session on the client so no phone number is ever stored.
 */
export const smsReply = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => inputSchema.parse(data))
  .handler(async ({ data }) => {
    const session = (data.session ?? emptySession) as SmsSession;
    const buses = await getFreshLiveFleet();
    const result = parseSms(data.body, session, buses);
    return {
      reply: result.reply,
      session: result.session,
      alert: result.alert ?? null,
      chars: result.reply.length,
      parts: Math.max(1, Math.ceil(result.reply.length / 160)),
    };
  });

/** Whether a real SMS provider is wired up (drives the badge on the UI). */
export const smsProviderStatus = createServerFn({ method: "GET" }).handler(async () => {
  const twilioApiKey = process.env["TWILIO_API_KEY"];
  const gatewayKey = process.env["LOVABLE_API_KEY"];
  const twilioAuthToken = process.env["TWILIO_AUTH_TOKEN"];
  let numberAvailable: boolean | null = null;

  if (twilioApiKey && gatewayKey) {
    try {
      const response = await fetch(
        "https://connector-gateway.lovable.dev/twilio/IncomingPhoneNumbers.json?PageSize=1",
        {
          headers: {
            Authorization: `Bearer ${gatewayKey}`,
            "X-Connection-Api-Key": twilioApiKey,
          },
        },
      );
      if (response.ok) {
        const result = (await response.json()) as { incoming_phone_numbers?: unknown[] };
        numberAvailable = (result.incoming_phone_numbers?.length ?? 0) > 0;
      }
    } catch {
      numberAvailable = null;
    }
  }

  return {
    connected: Boolean(twilioApiKey),
    signatureVerificationReady: Boolean(twilioAuthToken),
    numberAvailable,
    live: Boolean(twilioApiKey && twilioAuthToken && numberAvailable),
  };
});
