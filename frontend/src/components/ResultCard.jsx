import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle,
  Code2,
  Copy,
  Check,
  Lightbulb,
  BookOpen,
  Shield,
  Wrench,
  ChevronRight,
} from "lucide-react";

const SEVERITY_CONFIG = {
  low: { color: "text-green-400", bg: "bg-green-400/10 border-green-400/20", label: "Low Severity" },
  medium: { color: "text-yellow-400", bg: "bg-yellow-400/10 border-yellow-400/20", label: "Medium Severity" },
  high: { color: "text-orange-400", bg: "bg-orange-400/10 border-orange-400/20", label: "High Severity" },
  critical: { color: "text-red-400", bg: "bg-red-400/10 border-red-400/20", label: "Critical" },
};

const DIFFICULTY_CONFIG = {
  beginner: { color: "text-green-400", label: "Beginner" },
  intermediate: { color: "text-yellow-400", label: "Intermediate" },
  advanced: { color: "text-red-400", label: "Advanced" },
};

function CopyButton({ text, className = "" }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  return (
    <button
      onClick={handleCopy}
      className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded border border-border hover:border-accent hover:text-accent transition-all duration-200 text-text-dim font-mono ${className}`}
    >
      {copied ? <Check size={11} className="text-green-400" /> : <Copy size={11} />}
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

function Section({ icon: Icon, title, accent = false, children, className = "" }) {
  return (
    <div className={`p-5 bg-surface border rounded-xl space-y-3 animate-slide-up ${accent ? "border-accent/30" : "border-border"} ${className}`}>
      <div className="flex items-center gap-2">
        <Icon size={15} className={accent ? "text-accent" : "text-text-dim"} />
        <span className="text-xs font-mono font-medium text-text-dim uppercase tracking-widest">{title}</span>
      </div>
      {children}
    </div>
  );
}

export default function ResultCard({ result }) {
  const severity = SEVERITY_CONFIG[result.severity?.toLowerCase()] || SEVERITY_CONFIG.medium;
  const difficulty = DIFFICULTY_CONFIG[result.difficulty?.toLowerCase()] || DIFFICULTY_CONFIG.intermediate;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Top bar: error type + badges */}
      <div className="flex flex-wrap items-start gap-3 p-4 bg-surface border border-border rounded-xl">
        <div className="w-10 h-10 rounded-lg bg-accent/15 flex items-center justify-center flex-shrink-0">
          <AlertTriangle size={18} className="text-accent" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h2 className="font-display font-600 text-base text-text">{result.errorType || "Error"}</h2>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-subtle text-text-dim border border-border">
              {result.language || "Unknown"}
            </span>
          </div>
          <p className="text-sm text-text-dim font-mono">{result.summary}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className={`text-xs font-mono px-2.5 py-1 rounded-full border ${severity.bg} ${severity.color}`}>
            {severity.label}
          </span>
          <span className={`text-xs font-mono px-2.5 py-1 rounded-full bg-subtle border border-border ${difficulty.color}`}>
            {difficulty.label}
          </span>
        </div>
      </div>

      {/* Explanation + Root Cause */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Section icon={BookOpen} title="Explanation">
          <p className="text-sm text-text leading-relaxed">{result.explanation}</p>
        </Section>
        <Section icon={AlertTriangle} title="Root Cause" accent>
          <p className="text-sm text-text leading-relaxed">{result.rootCause}</p>
        </Section>
      </div>

      {/* Solution steps */}
      {result.solution?.steps?.length > 0 && (
        <Section icon={Wrench} title="How to Fix" accent>
          <ol className="space-y-3">
            {result.solution.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center text-xs font-mono font-bold text-accent">
                  {i + 1}
                </span>
                <span className="text-sm text-text leading-relaxed pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {/* Code example */}
      {result.solution?.codeExample && result.solution.codeExample.trim() && (
        <Section icon={Code2} title="Code Example">
          <div className="relative">
            <div className="absolute top-2 right-2 z-10">
              <CopyButton text={result.solution.codeExample} />
            </div>
            <pre className="bg-bg border border-border rounded-lg p-4 text-xs font-mono text-text leading-relaxed overflow-x-auto whitespace-pre-wrap break-words pr-16">
              {result.solution.codeExample}
            </pre>
          </div>
        </Section>
      )}

      {/* Prevention + Related Concepts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Section icon={Shield} title="Prevention Tip">
          <p className="text-sm text-text leading-relaxed">{result.prevention}</p>
        </Section>
        {result.relatedConcepts?.length > 0 && (
          <Section icon={Lightbulb} title="Related Concepts">
            <div className="flex flex-wrap gap-2">
              {result.relatedConcepts.map((concept, i) => (
                <span
                  key={i}
                  className="flex items-center gap-1 text-xs font-mono px-2.5 py-1 rounded-full bg-subtle border border-border text-text-dim hover:border-accent hover:text-accent transition-colors cursor-default"
                >
                  <ChevronRight size={10} />
                  {concept}
                </span>
              ))}
            </div>
          </Section>
        )}
      </div>

      {/* All good indicator */}
      <div className="flex items-center gap-2 px-4 py-3 bg-green-400/5 border border-green-400/15 rounded-xl">
        <CheckCircle size={14} className="text-green-400 flex-shrink-0" />
        <p className="text-xs text-text-dim font-mono">Analysis complete. Always test fixes in a development environment first.</p>
      </div>
    </div>
  );
}
