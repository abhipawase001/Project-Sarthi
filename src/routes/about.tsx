import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import {
  Bus,
  Cpu,
  Globe2,
  Languages,
  Leaf,
  MessageSquare,
  Radio,
  ShieldAlert,
  Smartphone,
  Trophy,
  type LucideIcon,
} from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Sarthi — Built for Bharat" },
      {
        name: "description",
        content:
          "Why Sarthi: a multilingual, low-bandwidth, AI-powered public transit platform built for tier-2 and tier-3 Indian cities.",
      },
      { property: "og:title", content: "About Sarthi — Built for Bharat" },
      {
        property: "og:description",
        content:
          "Multilingual AI Sarthi, real-time GPS, women-safety SOS, eco-rewards and SMS/IVR/WhatsApp inclusion — engineered for the Indian subcontinent.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <div className="flex-1 mx-auto max-w-5xl w-full px-6 py-10 space-y-10">
        <header className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full surface-2 border border-border text-xs font-mono text-eco">
            <Trophy className="size-3.5" /> SIH 2025 · Built for Bharat
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold">
            Public transit, <span className="text-primary">re-engineered</span> for small-city
            India.
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Sarthi is a multilingual, AI-powered, low-bandwidth transit platform for the 4,000+
            Indian cities that don&apos;t have an app-based bus system. One platform, unified
            surfaces, three languages, zero commuters left behind.
          </p>
        </header>

        <section className="grid md:grid-cols-3 gap-4">
          <Stat label="Languages" value="3" sub="EN · हिंदी · मराठी" icon={Languages} />
          <Stat
            label="Tap-to-help SOS"
            value="<2s"
            sub="Realtime to Authority"
            icon={ShieldAlert}
          />
          <Stat
            label="Works on 2G"
            value="✓"
            sub="SMS · IVR · WhatsApp fallback"
            icon={Smartphone}
          />
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold mb-4">Core Platform Modules</h2>
          <div className="grid md:grid-cols-2 gap-3">
            <Feature
              icon={Radio}
              title="Realtime GPS pipeline"
              body="Driver app pushes verified GPS pings with offline retry → passengers and Authority see updates with strict 60s freshness validation."
            />
            <Feature
              icon={MessageSquare}
              title="Sarthi AI (Hindi · Marathi · English)"
              body="Multilingual voice + chat assistant grounded in live bus telemetry, with deterministic local fallback when offline."
            />
            <Feature
              icon={ShieldAlert}
              title="Commuter Safety & SOS"
              body="One-tap SOS with geolocation and optional bus ID alerts the Authority dashboard immediately."
            />
            <Feature
              icon={Leaf}
              title="Verifiable eco-rewards"
              body="Commuters earn eco-points for CO₂ saved and redeem partner vouchers across local businesses."
            />
            <Feature
              icon={Globe2}
              title="Multi-channel inclusion"
              body="Feature-phone access via SMS shortcodes and toll-free multilingual IVR powered by the exact same live-fleet engine."
            />
            <Feature
              icon={Cpu}
              title="Unified Depot & Authority Portal"
              body="Live ridership forecasts, anomaly detection, AI-assisted rosters, fuel receipts, and fleet maintenance tracking."
            />
          </div>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold mb-4">
            Platform Capabilities &amp; Architecture
          </h2>
          <div className="surface border border-border rounded-2xl divide-y divide-border text-sm">
            <Row
              k="Telemetry Integrity"
              v="Shared fresh-GPS validation across Passenger Map, SMS, and IVR endpoints"
            />
            <Row
              k="Inclusive Access"
              v="Native web/Android apps plus 160-char SMS & 3-language IVR voice line"
            />
            <Row
              k="Security & Privacy"
              v="Row-level access policies, HMAC-verified Twilio webhooks, and salted phone hashes"
            />
            <Row
              k="Operations AI"
              v="Natural-language depot command bar, automated roster generation, and anomaly triage"
            />
            <Row
              k="Deployability"
              v="TanStack Start + Cloudflare/Nitro SSR + Capacitor Android shells from one codebase"
            />
          </div>
        </section>

        <section className="text-center py-4">
          <Link
            to="/live"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold glow hover:opacity-95 transition"
          >
            <Bus className="size-4" /> Open Live Tracking
          </Link>
        </section>
      </div>
      <Footer />
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
  icon: Icon,
}: {
  label: string;
  value: string;
  sub: string;
  icon: LucideIcon;
}) {
  return (
    <div className="surface border border-border rounded-2xl p-5">
      <Icon className="size-5 text-primary mb-2" />
      <div className="font-display text-3xl font-bold">{value}</div>
      <div className="text-xs uppercase tracking-widest text-muted-foreground mt-1">{label}</div>
      <div className="text-xs text-eco mt-1">{sub}</div>
    </div>
  );
}

function Feature({ icon: Icon, title, body }: { icon: LucideIcon; title: string; body: string }) {
  return (
    <div className="surface border border-border rounded-2xl p-5">
      <div className="size-9 rounded-lg bg-primary/15 text-primary grid place-items-center mb-3">
        <Icon className="size-4" />
      </div>
      <div className="font-display font-semibold">{title}</div>
      <p className="text-sm text-muted-foreground mt-1">{body}</p>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center gap-1 p-4">
      <div className="md:w-48 font-semibold text-primary">{k}</div>
      <div className="flex-1 text-muted-foreground">{v}</div>
    </div>
  );
}
