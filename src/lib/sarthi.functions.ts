import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requestChatCompletion } from "./ai.server";
import { ROUTES, STOPS } from "./mockData";

const ChatInput = z.object({
  message: z.string().min(1).max(2000),
  language: z.enum(["en", "hi", "mr"]).default("en"),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string() }))
    .max(20)
    .default([]),
  liveContext: z.string().max(4000).optional(),
});

const LANG_NAME = {
  en: "English",
  hi: "Hindi (Devanagari)",
  mr: "Marathi (Devanagari)",
} as const;

type Lang = z.infer<typeof ChatInput>["language"];

const EMERGENCY_RE =
  /\b(sos|emergency|help me|danger|harass|accident|medical|police|112|madad|bachao)\b/i;

function buildLocalSarthiReply(message: string, lang: Lang, liveContext?: string): string {
  if (EMERGENCY_RE.test(message)) {
    if (lang === "hi") {
      return "आपातकाल में तुरंत नीचे लाल SOS बटन दबाएं या 112 पर कॉल करें। आपकी लोकेशन अथॉरिटी डैशबोर्ड पर भेज दी जाएगी।";
    }
    if (lang === "mr") {
      return "आणीबाणीसाठी लगेच लाल SOS बटण दाबा किंवा 112 वर कॉल करा. तुमचे लोकेशन थेट कंट्रोल रूमला पाठवले जाईल.";
    }
    return "In an emergency, tap the SOS button on the Live page right away and call 112. Your GPS location is sent directly to the Authority dashboard.";
  }

  const lines = (liveContext ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const lower = message.toLowerCase();
  const matchedStop = STOPS.find((s) =>
    s.name
      .toLowerCase()
      .split(/\s+/)
      .some((word) => word.length > 3 && lower.includes(word)),
  );

  const matchedRoute = (Object.keys(ROUTES) as Array<keyof typeof ROUTES>).find(
    (rid) => lower.includes(rid.toLowerCase()) || lower.includes(ROUTES[rid].name.toLowerCase()),
  );

  const relevant = lines.filter((line) => {
    if (matchedStop && line.toLowerCase().includes(matchedStop.name.toLowerCase())) return true;
    if (matchedRoute && line.toLowerCase().includes(`route ${matchedRoute.toLowerCase()}`)) {
      return true;
    }
    return false;
  });

  const picked = (relevant.length ? relevant : lines).slice(0, 2);

  if (picked.length === 0) {
    if (lang === "hi") {
      return "अभी कोई लाइव GPS बस ऑनलाइन नहीं है। लाइव मैप पर 'Preview Demo Fleet' चालू करें या SMS & Call पेज पर ETA देखें।";
    }
    if (lang === "mr") {
      return "सध्या कोणतीही लाइव GPS बस ऑनलाइन नाही. लाइव नकाशावर 'Preview Demo Fleet' सुरू करा किंवा SMS & Call पेज पहा.";
    }
    return "No live GPS buses are broadcasting right now. Enable 'Preview Demo Fleet' on the Live Map to inspect routes R1, R2, and R3, or check SMS & Call for stop ETAs.";
  }

  const summary = picked.join(" | ");
  if (lang === "hi") {
    return `लाइव जानकारी (लोकल मोड): ${summary}। अधिक विवरण के लिए मैप पर बस चुनें।`;
  }
  if (lang === "mr") {
    return `लाइव माहिती (लोकल मोड): ${summary}. अधिक माहितीसाठी नकाशावर बस निवडा.`;
  }
  return `Live update (local mode): ${summary}. Tap any bus on the map for full route and stop details.`;
}

export const askSarthi = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => ChatInput.parse(d))
  .handler(async ({ data }) => {
    const system = `You are Sarthi, a friendly multilingual assistant for a small-city bus network in Sangamner, Maharashtra, India.
- ALWAYS reply in ${LANG_NAME[data.language]}. If the user code-switches, mirror their script but stay primarily in ${LANG_NAME[data.language]}.
- Be concise (max 4 short sentences). Use simple words a first-time bus rider would understand.
- If asked about ETAs, fares, or seats, use the LIVE CONTEXT below; if data is missing, say so honestly and suggest checking the Live Tracking page.
- If a user describes danger, harassment, or emergency, instruct them to tap the red SOS button immediately and call 112.
- Never invent bus IDs, routes, or stop names that are not in the live context.

LIVE CONTEXT:\n${data.liveContext ?? "(no live data attached)"}\n`;

    const completion = await requestChatCompletion({
      messages: [
        { role: "system", content: system },
        ...data.history,
        { role: "user", content: data.message },
      ],
    });

    if (!completion) {
      return {
        reply: buildLocalSarthiReply(data.message, data.language, data.liveContext),
        mode: "local" as const,
      };
    }

    return { reply: completion.content || "…", mode: "cloud" as const };
  });
