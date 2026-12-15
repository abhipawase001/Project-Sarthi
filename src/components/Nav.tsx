import { useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Building2, Bus, LogOut, Menu, Radio, Smartphone, X } from "lucide-react";

type Portal = "home" | "passenger" | "driver" | "portal";

const PORTALS: Record<
  Portal,
  { name: string; tag: string; links: { to: string; label: string }[] }
> = {
  home: {
    name: "SARTHI",
    tag: "Smart Transit",
    links: [
      { to: "/", label: "Overview" },
      { to: "/live", label: "Live Map" },
      { to: "/channels", label: "SMS & Call" },
      { to: "/rewards", label: "Rewards" },
      { to: "/impact", label: "Impact" },
      { to: "/demo", label: "Demo" },
      { to: "/about", label: "About" },
    ],
  },
  passenger: {
    name: "SARTHI",
    tag: "Passenger App",
    links: [
      { to: "/live", label: "Live Map" },
      { to: "/channels", label: "SMS & Call" },
      { to: "/rewards", label: "Rewards" },
      { to: "/demo", label: "Demo" },
    ],
  },
  driver: {
    name: "SARTHI",
    tag: "Driver Cockpit",
    links: [
      { to: "/driver", label: "Cockpit" },
      { to: "/live", label: "Live Map" },
    ],
  },
  portal: {
    name: "SARTHI",
    tag: "Operations Portal",
    links: [
      { to: "/portal", label: "Operations" },
      { to: "/live", label: "Live Map" },
      { to: "/impact", label: "Impact" },
    ],
  },
};

const QUICK_APPS = [
  { to: "/live", label: "Passenger", icon: Smartphone },
  { to: "/driver", label: "Driver", icon: Bus },
  { to: "/portal", label: "Portal", icon: Building2 },
] as const;

function portalFor(path: string): Portal {
  if (path.startsWith("/live") || path.startsWith("/channels") || path.startsWith("/rewards")) {
    return "passenger";
  }
  if (path.startsWith("/driver")) return "driver";
  if (path.startsWith("/portal") || path.startsWith("/depot") || path.startsWith("/authority")) {
    return "portal";
  }
  return "home";
}

export function Nav() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const portal = portalFor(pathname);
  const p = PORTALS[portal];

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="size-9 rounded-xl bg-gradient-to-br from-primary to-eco grid place-items-center glow">
            <Bus className="size-5 text-primary-foreground" />
          </div>
          <div className="leading-tight">
            <div className="font-display font-bold text-lg">{p.name}</div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground -mt-0.5">
              {p.tag}
            </div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
          {p.links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="px-3 py-2 text-sm rounded-lg text-muted-foreground hover:text-foreground hover:bg-surface transition-colors"
              activeProps={{
                className: "px-3 py-2 text-sm rounded-lg text-foreground bg-surface font-medium",
              }}
              activeOptions={{ exact: l.to === "/" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-eco">
            <Radio className="size-3.5 animate-pulse" /> LIVE
          </div>

          <div className="hidden lg:flex items-center gap-1 p-1 rounded-xl surface border border-border">
            {QUICK_APPS.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-muted-foreground hover:text-foreground transition-colors"
                activeProps={{
                  className:
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-primary text-primary-foreground font-medium",
                }}
              >
                <Icon className="size-3.5" />
                {label}
              </Link>
            ))}
          </div>

          {portal !== "home" && (
            <Link
              to="/"
              className="hidden md:inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground transition-colors"
            >
              <LogOut className="size-3.5" /> Home
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 rounded-lg surface border border-border text-foreground hover:border-primary transition-colors"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-xl px-4 py-4 space-y-4">
          <div className="grid gap-1">
            {p.links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 text-sm rounded-xl text-muted-foreground hover:text-foreground hover:bg-surface transition-colors"
                activeProps={{
                  className:
                    "px-3 py-2.5 text-sm rounded-xl text-foreground bg-surface font-medium",
                }}
                activeOptions={{ exact: l.to === "/" }}
              >
                {l.label}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-border">
            <div className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2 px-1">
              Switch app surface
            </div>
            <div className="grid grid-cols-3 gap-2">
              {QUICK_APPS.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className="flex flex-col items-center gap-1 p-2.5 rounded-xl surface border border-border text-xs text-muted-foreground hover:text-foreground"
                  activeProps={{
                    className:
                      "flex flex-col items-center gap-1 p-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-medium",
                  }}
                >
                  <Icon className="size-4" />
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {portal !== "home" && (
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-border text-xs text-muted-foreground hover:text-foreground"
            >
              <LogOut className="size-3.5" /> Back to Overview
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
