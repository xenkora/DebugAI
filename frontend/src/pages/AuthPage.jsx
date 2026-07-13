import React, { useState } from "react";
import { Zap, Eye, EyeOff, Loader2 } from "lucide-react";
import { registerUser, loginUser } from "../utils/api";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const { login } = useAuth();
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      let result;
      if (mode === "register") {
        result = await registerUser({ name: form.name, email: form.email, password: form.password });
      } else {
        result = await loginUser({ email: form.email, password: form.password });
      }
      login(result.token, result.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode((m) => (m === "login" ? "register" : "login"));
    setError("");
    setForm({ name: "", email: "", password: "" });
  };

  return (
    <div className="min-h-screen bg-bg grid-bg flex flex-col items-center justify-center px-4 relative">
      {/* Ambient glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-accent/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 animate-fade-in">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center mb-4 glow-accent">
            <Zap size={22} className="text-white" fill="white" />
          </div>
          <h1 className="font-display text-2xl font-700 text-text">
            Debug<span className="text-accent">AI</span>
          </h1>
          <p className="text-text-dim text-sm mt-1 font-mono">AI-powered error explainer</p>
        </div>

        {/* Card */}
        <div className="bg-surface border border-border rounded-2xl p-7 relative overflow-hidden">
          <div className="absolute inset-0 noise pointer-events-none" />

          <h2 className="font-display font-600 text-lg text-text mb-1">
            {mode === "login" ? "Welcome back" : "Create account"}
          </h2>
          <p className="text-text-dim text-sm mb-6 font-mono">
            {mode === "login" ? "Sign in to continue debugging" : "Start explaining errors for free"}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div className="animate-fade-in">
                <label className="block text-xs font-mono text-text-dim mb-1.5">Full name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={update("name")}
                  placeholder="John Doe"
                  required
                  autoComplete="name"
                  className="w-full px-4 py-2.5 bg-bg border border-border rounded-lg text-sm text-text placeholder-muted focus:outline-none focus:border-accent transition-colors font-mono"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-mono text-text-dim mb-1.5">Email address</label>
              <input
                type="email"
                value={form.email}
                onChange={update("email")}
                placeholder="you@example.com"
                required
                autoComplete="email"
                className="w-full px-4 py-2.5 bg-bg border border-border rounded-lg text-sm text-text placeholder-muted focus:outline-none focus:border-accent transition-colors font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-text-dim mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={update("password")}
                  placeholder={mode === "register" ? "At least 6 characters" : "Your password"}
                  required
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  className="w-full px-4 py-2.5 pr-10 bg-bg border border-border rounded-lg text-sm text-text placeholder-muted focus:outline-none focus:border-accent transition-colors font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-text transition-colors"
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div className="px-3 py-2.5 bg-red-500/10 border border-red-500/30 rounded-lg animate-fade-in">
                <p className="text-xs font-mono text-red-400">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-display font-600 text-sm flex items-center justify-center gap-2 transition-all duration-200 bg-accent hover:bg-accent-dim text-white glow-accent hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:cursor-wait disabled:scale-100 mt-2"
            >
              {loading ? (
                <><Loader2 size={15} className="animate-spin" /> {mode === "login" ? "Signing in..." : "Creating account..."}</>
              ) : (
                mode === "login" ? "Sign in" : "Create account"
              )}
            </button>
          </form>

          {/* Switch mode */}
          <div className="mt-5 pt-5 border-t border-border text-center">
            <p className="text-sm text-text-dim">
              {mode === "login" ? "Don't have an account?" : "Already have an account?"}
              {" "}
              <button
                onClick={switchMode}
                className="text-accent hover:text-white transition-colors font-mono font-medium"
              >
                {mode === "login" ? "Sign up" : "Sign in"}
              </button>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-muted mt-5 font-mono">
          Your data stays local. No tracking.
        </p>
      </div>
    </div>
  );
}
