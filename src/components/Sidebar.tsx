import { Link, useRouterState } from "@tanstack/react-router";
import {
  UserButton,
  SignInButton,
  useUser,
} from "@clerk/clerk-react";
import {
  LayoutDashboard,
  Map,
  PlusCircle,
  ClipboardList,
  ShieldCheck,
  Eye,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const NAV = [
  { to: "/", label: "Home", icon: Eye, exact: true },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/map", label: "Live Map", icon: Map },
  { to: "/report/new", label: "Report Issue", icon: PlusCircle },
  { to: "/reports", label: "Community Feed", icon: ClipboardList },
  { to: "/admin", label: "Admin Panel", icon: ShieldCheck },
];

export function Sidebar() {
  const { user } = useUser();
  const [mobileOpen, setMobileOpen] = useState(false);
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;

  const isActive = (to: string, exact?: boolean) =>
    exact ? pathname === to : pathname.startsWith(to) && to !== "/";

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg glow-emerald">
          <Eye className="h-5 w-5 text-white" />
        </div>
        <div>
          <div className="font-display text-lg font-bold text-white">CivicEye</div>
          <div className="text-[10px] uppercase tracking-widest text-emerald-400/70">
            Smart City Platform
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {NAV.map(({ to, label, icon: Icon, exact }) => (
          <Link
            key={to}
            to={to}
            className={`sidebar-link ${isActive(to, exact) ? "active" : ""}`}
            onClick={() => setMobileOpen(false)}
          >
            <Icon className="h-4.5 w-4.5 shrink-0" />
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      {/* User area */}
      <div className="border-t border-white/10 p-4">
        {user ? (
          <div className="flex items-center gap-3">
            <UserButton afterSignOutUrl="/" />
            <div className="flex-1 overflow-hidden">
              <div className="text-sm font-medium text-slate-200 truncate">
                {user.fullName || user.username || "Citizen"}
              </div>
              <div className="text-xs text-slate-500 truncate">
                {user.primaryEmailAddress?.emailAddress}
              </div>
            </div>
          </div>
        ) : (
          <SignInButton mode="modal">
            <button className="w-full rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-2.5 text-sm font-medium text-emerald-400 hover:bg-emerald-500/20 transition-all">
              Sign In
            </button>
          </SignInButton>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:flex flex-col fixed inset-y-0 left-0 z-50"
        style={{
          width: "var(--sidebar-width)",
          background: "var(--gradient-sidebar)",
          borderRight: "1px solid rgba(148,163,184,0.08)",
        }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 glass p-2.5 rounded-xl text-slate-300"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              key="drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="lg:hidden fixed inset-y-0 left-0 z-50 w-72"
              style={{
                background: "var(--gradient-sidebar)",
                borderRight: "1px solid rgba(148,163,184,0.08)",
              }}
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute right-4 top-4 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
