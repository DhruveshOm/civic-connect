import { Sidebar } from "./Sidebar";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen" style={{ background: "var(--background)" }}>
      <Sidebar />
      <main
        className="lg:pl-[260px] min-h-screen"
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="pt-14 lg:pt-0">{children}</div>
      </main>
    </div>
  );
}
