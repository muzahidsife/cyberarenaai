import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/cyber/auth-context";
import { pageHead } from "@/lib/metadata";

export const Route = createFileRoute("/auth")({
  head: () => pageHead("Sign in", "Sign in to CyberArena AI to save your missions, XP and badges."),
  component: AuthPage,
});

function AuthPage() {
  const { user, signIn, signInWithPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const err = await signInWithPassword(email, password);
    setBusy(false);
    if (err) setError(err);
  }
  if (user)
    return (
      <main className="workspace">
        <section className="auth-card">
          <ShieldCheck className="text-primary" />
          <h1>You're signed in.</h1>
          <Button variant="lime" asChild>
            <Link to="/dashboard">Open dashboard</Link>
          </Button>
        </section>
      </main>
    );
  return (
    <main className="workspace">
      <section className="auth-card">
        <span className="eyebrow">
          <KeyRound size={12} /> SIGN IN
        </span>
        <h1>Welcome to CyberArena AI</h1>
        <form onSubmit={submit} className="auth-form">
          <label>
            Email
            <input
              className="input-field"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Password
            <input
              className="input-field"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
          <Button variant="lime" type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        <Button variant="round" type="button" onClick={signIn}>
          Continue with Google
        </Button>
      </section>
    </main>
  );
}
