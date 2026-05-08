import { createFileRoute, Link } from "@tanstack/react-router";
import { SignInButton, SignUpButton, useUser } from "@clerk/clerk-react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Eye,
  MapPin,
  Activity,
  ShieldCheck,
  Users,
  Zap,
  Star,
} from "lucide-react";
import { CATEGORIES } from "@/lib/categories";

export const Route = createFileRoute("/")(({
  head: () => ({
    meta: [
      { title: "CivicEye — Smart Civic Issue Reporting" },
      { name: "description", content: "Geo-tagged reporting for potholes, garbage, water leakage and broken streetlights. Track every complaint to resolution." },
    ],
  }),
  component: Landing,
} as any));

const STATS = [
  { icon: Users, value: "12,000+", label: "Active Citizens" },
  { icon: Activity, value: "98%", label: "Resolution Rate" },
  { icon: Zap, value: "<48h", label: "Avg Response" },
  { icon: Star, value: "4.9★", label: "Citizen Rating" },
];

const FEATURES = [
  {
    icon: "📍",
    title: "GPS Geo-Tagging",
    desc: "One tap to pin your exact location on the map automatically.",
  },
  {
    icon: "📸",
    title: "Visual Evidence",
    desc: "Upload high-res photos as undeniable proof for authorities.",
  },
  {
    icon: "🔴",
    title: "Live Status Tracking",
    desc: "Watch your report move from Pending → Resolved in real time.",
  },
  {
    icon: "👥",
    title: "Community Upvoting",
    desc: "Neighbors validate your report, pushing high-impact issues to the top.",
  },
  {
    icon: "🗺️",
    title: "Priority Heatmap",
    desc: "Interactive map shows issue clusters and priority hotspots.",
  },
  {
    icon: "🛡️",
    title: "Anonymous Reporting",
    desc: "Toggle anonymity for sensitive complaints — your identity stays safe.",
  },
];

