import React from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ErrorInput from "./components/ErrorInput";
import ResultCard from "./components/ResultCard";
import LoadingSkeleton from "./components/LoadingSkeleton";
import ErrorAlert from "./components/ErrorAlert";
import { useExplain } from "./hooks/useExplain";
import { Zap } from "lucide-react";

const FEATURES = [
  { icon: "⚡", label: "Instant Analysis" },
  { icon: "🔍", label: "Root Cause Detection" },
  { icon: "🛠️", label: "Step-by-step Fixes" },
  { icon: "📚", label: "Code Examples" },
];

function MainApp() {
  const { user, loading } = useAuth();
  const { result, loading: explainLoading, error, explain, reset } = useExplain();

  // Splash while checking stored token
  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center glow-accent">
            <Zap size={18} className="text-white" fill="white" />
          </div>
          <div className="w-5 h-5 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  // Not logged in → show auth page
  if (!user) return <AuthPage />;

  // Logged in → show main app
  return (
    <div className="min-h-screen bg-bg grid-bg relative">
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-accent/5 rounded-full blur-[100px] pointer-events-none" />
      <Header />
      <main className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="text-center mb-10 animate-fade-in">
          <div className="inline-flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-full border border-border bg-surface text-text-dim mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-accent inline-block" />
            Powered by OpenRouter AI
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-700 text-text mb-3 leading-tight">
            Understand any error,<br />
            <span className="text-accent">instantly.</span>
          </h1>
          <p className="text-text-dim text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
            Paste your error or stack trace. Get a plain-English explanation, root cause, and step-by-step fix.
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-5">
            {FEATURES.map((f) => (
              <span key={f.label} className="flex items-center gap-1.5 text-xs font-mono px-3 py-1 rounded-full bg-subtle border border-border text-text-dim">
                <span>{f.icon}</span>{f.label}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-5 sm:p-6 mb-6 relative overflow-hidden">
          <div className="absolute inset-0 noise pointer-events-none" />
          <ErrorInput onSubmit={explain} loading={explainLoading} onReset={reset} hasResult={!!result} />
        </div>

        {error && <div className="mb-6"><ErrorAlert message={error} onRetry={reset} /></div>}
        {explainLoading && <LoadingSkeleton />}
        {result && !explainLoading && <ResultCard result={result} />}
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
