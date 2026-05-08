import { createFileRoute, Link } from "@tanstack/react-router";
import { useUser, SignInButton } from "@clerk/clerk-react";
import { motion } from "framer-motion";
import {
  Activity,
  TrendingUp,
  CheckCircle2,
  Clock,
  MapPin,
  PlusCircle,
  ChevronRight,
  AlertTriangle,
  ThumbsUp,
} from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { useReports, calcPriority } from "@/hooks/use-firebase";
import { upvoteReport } from "@/hooks/use-firebase";
import { categoryEmoji, categoryLabel, STATUS_META } from "@/lib/categories";
import { format } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — CivicEye" }] }),
  component: Dashboard,
});

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  glowClass,
}: {
  label: string;
  value: number | string;
  icon: React.ElementType;
  color: string;
  glowClass?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass rounded-2xl border border-white/8 p-6 ${glowClass || ""}`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</span>
        <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className="font-display text-3xl font-bold text-white">{value}</div>
    </motion.div>
  );
}

function Dashboard() {
  const { user, isSignedIn } = useUser();
  const { reports, loading } = useReports();

  if (!isSignedIn) {
    return (
      <AppLayout>
        <div className="flex min-h-[80vh] items-center justify-center px-6">
          <div className="text-center max-w-md">
            <div className="text-6xl mb-6">🏙️</div>
            <h1 className="font-display text-3xl font-bold text-white mb-3">
              Welcome to CivicEye
            </h1>
            <p className="text-slate-400 mb-8">
              Sign in to access your dashboard, submit reports, and track civic issues in your city.
            </p>
            <SignInButton mode="modal">
              <button className="rounded-2xl bg-emerald-500 px-8 py-3.5 text-base font-bold text-slate-900 hover:bg-emerald-400 transition-all glow-emerald">
                Sign In to Continue
              </button>
            </SignInButton>
          </div>
        </div>
      </AppLayout>
    );
  }

  const pending = reports.filter((r) => r.status === "pending").length;
  const inProgress = reports.filter((r) => r.status === "in_progress").length;
  const resolved = reports.filter((r) => r.status === "resolved" || r.status === "closed").length;
  const highPriority = reports
    .filter((r) => r.status !== "resolved" && r.status !== "closed")
    .sort((a, b) => calcPriority(b) - calcPriority(a))
    .slice(0, 5);

  const recent = [...reports].slice(0, 8);

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
  const item = { hidden: { opacity: 0, x: -16 }, show: { opacity: 1, x: 0 } };

  const handleUpvote = async (id: string) => {
    try {
      await upvoteReport(id);
      toast.success("Upvoted!");
    } catch {
      toast.error("Failed to upvote");
    }
  };

  return (
    <AppLayout>
      <div className="px-6 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">
              Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"},{" "}
              <span className="text-gradient-emerald">{user?.firstName || "Citizen"}</span> 👋
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Here&apos;s what&apos;s happening in your city today.
            </p>
          </div>
          <Link
            to="/report/new"
            className="hidden sm:flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-900 hover:bg-emerald-400 transition-all glow-emerald"
          >
            <PlusCircle className="h-4 w-4" /> Report Issue
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 mb-8">
          <StatCard label="Total Reports" value={reports.length} icon={Activity} color="bg-slate-700 text-slate-300" />
          <StatCard label="Pending" value={pending} icon={Clock} color="bg-amber-500/20 text-amber-400" glowClass="border-amber-500/10" />
          <StatCard label="In Progress" value={inProgress} icon={TrendingUp} color="bg-blue-500/20 text-blue-400" />
          <StatCard label="Resolved" value={resolved} icon={CheckCircle2} color="bg-emerald-500/20 text-emerald-400" glowClass="border-emerald-500/10" />
        </div>

        {/* Split Layout */}
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Recent Activity Feed */}
          <div className="lg:col-span-3">
            <div className="glass rounded-2xl border border-white/8 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
                <h2 className="font-display text-base font-bold text-white">Live Activity Feed</h2>
                <Link to="/reports" className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1">
                  See all <ChevronRight className="h-3 w-3" />
                </Link>
              </div>

              {loading ? (
                <div className="p-8 text-center text-slate-500 text-sm">Loading reports…</div>
              ) : recent.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="text-4xl mb-3">📍</div>
                  <p className="text-slate-500 text-sm">No reports yet. Be the first!</p>
                  <Link
                    to="/report/new"
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 text-sm text-emerald-400 hover:bg-emerald-500/20 transition-all"
                  >
                    <PlusCircle className="h-4 w-4" /> Submit Report
                  </Link>
                </div>
              ) : (
                <motion.ul variants={container} initial="hidden" animate="show">
                  {recent.map((r) => {
                    const statusMeta = STATUS_META[r.status] ?? STATUS_META.pending;
                    return (
                      <motion.li
                        key={r.id}
                        variants={item}
                        className="flex items-start gap-4 px-5 py-4 border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors group"
                      >
                        <div className="text-xl shrink-0 mt-0.5">{categoryEmoji(r.category)}</div>
                        <div className="flex-1 min-w-0">
                          <Link
                            to="/reports/$id"
                            params={{ id: r.id }}
                            className="font-medium text-slate-200 text-sm group-hover:text-emerald-400 transition-colors line-clamp-1"
                          >
                            {r.title}
                          </Link>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-slate-600">
                              {r.createdAt ? format(r.createdAt.toDate(), "MMM d, h:mm a") : "—"}
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-medium border ${statusMeta.tone}`}
                            >
                              {statusMeta.label}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleUpvote(r.id)}
                          className="flex items-center gap-1 text-xs text-slate-600 hover:text-emerald-400 transition-colors shrink-0"
                          title="Upvote"
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                          <span>{r.upvotes}</span>
                        </button>
                      </motion.li>
                    );
                  })}
                </motion.ul>
              )}
            </div>
          </div>

          {/* High Priority Panel */}
          <div className="lg:col-span-2">
            <div className="glass rounded-2xl border border-red-500/10 overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-4 border-b border-white/5">
                <AlertTriangle className="h-4 w-4 text-red-400" />
                <h2 className="font-display text-base font-bold text-white">High Priority</h2>
              </div>
              {highPriority.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-sm">
                  No high priority issues. 🎉
                </div>
              ) : (
                <ul>
                  {highPriority.map((r, idx) => {
                    const score = calcPriority(r);
                    return (
                      <li
                        key={r.id}
                        className="flex items-center gap-3 px-5 py-3.5 border-b border-white/5 last:border-0"
                      >
                        <span className="text-xs font-bold text-slate-600 w-5">#{idx + 1}</span>
                        <div className="text-base">{categoryEmoji(r.category)}</div>
                        <div className="flex-1 min-w-0">
                          <Link
                            to="/reports/$id"
                            params={{ id: r.id }}
                            className="text-sm text-slate-300 hover:text-emerald-400 transition-colors line-clamp-1"
                          >
                            {r.title}
                          </Link>
                          <div className="text-xs text-slate-600 mt-0.5">
                            Score: <span className="text-amber-400 font-mono">{score.toFixed(1)}</span>
                          </div>
                        </div>
                        {score > 50 && (
                          <span className="h-2 w-2 rounded-full bg-red-500 pulse-glow shrink-0" />
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="px-5 py-3 border-t border-white/5">
                <Link
                  to="/map"
                  className="flex items-center gap-2 text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  <MapPin className="h-3.5 w-3.5" /> View on live map
                </Link>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-4 glass rounded-2xl border border-white/8 p-5">
              <h3 className="font-display text-sm font-bold text-white mb-3">Quick Actions</h3>
              <div className="space-y-2">
                <Link
                  to="/report/new"
                  className="flex items-center gap-3 rounded-xl bg-emerald-500/10 border border-emerald-500/15 px-4 py-3 text-sm text-emerald-400 hover:bg-emerald-500/20 transition-all"
                >
                  <PlusCircle className="h-4 w-4" /> Report New Issue
                </Link>
                <Link
                  to="/map"
                  className="flex items-center gap-3 rounded-xl glass border border-white/8 px-4 py-3 text-sm text-slate-300 hover:text-emerald-400 transition-all"
                >
                  <MapPin className="h-4 w-4" /> Open Live Map
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