function Landing() {
  const { isSignedIn } = useUser();

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  return (
    <div className="min-h-screen" style={{ background: "var(--background)" }}>
      {/* Nav */}
      <header className="fixed top-0 inset-x-0 z-40 glass-dark border-b border-white/5">
        <div className="container mx-auto flex h-16 items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 glow-emerald">
              <Eye className="h-5 w-5 text-white" />
            </div>
            <span className="font-display text-lg font-bold text-white">CivicEye</span>
          </Link>
          <nav className="flex items-center gap-3">
            {isSignedIn ? (
              <Link
                to="/dashboard"
                className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-emerald-400 transition-all glow-emerald"
              >
                Go to Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <SignInButton mode="modal">
                  <button className="rounded-xl px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">
                    Sign In
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-emerald-400 transition-all glow-emerald">
                    Get Started Free
                  </button>
                </SignUpButton>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center pt-16 overflow-hidden">
        {/* Background glow blobs */}
        <div className="absolute top-20 left-1/4 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute bottom-20 right-1/4 h-72 w-72 rounded-full bg-amber-500/8 blur-3xl" />

        <div className="container mx-auto px-6 py-24">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mx-auto max-w-4xl text-center"
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 rounded-full glass border border-emerald-500/20 px-4 py-1.5 text-xs font-medium text-emerald-400"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Live civic intelligence platform · 2026
            </motion.span>

            <h1 className="mt-8 font-display text-5xl font-black leading-[1.05] tracking-tight text-white sm:text-7xl">
              Your city deserves{" "}
              <span className="text-gradient-emerald">better.</span>
              <br />
              You can fix it.
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400 leading-relaxed">
              Spot a pothole, overflowing bin, or dead streetlight? Snap a photo, drop a GPS pin, and
              submit in under 30 seconds. Watch authorities resolve it in real time.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              {isSignedIn ? (
                <>
                  <Link
                    to="/report/new"
                    className="flex items-center gap-2 rounded-2xl bg-emerald-500 px-8 py-3.5 text-base font-bold text-slate-900 hover:bg-emerald-400 transition-all glow-emerald shadow-lg"
                  >
                    Report an Issue <ArrowRight className="h-5 w-5" />
                  </Link>
                  <Link
                    to="/map"
                    className="flex items-center gap-2 rounded-2xl glass border border-white/10 px-8 py-3.5 text-base font-semibold text-white hover:border-emerald-500/30 transition-all"
                  >
                    <MapPin className="h-5 w-5 text-emerald-400" />
                    View Live Map
                  </Link>
                </>
              ) : (
                <>
                  <SignUpButton mode="modal">
                    <button className="flex items-center gap-2 rounded-2xl bg-emerald-500 px-8 py-3.5 text-base font-bold text-slate-900 hover:bg-emerald-400 transition-all glow-emerald shadow-lg">
                      Start Reporting Free <ArrowRight className="h-5 w-5" />
                    </button>
                  </SignUpButton>
                  <Link
                    to="/map"
                    className="flex items-center gap-2 rounded-2xl glass border border-white/10 px-8 py-3.5 text-base font-semibold text-white hover:border-emerald-500/30 transition-all"
                  >
                    <MapPin className="h-5 w-5 text-emerald-400" />
                    View Live Map
                  </Link>
                </>
              )}
            </div>

            {/* Stats */}
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="mt-20 grid grid-cols-2 gap-4 sm:grid-cols-4"
            >
              {STATS.map(({ icon: Icon, value, label }) => (
                <motion.div
                  key={label}
                  variants={item}
                  className="glass rounded-2xl border border-white/8 p-6 text-center"
                >
                  <Icon className="mx-auto h-5 w-5 text-emerald-400 mb-2" />
                  <div className="font-display text-2xl font-bold text-white">{value}</div>
                  <div className="text-xs text-slate-500 mt-1">{label}</div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 relative">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-4xl font-bold text-white sm:text-5xl">
              Built for real impact
            </h2>
            <p className="mt-4 text-slate-400 max-w-xl mx-auto">
              Every feature designed to bridge the gap between citizens and local authorities.
            </p>
          </div>
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {FEATURES.map(({ icon, title, desc }) => (
              <motion.div
                key={title}
                variants={item}
                className="glass rounded-2xl border border-white/8 p-6 hover:border-emerald-500/20 transition-all hover:-translate-y-1 hover:glow-emerald group"
              >
                <div className="text-3xl mb-4">{icon}</div>
                <h3 className="font-display text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
                  {title}
                </h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <h2 className="font-display text-3xl font-bold text-white text-center mb-12">
            What you can report
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {CATEGORIES.map((c) => (
              <motion.div
                key={c.value}
                whileHover={{ y: -4, scale: 1.02 }}
                className="glass rounded-2xl border border-white/8 p-5 text-center cursor-pointer hover:border-emerald-500/20 transition-all"
              >
                <div className="text-3xl">{c.emoji}</div>
                <div className="mt-2 text-sm font-medium text-slate-300">{c.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl p-12 text-center sm:p-20"
            style={{
              background: "linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(5,150,105,0.08) 50%, rgba(15,23,42,0.9) 100%)",
              border: "1px solid rgba(16,185,129,0.2)",
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent" />
            <div className="relative">
              <div className="flex items-center justify-center gap-2 text-xs uppercase tracking-widest text-emerald-400 mb-4">
                <ShieldCheck className="h-4 w-4" /> Secure · Verified · Transparent
              </div>
              <h2 className="font-display text-4xl font-black text-white sm:text-5xl">
                Be the reason something gets fixed this week.
              </h2>
              <p className="mt-4 text-slate-400 max-w-lg mx-auto">
                Join thousands of citizens who are making their cities better — one report at a time.
              </p>
              <div className="mt-10">
                {isSignedIn ? (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-10 py-4 text-base font-bold text-slate-900 hover:bg-emerald-400 transition-all glow-emerald"
                  >
                    Go to Dashboard <ArrowRight className="h-5 w-5" />
                  </Link>
                ) : (
                  <SignUpButton mode="modal">
                    <button className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-10 py-4 text-base font-bold text-slate-900 hover:bg-emerald-400 transition-all glow-emerald">
                      Create Free Account <ArrowRight className="h-5 w-5" />
                    </button>
                  </SignUpButton>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="border-t border-white/5 py-8 text-center text-xs text-slate-600">
        © {new Date().getFullYear()} CivicEye · Built for citizens · Powered by AI
      </footer>
    </div>
  );
}
