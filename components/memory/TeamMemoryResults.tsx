"use client";

import { useState, useRef, useEffect } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingDown,
  TrendingUp,
  Minus,
  RotateCcw,
  Bot,
  User,
  Send,
  Loader2,
  MessageCircle,
  ShieldAlert,
  Target,
  RefreshCw,
  Zap,
} from "lucide-react";
import { TeamMemoryAnalysis, MeetingInput } from "@/types/memory";

const HEALTH_COLOR = (n: number) =>
  n >= 75 ? "text-green-400" : n >= 50 ? "text-yellow-400" : "text-red-400";

const HEALTH_BAR = (n: number) =>
  n >= 75 ? "bg-green-500" : n >= 50 ? "bg-yellow-500" : "bg-red-500";

const PRIORITY_STYLES = {
  critical: "bg-red-500/20 border-red-500/40 text-red-300",
  high: "bg-orange-500/20 border-orange-500/40 text-orange-300",
  medium: "bg-yellow-500/20 border-yellow-500/40 text-yellow-300",
};

const BREACH_STYLES = {
  broken: { cls: "text-red-400", icon: XCircle },
  at_risk: { cls: "text-yellow-400", icon: Clock },
  delivered: { cls: "text-green-400", icon: CheckCircle2 },
};

const DECISION_STATUS = {
  implemented: { cls: "bg-green-500/20 text-green-400 border-green-500/30", label: "Implemented" },
  in_progress: { cls: "bg-blue-500/20 text-blue-400 border-blue-500/30", label: "In Progress" },
  stalled: { cls: "bg-red-500/20 text-red-400 border-red-500/30", label: "Stalled" },
  reversed: { cls: "bg-slate-500/20 text-slate-400 border-slate-500/30", label: "Reversed" },
};

const ORG_QUESTIONS = [
  "Who has the worst commitment track record?",
  "What topic keeps coming up without resolution?",
  "Is our team getting more or less efficient over time?",
  "What's the single biggest risk to our Q4 launch?",
];

