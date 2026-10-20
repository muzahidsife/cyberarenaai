import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

type AuthState = {
  user: User | null;
  isAdmin: boolean;
  authNotice: string;
  signIn: () => Promise<void>;
  signInWithPassword: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState>({
  user: null,
  isAdmin: false,
  authNotice: "",
  signIn: async () => {},
  signInWithPassword: async () => null,
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authNotice, setAuthNotice] = useState("");
  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setUser(data.session?.user ?? null);
    });
    const { data } = supabase.auth.onAuthStateChange((_e, session) =>
      setUser(session?.user ?? null),
    );
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);
  // UI hint only; admin data is guarded server-side and by RLS.
  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      return;
    }
    supabase
      .rpc("has_role", { _user_id: user.id, _role: "admin" })
      .then(({ data }) => setIsAdmin(data === true));
  }, [user]);
  async function signIn() {
    sessionStorage.setItem("ca-after-signin", "1");
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) setAuthNotice("Google sign-in could not be completed. Try again.");
  }
  async function signInWithPassword(email: string, password: string) {
    sessionStorage.setItem("ca-after-signin", "1");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      sessionStorage.removeItem("ca-after-signin");
      return error.message;
    }
    return null;
  }
  async function signOut() {
    await supabase.auth.signOut();
    setUser(null);
    setAuthNotice("Signed out.");
  }
  return (
    <AuthContext.Provider
      value={{ user, isAdmin, authNotice, signIn, signInWithPassword, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
