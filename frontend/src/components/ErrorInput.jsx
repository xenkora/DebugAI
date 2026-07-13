import React, { useState } from "react";
import { Terminal, ChevronDown, ChevronUp, Sparkles, X } from "lucide-react";

const SAMPLE_ERRORS = [
  {
    label: "JS TypeError",
    error: "TypeError: Cannot read properties of undefined (reading 'map')\n    at UserList (UserList.jsx:12:22)\n    at renderWithHooks (react-dom.development.js:14985)\n    at mountIndeterminateComponent (react-dom.development.js:17811)",
    language: "JavaScript",
  },
  {
    label: "Python KeyError",
    error: "Traceback (most recent call last):\n  File \"app.py\", line 24, in get_user\n    return data['user']['profile']['name']\nKeyError: 'profile'",
    language: "Python",
  },
  {
    label: "Java NPE",
    error: "Exception in thread \"main\" java.lang.NullPointerException: Cannot invoke \"String.length()\" because \"str\" is null\n\tat com.example.Main.processName(Main.java:18)\n\tat com.example.Main.main(Main.java:9)",
    language: "Java",
  },
  {
    label: "SQL Error",
    error: "ERROR 1064 (42000): You have an error in your SQL syntax; check the manual that corresponds to your MySQL server version for the right syntax to use near 'FORM users WHERE id = 1' at line 1",
    language: "SQL",
  },
];

const LANGUAGES = ["Auto-detect", "JavaScript", "TypeScript", "Python", "Java", "C#", "Go", "Rust", "PHP", "Ruby", "SQL", "Other"];

export default function ErrorInput({ onSubmit, loading, onReset, hasResult }) {
  const [errorMessage, setErrorMessage] = useState("");
  const [context, setContext] = useState("");
  const [language, setLanguage] = useState("Auto-detect");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!errorMessage.trim() || loading) return;
    onSubmit({
      errorMessage: errorMessage.trim(),
      context: context.trim(),
      language: language === "Auto-detect" ? "" : language,
    });
  };

  const handleSample = (sample) => {
    setErrorMessage(sample.error);
    setLanguage(sample.language);
    onReset();
  };

  const handleClear = () => {
    setErrorMessage("");
    setContext("");
    setLanguage("Auto-detect");
    onReset();
  };

  const charCount = errorMessage.length;
  const isOverLimit = charCount > 5000;

  return (
    <div className="w-full animate-fade-in">
      {/* Sample errors */}
      <div className="mb-4 flex flex-wrap gap-2">
        <span className="text-xs text-text-dim font-mono self-center">Try:</span>
        {SAMPLE_ERRORS.map((s) => (
          <button
            key={s.label}
            onClick={() => handleSample(s)}
            className="text-xs px-3 py-1 rounded-full border border-border hover:border-accent hover:text-accent transition-all duration-200 text-text-dim font-mono"
          >
            {s.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Main textarea */}
        <div className="relative">
          <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-none">
            <Terminal size={14} className="text-accent" />
            <span className="text-xs font-mono text-text-dim">error_message</span>
          </div>
          <textarea
            value={errorMessage}
            onChange={(e) => setErrorMessage(e.target.value)}
            placeholder="Paste your error message or stack trace here..."
            rows={8}
            className={`w-full pt-8 pb-8 px-4 bg-surface border rounded-xl font-mono text-sm text-text placeholder-muted resize-y focus:outline-none focus:border-accent transition-colors duration-200 leading-relaxed
              ${isOverLimit ? "border-red-500" : "border-border"}`}
            spellCheck={false}
            disabled={loading}
          />
          <div className="absolute bottom-3 right-3 flex items-center gap-3">
            {errorMessage && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1 rounded hover:bg-subtle text-muted hover:text-text transition-colors"
                title="Clear"
              >
                <X size={14} />
              </button>
            )}
            <span className={`text-xs font-mono ${isOverLimit ? "text-red-400" : "text-muted"}`}>
              {charCount}/5000
            </span>
          </div>
        </div>

        {/* Advanced options toggle */}
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="flex items-center gap-1.5 text-xs text-text-dim hover:text-text transition-colors font-mono"
        >
          {showAdvanced ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          Advanced options
        </button>

        {showAdvanced && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-fade-in">
            {/* Language selector */}
            <div>
              <label className="block text-xs font-mono text-text-dim mb-1">Language / Runtime</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text focus:outline-none focus:border-accent transition-colors font-mono"
                disabled={loading}
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            {/* Context input */}
            <div>
              <label className="block text-xs font-mono text-text-dim mb-1">Additional context (optional)</label>
              <input
                type="text"
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="e.g. React 18, Node 20, after API call..."
                maxLength={500}
                className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text placeholder-muted focus:outline-none focus:border-accent transition-colors font-mono"
                disabled={loading}
              />
            </div>
          </div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={!errorMessage.trim() || loading || isOverLimit}
          className={`w-full py-3.5 rounded-xl font-display font-600 text-sm flex items-center justify-center gap-2 transition-all duration-200
            ${!errorMessage.trim() || isOverLimit
              ? "bg-subtle text-muted cursor-not-allowed"
              : loading
              ? "bg-accent-dim text-white cursor-wait"
              : "bg-accent hover:bg-accent-dim text-white glow-accent hover:scale-[1.01] active:scale-[0.99]"
            }`}
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Analyzing error...
            </>
          ) : (
            <>
              <Sparkles size={15} />
              Explain This Error
            </>
          )}
        </button>
      </form>
    </div>
  );
}
