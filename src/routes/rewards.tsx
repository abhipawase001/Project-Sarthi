import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { LEADERBOARD } from "@/lib/mockData";
import {
  Award,
  Bus,
  Check,
  Copy,
  Gift,
  Leaf,
  RotateCcw,
  Share2,
  Sparkles,
  Ticket,
  TreePine,
  Trophy,
} from "lucide-react";
import { motion } from "framer-motion";

export const Route = createFileRoute("/rewards")({
  head: () => ({
    meta: [
      { title: "Eco Rewards — Sarthi" },
      {
        name: "description",
        content: "Earn points for every kg of CO₂ saved. Redeem at local partners.",
      },
    ],
  }),
  component: RewardsPage,
});

const WALLET_KEY = "sarthi.ecoWallet.v1";

const PERKS = [
  { name: "₹50 Amul voucher", codePrefix: "AMUL", cost: 800, partner: "Amul" },
  { name: "Free chai at MSRTC stand", codePrefix: "CHAI", cost: 250, partner: "MSRTC" },
  { name: "20% off BookMyShow", codePrefix: "BMS20", cost: 1500, partner: "BMS" },
  {
    name: "Plant a tree in your name",
    codePrefix: "TREE",
    cost: 2000,
    partner: "Sankalp Foundation",
  },
  { name: "Sarthi T-shirt", codePrefix: "TEE", cost: 3500, partner: "Sarthi" },
  { name: "Monthly bus pass", codePrefix: "PASS", cost: 5000, partner: "City Transport" },
];

const INITIAL_CHALLENGES = [
  {
    id: "green-commuter",
    name: "Green Commuter",
    desc: "Take the bus 5 days in a row",
    reward: 300,
    progress: 80,
    claimed: false,
  },
  {
    id: "off-peak",
    name: "Off-Peak Hero",
    desc: "10 rides during off-peak hours",
    reward: 200,
    progress: 100,
    claimed: false,
  },
  {
    id: "first-timer",
    name: "First Timer",
    desc: "Refer a friend who rides 3x",
    reward: 500,
    progress: 33,
    claimed: false,
  },
];

interface Voucher {
  id: string;
  name: string;
  partner: string;
  code: string;
  cost: number;
  redeemedAt: string;
}

interface WalletState {
  points: number;
  trips: number;
  co2: number;
  referralClaimed: boolean;
  claimedChallenges: string[];
  vouchers: Voucher[];
}

const DEFAULT_YOU = LEADERBOARD.find((l) => l.name === "You") ?? {
  rank: 6,
  name: "You",
  trips: 73,
  co2: 43,
  points: 2190,
};

const DEFAULT_WALLET: WalletState = {
  points: DEFAULT_YOU.points,
  trips: DEFAULT_YOU.trips,
  co2: DEFAULT_YOU.co2,
  referralClaimed: false,
  claimedChallenges: [],
  vouchers: [],
};

