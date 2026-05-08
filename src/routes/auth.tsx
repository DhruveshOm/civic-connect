import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { SignIn, useUser } from "@clerk/clerk-react";
import { Eye } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sign In — CivicEye" }] }),
  component: AuthPage,
});

function AuthPage() {
  const { isSignedIn } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (isSignedIn) navigate({ to: "/dashboard" });
  }, [isSignedIn, navigate]);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-16"
      style={{ background: "var(--background)" }}
    >
      {/* Glow blobs */}
      <div className="pointer-events-none fixed top-1/4 left-1/4 h-96 w-96 rounded-full bg-emerald-500/8 blur-3xl" />
      <div className="pointer-events-none fixed bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-blue-500/8 blur-3xl" />

      {/* Logo */}
      <div className="flex items-center gap-3 mb-10">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 glow-emerald shadow-lg">
          <Eye className="h-6 w-6 text-white" />
        </div>
        <div>
          <div className="font-display text-xl font-bold text-white">CivicEye</div>
          <div className="text-[10px] uppercase tracking-widest text-emerald-400/70">Smart City Platform</div>
        </div>
      </div>

      {/* Clerk SignIn component */}
      <SignIn
        routing="hash"
        afterSignInUrl="/dashboard"
        afterSignUpUrl="/dashboard"
        appearance={{
          variables: {
            colorPrimary: "#10b981",
            colorBackground: "rgba(15,23,42,0.98)",
            colorText: "#e2e8f0",
            colorTextSecondary: "#64748b",
            colorInputBackground: "rgba(30,41,59,0.6)",
            colorInputText: "#e2e8f0",
            borderRadius: "0.875rem",
          },
          elements: {
            card: "shadow-2xl border border-white/10 backdrop-blur-xl",
            headerTitle: "text-white font-display",
            headerSubtitle: "text-slate-500",
            socialButtonsBlockButton: "border-white/10 text-slate-300 hover:border-emerald-500/30",
            formButtonPrimary: "bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold",
            footerActionLink: "text-emerald-400 hover:text-emerald-300",
          },
        }}
      />
    </div>
  );
}