function Card({
  title,
  icon,
  children,
  accent = "blue",
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  accent?: "blue" | "red" | "purple" | "yellow";
}) {
  const colors = {
    blue: "text-blue-400",
    red: "text-red-400",
    purple: "text-violet-400",
    yellow: "text-yellow-400",
  };
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className={colors[accent]}>{icon}</span>
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function OrgQA({
  meetings,
}: {
  meetings: MeetingInput[];
}) {
  const [messages, setMessages] = useState<{ role: "user" | "model"; content: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async (q?: string) => {
    const text = (q ?? input).trim();
    if (!text || loading) return;
    setInput("");
    const updated = [...messages, { role: "user" as const, content: text }];
    setMessages(updated);
    setLoading(true);
    try {
      const res = await fetch("/api/memory/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          meetings: meetings.map((m) => ({ label: m.label, transcript: m.transcript })),
          question: text,
          history: messages,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "model", content: data.answer ?? data.error }]);
    } catch {
      setMessages((prev) => [...prev, { role: "model", content: "Error — please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card title="Ask Your Organization" icon={<MessageCircle className="w-4 h-4" />} accent="purple">
      <div className="h-64 overflow-y-auto space-y-3 mb-3">
        {messages.length === 0 ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-500">
              Ask anything about your team's decisions, commitments, and patterns.
            </p>
            <div className="flex flex-wrap gap-2">
              {ORG_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="text-xs px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-full transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={`flex gap-2.5 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                  m.role === "user" ? "bg-violet-600" : "bg-slate-600"
                }`}
              >
                {m.role === "user" ? (
                  <User className="w-3 h-3 text-white" />
                ) : (
                  <Bot className="w-3 h-3 text-white" />
                )}
              </div>
              <div
                className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-violet-600 text-white rounded-tr-sm"
                    : "bg-slate-700 text-slate-200 rounded-tl-sm"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))
        )}
        {loading && (
          <div className="flex gap-2.5">
            <div className="w-6 h-6 rounded-full bg-slate-600 flex items-center justify-center mt-0.5 flex-shrink-0">
              <Bot className="w-3 h-3 text-white" />
            </div>
            <div className="px-3.5 py-2.5 rounded-2xl rounded-tl-sm bg-slate-700 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask about your team's history…"
          className="flex-1 bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
        />
        <button
          onClick={() => send()}
          disabled={!input.trim() || loading}
          className="w-10 h-10 bg-violet-600 hover:bg-violet-500 disabled:bg-slate-600 disabled:cursor-not-allowed rounded-xl flex items-center justify-center transition-all flex-shrink-0"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 text-white animate-spin" />
          ) : (
            <Send className="w-4 h-4 text-white" />
          )}
        </button>
      </div>
    </Card>
  );
}

export function TeamMemoryResults({
  analysis,
  meetings,
  onReset,
}: {
  analysis: TeamMemoryAnalysis;
  meetings: MeetingInput[];
  onReset: () => void;
}) {
  const health = analysis.team_health_score ?? 0;
  const critical = analysis.recommendations?.filter((r) => r.priority === "critical") ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="text-xl font-bold text-white">Team Intelligence Report</h2>
          <span className="text-xs text-slate-400 bg-slate-700 px-2.5 py-1 rounded-full">
            {analysis.total_meetings_analyzed} meetings · {analysis.date_range?.from} → {analysis.date_range?.to}
          </span>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          New analysis
        </button>
      </div>

      {/* Health Score Banner */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
        <div className="flex items-center gap-8 flex-wrap">
          <div className="flex items-end gap-3">
            <span className={`text-6xl font-black tabular-nums ${HEALTH_COLOR(health)}`}>
              {health}
            </span>
            <div className="pb-2">
              <p className="text-xs text-slate-500 uppercase tracking-wider">Team Health</p>
              <div className="w-32 bg-slate-600/50 rounded-full h-2 mt-1.5">
                <div
                  className={`h-2 rounded-full transition-all ${HEALTH_BAR(health)}`}
                  style={{ width: `${health}%` }}
                />
              </div>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-slate-300 leading-relaxed">{analysis.team_health_summary}</p>
          </div>
        </div>
      </div>

      {/* Critical Recommendations */}
      {critical.length > 0 && (
        <div className="space-y-2">
          {critical.map((r, i) => (
            <div
              key={i}
              className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl"
            >
              <ShieldAlert className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-300">{r.recommendation}</p>
                <p className="text-xs text-slate-400 mt-0.5">{r.rationale}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Commitment Breaches */}
        <Card
          title="Commitment Breaches"
          icon={<AlertTriangle className="w-4 h-4" />}
          accent="red"
        >
          {analysis.commitment_breaches?.length === 0 ? (
            <p className="text-slate-500 text-sm">No breaches detected.</p>
          ) : (
            <div className="space-y-3">
              {analysis.commitment_breaches?.map((b, i) => {
                const style = BREACH_STYLES[b.current_status as keyof typeof BREACH_STYLES] ?? BREACH_STYLES.at_risk;
                const Icon = style.icon;
                return (
                  <div key={i} className="p-3 bg-slate-700/30 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Icon className={`w-4 h-4 flex-shrink-0 ${style.cls}`} />
                        <span className="text-sm font-medium text-slate-200">{b.person}</span>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full bg-slate-600 ${style.cls}`}>
                        {b.times_repeated}× repeated
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 pl-6">{b.commitment}</p>
                    <p className="text-xs text-slate-600 pl-6">First in: {b.made_in}</p>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Recurring Dead-ends */}
        <Card
          title="Recurring Dead-ends"
          icon={<RefreshCw className="w-4 h-4" />}
          accent="yellow"
        >
          {analysis.recurring_deadends?.length === 0 ? (
            <p className="text-slate-500 text-sm">No recurring topics detected.</p>
          ) : (
            <div className="space-y-3">
              {analysis.recurring_deadends?.map((d, i) => (
                <div key={i} className="p-3 bg-slate-700/30 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-slate-200">{d.topic}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-400">
                      {d.times_discussed}× discussed
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{d.reason_unresolved}</p>
                  <p className="text-xs text-slate-600">First appeared: {d.first_appeared}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Person Drift Scores */}
      <Card title="Accountability Scores" icon={<Target className="w-4 h-4" />}>
        {analysis.person_drift_scores?.length === 0 ? (
          <p className="text-slate-500 text-sm">No individual data.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {analysis.person_drift_scores
              ?.sort((a, b) => b.drift_score - a.drift_score)
              .map((p, i) => {
                const score = p.drift_score ?? 0;
                const barColor = HEALTH_BAR(score);
                const textColor = HEALTH_COLOR(score);
                const TrendIcon = score >= 70 ? TrendingUp : score >= 40 ? Minus : TrendingDown;
                return (
                  <div key={i} className="p-4 bg-slate-700/30 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-200">{p.person}</span>
                      <div className="flex items-center gap-1">
                        <TrendIcon className={`w-3.5 h-3.5 ${textColor}`} />
                        <span className={`text-lg font-black tabular-nums ${textColor}`}>
                          {score}
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-600/50 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full ${barColor}`}
                        style={{ width: `${score}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{p.commitments_delivered}/{p.commitments_made} delivered</span>
                    </div>
                    <p className="text-xs text-slate-400 italic leading-snug">{p.pattern}</p>
                  </div>
                );
              })}
          </div>
        )}
      </Card>

      {/* Decision Timeline */}
      <Card title="Decision Timeline" icon={<Zap className="w-4 h-4" />}>
        {analysis.decision_timeline?.length === 0 ? (
          <p className="text-slate-500 text-sm">No decisions tracked.</p>
        ) : (
          <div className="space-y-2">
            {analysis.decision_timeline?.map((d, i) => {
              const statusStyle =
                DECISION_STATUS[d.status as keyof typeof DECISION_STATUS] ??
                DECISION_STATUS.in_progress;
              return (
                <div key={i} className="flex items-start gap-3 p-3 bg-slate-700/30 rounded-xl">
                  <div className="w-1 rounded-full bg-blue-500/50 self-stretch flex-shrink-0 min-h-[2rem]" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <p className="text-sm text-slate-200">{d.decision}</p>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full border flex-shrink-0 ${statusStyle.cls}`}
                      >
                        {statusStyle.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 flex-wrap">
                      <span>👤 {d.made_by}</span>
                      <span>📅 {d.date_hint}</span>
                      <span className="italic">{d.meeting_context}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Org Patterns + Key Risks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Organizational Patterns" icon={<RefreshCw className="w-4 h-4" />} accent="purple">
          <div className="space-y-2">
            {analysis.organizational_patterns?.map((p, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-slate-300">
                <span className="text-violet-400 font-bold flex-shrink-0 mt-0.5">→</span>
                {p}
              </div>
            ))}
          </div>
        </Card>

        <Card title="Key Risks" icon={<AlertTriangle className="w-4 h-4" />} accent="yellow">
          <div className="space-y-2">
            {analysis.key_risks?.map((r, i) => (
              <div
                key={i}
                className="flex items-start gap-2.5 p-2.5 bg-yellow-500/5 border border-yellow-500/20 rounded-lg"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-yellow-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-slate-300">{r}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* All Recommendations */}
      {analysis.recommendations?.filter((r) => r.priority !== "critical").length > 0 && (
        <Card title="Recommendations" icon={<Target className="w-4 h-4" />}>
          <div className="space-y-3">
            {analysis.recommendations
              .filter((r) => r.priority !== "critical")
              .map((r, i) => (
                <div
                  key={i}
                  className={`flex items-start gap-3 p-3 rounded-xl border ${
                    PRIORITY_STYLES[r.priority as keyof typeof PRIORITY_STYLES] ??
                    PRIORITY_STYLES.medium
                  }`}
                >
                  <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-700/50 flex-shrink-0 mt-0.5">
                    {r.priority}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{r.recommendation}</p>
                    <p className="text-xs opacity-75 mt-0.5">{r.rationale}</p>
                  </div>
                </div>
              ))}
          </div>
        </Card>
      )}

      {/* Ask Your Organization */}
      <OrgQA meetings={meetings} />
    </div>
  );
}
