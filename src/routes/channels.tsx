import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Check, Copy, Send, Smartphone, type LucideIcon } from "lucide-react";
import { smsProviderStatus, smsReply } from "@/lib/sms.functions";
import { emptySession, type SmsSession } from "@/lib/sms-engine";
import { SmsEtaConsole } from "@/components/SmsEtaConsole";
import { IvrConsole } from "@/components/IvrConsole";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/channels")({
  head: () => ({
    meta: [
      { title: "SMS Bus ETA · WhatsApp · IVR — Sarthi" },
      {
        name: "description",
        content:
          "Get live bus ETAs over plain SMS: pick a route and stop, get the next 3 buses. Plus WhatsApp bot and IVR for feature-phone users.",
      },
      { property: "og:title", content: "SMS Bus ETA — Sarthi" },
      {
        property: "og:description",
        content:
          "Route + stop over SMS returns the next 3 buses with arrival time and seats. No smartphone, no data needed.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChannelsPage,
});

type Msg = { from: "user" | "bot"; text: string };

function ChannelsPage() {
  return (
    <div className="min-h-screen">
      <Nav />
      <div className="mx-auto max-w-7xl px-6 py-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">SMS Bus ETA · WhatsApp · IVR</h1>
          <p className="text-sm text-muted-foreground max-w-2xl">
            40% of tier-2 commuters don&apos;t have smartphones. Sarthi reaches them on whatever
            phone they own — pick a route and stop below and get the exact SMS a feature phone
            receives.
          </p>
        </div>

        <TwilioSetup />

        <SmsEtaConsole />

        <div className="grid lg:grid-cols-2 gap-4">
          <ChatBox
            title="Message simulator · shared live ETAs"
            subtitle="Uses the same registered buses and fresh GPS rules as SMS"
            icon={Smartphone}
            placeholder="ETA R1 MARKET"
          />
          <IvrConsole />
        </div>

        <div className="surface border border-border rounded-2xl p-6">
          <h2 className="font-display text-xl font-bold mb-3">How the inclusion stack works</h2>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div className="surface-2 rounded-xl p-4 border border-border">
              <div className="text-primary font-mono text-xs uppercase tracking-widest">
                1 · Channel Gateway
              </div>
              <p className="mt-2 text-muted-foreground">
                Twilio + Exotel + Meta Cloud API normalize every channel into one webhook.
              </p>
            </div>
            <div className="surface-2 rounded-xl p-4 border border-border">
              <div className="text-primary font-mono text-xs uppercase tracking-widest">
                2 · NLU Router
              </div>
              <p className="mt-2 text-muted-foreground">
                Hindi/Marathi/English keyword + intent classifier (FastText) routes to the right
                service.
              </p>
            </div>
            <div className="surface-2 rounded-xl p-4 border border-border">
              <div className="text-primary font-mono text-xs uppercase tracking-widest">
                3 · Live Transit API
              </div>
              <p className="mt-2 text-muted-foreground">
                Same ETA/seat data that powers the app — formatted for 160-char SMS or voice
                playback.
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

function TwilioSetup() {
  const getStatus = useServerFn(smsProviderStatus);
  const [status, setStatus] = useState<Awaited<ReturnType<typeof getStatus>> | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [origin, setOrigin] = useState("https://project-sarthi.lovable.app");

  useEffect(() => {
    if (typeof window !== "undefined") setOrigin(window.location.origin);
    let active = true;
    void getStatus()
      .then((result) => {
        if (active) setStatus(result);
      })
      .catch(() => {
        if (active) setStatus(null);
      });
    return () => {
      active = false;
    };
  }, [getStatus]);

  const smsUrl = `${origin}/api/public/sms`;
  const voiceUrl = `${origin}/api/public/ivr?format=twiml`;

  async function copy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      toast.success(`${label} copied`);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
      toast.error("Could not copy to clipboard");
    }
  }

  return (
    <section
      className="surface border border-border rounded-2xl p-4 space-y-4"
      aria-labelledby="twilio-setup-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="twilio-setup-title" className="font-display text-lg font-semibold">
            Real phone replies
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Incoming texts receive live ETA replies; calls use the live multilingual menu.
          </p>
        </div>
        <div className="text-sm" role="status" aria-live="polite">
          {status?.live ? (
            <span className="inline-flex items-center gap-2 text-eco">
              <Check className="size-4" /> Number and reply verification ready
            </span>
          ) : status?.connected ? (
            <span className="text-warn">
              {status.numberAvailable === false
                ? "Twilio is connected, but this account has no phone number yet."
                : status.signatureVerificationReady
                  ? "Reply checks are ready; waiting for a Twilio phone number."
                  : "Twilio is connected; secure reply verification is not configured."}
            </span>
          ) : (
            <span className="text-muted-foreground">
              Simulator ready · add Twilio keys in .env for live carrier routing
            </span>
          )}
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {[
          ["SMS message URL", smsUrl],
          ["Voice call URL", voiceUrl],
        ].map(([label, url]) => (
          <div
            key={label}
            className="flex min-w-0 items-center gap-2 rounded-xl border border-border p-3"
          >
            <div className="min-w-0 flex-1">
              <div className="text-xs text-muted-foreground">{label}</div>
              <code className="mt-1 block break-all text-xs">{url}</code>
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={`Copy ${label}`}
              title={copied === label ? "Copied" : `Copy ${label}`}
              onClick={() => void copy(label, url)}
            >
              {copied === label ? <Check /> : <Copy />}
            </Button>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Set these as the incoming SMS and Voice URLs for your Twilio number after one is active. The
        app checks Twilio signatures before saving phone sessions.
      </p>
    </section>
  );
}

function ChatBox({
  title,
  subtitle,
  icon: Icon,
  placeholder,
}: {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  placeholder: string;
}) {
  const sendReply = useServerFn(smsReply);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      from: "bot",
      text: "Try: ETA R1 MARKET. Replies use registered buses with a fresh GPS location.",
    },
  ]);
  const [session, setSession] = useState<SmsSession>(emptySession);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async () => {
    if (!input.trim()) return;
    const body = input;
    setMsgs((m) => [...m, { from: "user", text: body }]);
    setInput("");
    setBusy(true);
    try {
      const result = await sendReply({ data: { body, session } });
      setSession(result.session as SmsSession);
      setMsgs((m) => [...m, { from: "bot", text: result.reply }]);
    } catch {
      setMsgs((m) => [
        ...m,
        { from: "bot", text: "Live arrival service is unavailable right now." },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="surface border border-border rounded-2xl overflow-hidden flex flex-col h-[520px]">
      <div className="p-4 border-b border-border flex items-center gap-3">
        <div className="size-9 rounded-lg bg-primary/15 grid place-items-center text-primary">
          <Icon className="size-4" />
        </div>
        <div>
          <div className="font-display font-semibold text-sm">{title}</div>
          <div className="text-[11px] text-muted-foreground">{subtitle}</div>
        </div>
      </div>
      <div className="flex-1 p-4 space-y-2 overflow-y-auto">
        {msgs.map((m, i) => (
          <div
            key={i}
            className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm whitespace-pre-line ${
              m.from === "user"
                ? "ml-auto bg-primary text-primary-foreground"
                : "surface-2 border border-border"
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>
      <div className="p-3 border-t border-border flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && void send()}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 rounded-lg surface-2 border border-border outline-none text-sm focus:border-primary"
        />
        <button
          type="button"
          onClick={() => void send()}
          disabled={busy}
          aria-label="Send message"
          className="px-3 rounded-lg bg-primary text-primary-foreground disabled:opacity-50"
        >
          <Send className="size-4" />
        </button>
      </div>
      <Footer />
    </div>
  );
}
