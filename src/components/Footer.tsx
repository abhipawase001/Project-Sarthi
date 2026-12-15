import { Bus } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="border-t border-border mt-12">
      <div className="mx-auto max-w-7xl px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <Bus className="size-4 text-primary shrink-0" />
          <span>Sarthi Smart Transit · Sangamner Network</span>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link to="/live" className="hover:text-foreground transition-colors">
            Live Map
          </Link>
          <Link to="/channels" className="hover:text-foreground transition-colors">
            SMS & IVR
          </Link>
          <Link to="/driver" className="hover:text-foreground transition-colors">
            Driver
          </Link>
          <Link
            to="/portal"
            search={{ tab: "ops" }}
            className="hover:text-foreground transition-colors"
          >
            Operations
          </Link>
          <Link to="/about" className="hover:text-foreground transition-colors">
            About
          </Link>
        </div>
      </div>
    </footer>
  );
}
