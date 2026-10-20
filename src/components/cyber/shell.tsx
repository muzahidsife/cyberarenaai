import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Shield, Search, X, ArrowUpRight, LogOut, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { missions, challenges } from "@/lib/game-data";
import { ProgressProvider, useProgress } from "./progress";
import { useAuth } from "./auth-context";
function ShellContent({ children }: { children: ReactNode }) {
  const path = useLocation().pathname;
  const { user, signOut, isAdmin } = useAuth();
  const { notice } = useProgress();
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    if (user && sessionStorage.getItem("ca-after-signin")) {
      sessionStorage.removeItem("ca-after-signin");
      navigate({ to: "/dashboard" });
    }
  }, [user, navigate]);
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand">
          <Shield className="brand-symbol" strokeWidth={2.8} />
          <span>
            cyberarena<small>AI</small>
          </span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          {[
            { to: "/", name: "Overview" },
            { to: "/simulations", name: "Simulations" },
            { to: "/arena", name: "Hacking Arena" },
            { to: "/progress", name: "My Progress" },
            ...(user ? [{ to: "/dashboard", name: "Dashboard" }] : []),
            ...(isAdmin ? [{ to: "/admin", name: "Admin" }] : []),
          ].map((item) => (
            <Button
              key={item.to}
              asChild
              variant="ghost"
              className={`nav-item ${path === item.to || (item.to !== "/" && path.startsWith(item.to)) ? "active" : ""}`}
            >
              <Link to={item.to}>{item.name}</Link>
            </Button>
          ))}
        </nav>
        <Button
          variant="round"
          size="icon"
          aria-label="Search missions"
          onClick={() => setSearch(true)}
        >
          <Search />
        </Button>
        {user ? (
          <div className="user-pill">
            <Link to="/dashboard" className="flex items-center gap-2" aria-label="Open dashboard">
              <span className="user-name">
                {user.user_metadata?.["full_name"]?.split(" ")[0] ?? "Analyst"}
              </span>
              <span className="avatar">
                {(user.user_metadata?.["full_name"] ?? "A").slice(0, 1)}
              </span>
            </Link>
            <Button variant="ghost" size="icon" aria-label="Sign out" onClick={signOut}>
              <LogOut />
            </Button>
          </div>
        ) : (
          <Button variant="round" className="user-pill" asChild>
            <Link to="/auth">
              <span className="user-name">Sign in</span>
              <span className="avatar">CA</span>
            </Link>
          </Button>
        )}
      </header>
      {children}
      {notice && (
        <p className="mt-4 text-xs text-muted-foreground" role="status">
          {notice}
        </p>
      )}
      <footer className="page-footer">
        <span>
          <Shield size={12} /> A safe space to sharpen your skills.
        </span>
        <span>Learn. Defend. Level up.</span>
        <span>
          <Check size={11} /> All systems operational
        </span>
      </footer>
      {search && (
        <div className="search-overlay" onClick={() => setSearch(false)}>
          <section
            className="search-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Search training"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <Search size={18} />
              <input
                autoFocus
                aria-label="Search training"
                className="input-field"
                placeholder="Search missions & challenges…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSearch(false);
                }}
              />
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close search"
                onClick={() => setSearch(false)}
              >
                <X />
              </Button>
            </div>
            <div className="search-results">
              {missions
                .filter((m) =>
                  (m.category + " " + m.title).toLowerCase().includes(query.toLowerCase()),
                )
                .map((m) => (
                  <Button key={m.id} variant="ghost" asChild>
                    <Link
                      to="/simulations/$id"
                      params={{ id: m.id }}
                      onClick={() => setSearch(false)}
                    >
                      {m.category}
                      <ArrowUpRight />
                    </Link>
                  </Button>
                ))}
              {challenges
                .filter((c) =>
                  (c.title + " " + c.topic).toLowerCase().includes(query.toLowerCase()),
                )
                .map((c) => (
                  <Button key={c.id} variant="ghost" asChild>
                    <Link to="/arena/$id" params={{ id: c.id }} onClick={() => setSearch(false)}>
                      {c.title}
                      <ArrowUpRight />
                    </Link>
                  </Button>
                ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
export function CyberShell({ children }: { children: ReactNode }) {
  return (
    <ProgressProvider>
      <ShellContent>{children}</ShellContent>
    </ProgressProvider>
  );
}