function RewardsPage() {
  const [wallet, setWallet] = useState<WalletState>(DEFAULT_WALLET);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(WALLET_KEY);
      if (saved) setWallet({ ...DEFAULT_WALLET, ...(JSON.parse(saved) as Partial<WalletState>) });
    } catch {
      /* ignore corrupt storage */
    }
  }, []);

  const updateWallet = (updater: (prev: WalletState) => WalletState) => {
    setWallet((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(WALLET_KEY, JSON.stringify(next));
      } catch {
        /* ignore quota errors */
      }
      return next;
    });
  };

  const leaderboard = useMemo(() => {
    const others = LEADERBOARD.filter((entry) => entry.name !== "You").map((entry) => ({
      ...entry,
    }));
    const combined = [
      ...others,
      { rank: 0, name: "You", trips: wallet.trips, co2: wallet.co2, points: wallet.points },
    ].sort((a, b) => b.points - a.points);
    return combined.map((entry, idx) => ({ ...entry, rank: idx + 1 }));
  }, [wallet.points, wallet.trips, wallet.co2]);

  const youRow = leaderboard.find((u) => u.name === "You")!;
  const aboveYou = leaderboard.find((u) => u.rank === youRow.rank - 1);
  const treesEquivalent = Math.max(1, Math.round(wallet.co2 / 14));

  function logRide() {
    updateWallet((prev) => ({
      ...prev,
      points: prev.points + 30,
      trips: prev.trips + 1,
      co2: Math.round((prev.co2 + 0.6) * 10) / 10,
    }));
    toast.success("Ride logged! +30 eco-points and 0.6 kg CO₂ saved.");
  }

  async function inviteFriend() {
    const url = typeof window !== "undefined" ? `${window.location.origin}/?ref=sarthi-eco` : "";
    try {
      if (url && navigator.clipboard) await navigator.clipboard.writeText(url);
    } catch {
      /* clipboard optional */
    }
    if (!wallet.referralClaimed) {
      updateWallet((prev) => ({
        ...prev,
        points: prev.points + 500,
        referralClaimed: true,
        claimedChallenges: prev.claimedChallenges.includes("first-timer")
          ? prev.claimedChallenges
          : [...prev.claimedChallenges, "first-timer"],
      }));
      toast.success("Referral link copied! +500 demo bonus points added.");
    } else {
      toast.info("Referral link copied to clipboard.");
    }
  }

  function redeemPerk(perk: (typeof PERKS)[number]) {
    if (wallet.points < perk.cost) {
      toast.error(`Need ${perk.cost - wallet.points} more points to unlock ${perk.name}.`);
      return;
    }
    const code = `SARTHI-${perk.codePrefix}-${Math.floor(1000 + Math.random() * 9000)}`;
    const voucher: Voucher = {
      id: crypto.randomUUID(),
      name: perk.name,
      partner: perk.partner,
      code,
      cost: perk.cost,
      redeemedAt: new Date().toLocaleTimeString(),
    };
    updateWallet((prev) => ({
      ...prev,
      points: prev.points - perk.cost,
      vouchers: [voucher, ...prev.vouchers].slice(0, 8),
    }));
    toast.success(`Redeemed ${perk.name}! Code: ${code}`);
  }

  function claimChallenge(c: (typeof INITIAL_CHALLENGES)[number]) {
    if (wallet.claimedChallenges.includes(c.id)) return;
    updateWallet((prev) => ({
      ...prev,
      points: prev.points + c.reward,
      claimedChallenges: [...prev.claimedChallenges, c.id],
    }));
    toast.success(`Challenge claimed! +${c.reward} eco-points.`);
  }

  async function copyVoucher(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success(`Copied ${code}`);
      window.setTimeout(() => setCopiedCode(null), 1500);
    } catch {
      toast.error("Could not copy voucher code");
    }
  }

  function resetWallet() {
    localStorage.removeItem(WALLET_KEY);
    setWallet(DEFAULT_WALLET);
    toast.info("Demo eco-wallet reset to starting balance.");
  }

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="mx-auto max-w-7xl px-6 py-6 space-y-6">
        {/* Hero card */}
        <div className="relative overflow-hidden rounded-3xl p-8 md:p-10 surface border border-border">
          <div className="absolute -top-24 -right-24 size-72 rounded-full bg-eco/20 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 size-72 rounded-full bg-primary/20 blur-3xl" />
          <div className="relative grid md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-xs font-mono uppercase tracking-widest text-eco flex items-center gap-2">
                  <Leaf className="size-3.5" /> Your Eco Wallet · Interactive Demo
                </div>
                <button
                  type="button"
                  onClick={resetWallet}
                  className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                >
                  <RotateCcw className="size-3" /> Reset wallet
                </button>
              </div>
              <div className="mt-3 flex items-baseline gap-3">
                <div className="font-display text-6xl font-bold text-eco tabular-nums">
                  {wallet.points.toLocaleString()}
                </div>
                <div className="text-muted-foreground">pts</div>
              </div>
              <p className="text-muted-foreground mt-2">
                You&apos;ve saved{" "}
                <span className="text-eco font-semibold">{wallet.co2} kg of CO₂</span> across{" "}
                <span className="font-semibold">{wallet.trips} trips</span> — that&apos;s{" "}
                <span className="text-eco">{treesEquivalent} trees worth</span> of carbon.
              </p>
              <div className="mt-6 flex gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={logRide}
                  className="px-5 py-2.5 rounded-xl bg-eco text-eco-foreground font-semibold flex items-center gap-2 glow-eco hover:opacity-95 transition"
                >
                  <Bus className="size-4" /> Log a bus ride (+30 pts)
                </button>
                <a
                  href="#perks-marketplace"
                  className="px-5 py-2.5 rounded-xl surface-2 border border-border font-semibold flex items-center gap-2 hover:border-primary transition-colors"
                >
                  <Gift className="size-4" /> Browse perks
                </a>
                <button
                  type="button"
                  onClick={() => void inviteFriend()}
                  className="px-5 py-2.5 rounded-xl surface-2 border border-border font-semibold flex items-center gap-2 hover:border-eco transition-colors"
                >
                  <Share2 className="size-4" />
                  {wallet.referralClaimed ? "Copy referral link" : "Invite a friend (+500 pts)"}
                </button>
              </div>
            </div>
            <div className="surface-2 rounded-2xl p-6 border border-border text-center">
              <Trophy className="size-10 text-accent mx-auto" />
              <div className="mt-3 font-display text-3xl font-bold">#{youRow.rank}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest">
                City rank
              </div>
              <div className="text-xs text-muted-foreground mt-2">
                {aboveYou
                  ? `${Math.max(1, aboveYou.points - wallet.points + 1)} pts to overtake ${aboveYou.name}`
                  : "Top commuter in Sangamner!"}
              </div>
            </div>
          </div>
        </div>

        {/* Redeemed vouchers */}
        {wallet.vouchers.length > 0 && (
          <div className="surface border border-eco/40 rounded-2xl p-5">
            <h2 className="font-display text-lg font-bold mb-3 flex items-center gap-2">
              <Ticket className="size-5 text-eco" /> My Redeemed Vouchers
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {wallet.vouchers.map((v) => (
                <div
                  key={v.id}
                  className="surface-2 border border-border rounded-xl p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{v.name}</div>
                    <div className="font-mono text-xs text-eco mt-0.5">{v.code}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void copyVoucher(v.code)}
                    aria-label={`Copy voucher ${v.code}`}
                    className="p-2 rounded-lg surface border border-border hover:border-primary shrink-0"
                  >
                    {copiedCode === v.code ? (
                      <Check className="size-4 text-eco" />
                    ) : (
                      <Copy className="size-4" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Challenges */}
        <div>
          <h2 className="font-display text-2xl font-bold mb-3 flex items-center gap-2">
            <Sparkles className="size-5 text-accent" /> Active Challenges
          </h2>
          <div className="grid md:grid-cols-3 gap-3">
            {INITIAL_CHALLENGES.map((c, i) => {
              const claimed = wallet.claimedChallenges.includes(c.id);
              const progress =
                c.id === "green-commuter"
                  ? Math.min(100, c.progress + (wallet.trips - DEFAULT_YOU.trips) * 20)
                  : c.id === "first-timer" && wallet.referralClaimed
                    ? 100
                    : c.progress;
              const ready = progress >= 100 && !claimed;

              return (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="surface border border-border rounded-2xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="font-display font-semibold">{c.name}</div>
                      <div className="text-xs text-eco font-mono">+{c.reward} pts</div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{c.desc}</p>
                    <div className="mt-4 h-1.5 rounded-full bg-surface-2 overflow-hidden">
                      <div
                        className="h-full bg-eco transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="text-[10px] font-mono text-muted-foreground">
                      {progress}% complete
                    </div>
                    {claimed ? (
                      <span className="text-[11px] font-mono text-eco">Claimed ✓</span>
                    ) : ready ? (
                      <button
                        type="button"
                        onClick={() => claimChallenge(c)}
                        className="text-xs px-2.5 py-1 rounded-lg bg-eco text-eco-foreground font-semibold"
                      >
                        Claim +{c.reward}
                      </button>
                    ) : null}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div id="perks-marketplace" className="grid lg:grid-cols-[1fr_400px] gap-4">
          {/* Perks marketplace */}
          <div className="surface border border-border rounded-2xl p-5">
            <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-2">
              <Gift className="size-5 text-primary" /> Reward Marketplace
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {PERKS.map((p) => (
                <div
                  key={p.name}
                  className="surface-2 border border-border rounded-xl p-4 hover:border-primary/60 transition"
                >
                  <div className="text-xs text-muted-foreground">{p.partner}</div>
                  <div className="font-display font-semibold mt-1">{p.name}</div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-eco font-mono text-sm">{p.cost} pts</span>
                    <button
                      type="button"
                      disabled={wallet.points < p.cost}
                      onClick={() => redeemPerk(p)}
                      className="px-3 py-1.5 rounded-lg text-xs bg-primary text-primary-foreground font-semibold disabled:opacity-40 hover:opacity-90 transition"
                    >
                      {wallet.points >= p.cost ? "Redeem" : "Locked"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Leaderboard */}
          <div className="surface border border-border rounded-2xl p-5">
            <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-2">
              <Award className="size-5 text-accent" /> City Leaderboard
            </h2>
            <ul className="space-y-1">
              {leaderboard.map((u) => (
                <li
                  key={u.name}
                  className={`flex items-center gap-3 p-2.5 rounded-xl ${
                    u.name === "You" ? "bg-primary/10 border border-primary/30" : ""
                  }`}
                >
                  <div
                    className={`size-8 rounded-lg grid place-items-center font-mono text-sm font-bold ${
                      u.rank === 1
                        ? "bg-accent text-accent-foreground"
                        : u.rank <= 3
                          ? "bg-primary/20 text-primary"
                          : "surface-2 text-muted-foreground"
                    }`}
                  >
                    {u.rank}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold">{u.name}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {u.trips} trips · {u.co2} kg CO₂
                    </div>
                  </div>
                  <div className="text-eco font-mono text-sm">{u.points.toLocaleString()}</div>
                </li>
              ))}
            </ul>
            <div className="mt-4 surface-2 rounded-xl p-3 text-xs text-muted-foreground flex gap-2 items-center">
              <TreePine className="size-4 text-eco" /> City total: 1,240 kg CO₂ avoided this week.
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
