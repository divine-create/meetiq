"use client";

import { useState } from "react";
import { MeetingAnalysis } from "@/types/meeting";
import { ScoreCard } from "@/components/ScoreCard";
import { MeetingChat } from "@/components/MeetingChat";
import { ActionTracker, useActionTracker } from "@/components/ActionTracker";
import {
  RotateCcw,
  Copy,
  Check,
  AlertTriangle,
  Target,
  Users,
  Clock,
  MessageSquare,
  ChevronRight,
  Mail,
  Calendar,
  PlusCircle,
} from "lucide-react";

const PRIORITY_STYLES = {
  high: "bg-red-500/20 text-red-400 border-red-500/30",
  medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  low: "bg-green-500/20 text-green-400 border-green-500/30",
};

const SENTIMENT = {
  positive: { cls: "bg-green-500/20 text-green-400 border-green-500/30", label: "Positive" },
  neutral: { cls: "bg-slate-500/20 text-slate-400 border-slate-600", label: "Neutral" },
  tense: { cls: "bg-red-500/20 text-red-400 border-red-500/30", label: "Tense" },
};

function Card({
  title,
  icon,
  children,
  action,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-blue-400">{icon}</span>
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            {title}
          </h3>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
    >
      {copied ? (
        <Check className="w-3.5 h-3.5 text-green-400" />
      ) : (
        <Copy className="w-3.5 h-3.5" />
      )}
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

export function MeetingResults({
  analysis,
  onReset,
}: {
  analysis: MeetingAnalysis;
  onReset: () => void;
}) {
  const { add: addToTracker } = useActionTracker();
  const [saved, setSaved] = useState(false);

  const saveAllToTracker = () => {
    addToTracker(
      analysis.action_items.map((a) => ({
        task: a.task,
        owner: a.owner,
        deadline: a.deadline,
        priority: a.priority as "high" | "medium" | "low",
      }))
    );
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    window.dispatchEvent(new Event("storage"));
  };
  const sentimentKey = analysis.meeting_sentiment?.toLowerCase().includes("positive") ||
    analysis.meeting_sentiment?.toLowerCase().includes("productive")
      ? "positive"
      : analysis.meeting_sentiment?.toLowerCase().includes("tense") ||
        analysis.meeting_sentiment?.toLowerCase().includes("conflict")
      ? "tense"
      : "neutral";
  const sentiment = SENTIMENT[sentimentKey as keyof typeof SENTIMENT];
  const sentimentLabel = analysis.meeting_sentiment ?? "Neutral";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="text-xl font-bold text-white">Meeting Analysis</h2>
          <span
            className={`text-xs px-2.5 py-1 rounded-full border font-medium ${sentiment.cls}`}
          >
            {sentimentLabel}
          </span>
          {analysis.estimated_duration_minutes && (
            <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-slate-700 text-slate-400">
              <Clock className="w-3 h-3" />~{analysis.estimated_duration_minutes} min
            </span>
          )}
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          New analysis
        </button>
      </div>

      {/* Scorecard */}
      {analysis.score && <ScoreCard score={analysis.score} />}

      {/* Summary */}
      <Card title="Executive Summary" icon={<MessageSquare className="w-4 h-4" />}>
        <p className="text-slate-300 leading-relaxed">{analysis.summary}</p>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Key Decisions */}
          <Card title="Key Decisions" icon={<Target className="w-4 h-4" />}>
            {analysis.key_decisions.length === 0 ? (
              <p className="text-slate-500 text-sm">No explicit decisions recorded.</p>
            ) : (
              <div className="space-y-3">
                {analysis.key_decisions.map((d, i) => (
                  <div
                    key={i}
                    className="flex gap-3 p-3 bg-slate-700/30 rounded-xl"
                  >
                    <div className="w-1 rounded-full bg-blue-500 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-slate-200">{d.decision}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{d.context}</p>
                      {d.owner && (
                        <p className="text-xs text-blue-400 mt-1.5">Owner: {d.owner}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Action Items */}
          <Card
            title="Action Items"
            icon={<ChevronRight className="w-4 h-4" />}
            action={
              analysis.action_items.length > 0 ? (
                <button
                  onClick={saveAllToTracker}
                  className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {saved ? (
                    <Check className="w-3.5 h-3.5 text-green-400" />
                  ) : (
                    <PlusCircle className="w-3.5 h-3.5" />
                  )}
                  {saved ? "Saved!" : "Save to tracker"}
                </button>
              ) : undefined
            }
          >
            {analysis.action_items.length === 0 ? (
              <p className="text-slate-500 text-sm">No action items identified.</p>
            ) : (
              <div className="space-y-2">
                {analysis.action_items.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 p-3 bg-slate-700/30 rounded-xl"
                  >
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full border font-medium flex-shrink-0 mt-0.5 ${
                        PRIORITY_STYLES[
                          item.priority as keyof typeof PRIORITY_STYLES
                        ] ?? PRIORITY_STYLES.medium
                      }`}
                    >
                      {item.priority}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-200">{item.task}</p>
                      <div className="flex flex-wrap items-center gap-3 mt-1.5">
                        {item.owner && (
                          <span className="text-xs text-slate-400">
                            👤 {item.owner}
                          </span>
                        )}
                        {item.deadline && (
                          <span className="text-xs text-slate-400">
                            📅 {item.deadline}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Blockers */}
          {analysis.blockers.length > 0 && (
            <Card
              title="Blockers & Risks"
              icon={<AlertTriangle className="w-4 h-4 text-yellow-400" />}
            >
              <div className="space-y-2">
                {analysis.blockers.map((b, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2.5 p-3 bg-yellow-500/5 border border-yellow-500/20 rounded-xl"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-yellow-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-slate-300">{b}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Participants */}
          <Card title="Participants" icon={<Users className="w-4 h-4" />}>
            <div className="flex flex-wrap gap-2">
              {analysis.participants.map((p, i) => (
                <span
                  key={i}
                  className="text-xs px-2.5 py-1 bg-slate-700 border border-slate-600 rounded-full text-slate-300"
                >
                  {p}
                </span>
              ))}
            </div>
          </Card>

          {/* Topics */}
          <Card title="Topics Discussed" icon={<MessageSquare className="w-4 h-4" />}>
            <div className="flex flex-wrap gap-2">
              {analysis.topics_discussed.map((t, i) => (
                <span
                  key={i}
                  className="text-xs px-2.5 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400"
                >
                  {t}
                </span>
              ))}
            </div>
          </Card>

          {/* Next Agenda */}
          {analysis.next_meeting_agenda.length > 0 && (
            <Card
              title="Suggested Next Agenda"
              icon={<Calendar className="w-4 h-4" />}
            >
              <ol className="space-y-2">
                {analysis.next_meeting_agenda.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-sm text-slate-300"
                  >
                    <span className="text-blue-400 font-semibold flex-shrink-0">
                      {i + 1}.
                    </span>
                    {item}
                  </li>
                ))}
              </ol>
            </Card>
          )}
        </div>
      </div>

      {/* Follow-up Email */}
      {analysis.follow_up_email && (
        <Card
          title="Follow-up Email Draft"
          icon={<Mail className="w-4 h-4" />}
          action={<CopyButton text={analysis.follow_up_email} />}
        >
          <pre className="text-sm text-slate-300 whitespace-pre-wrap font-sans bg-slate-700/30 rounded-xl p-4 leading-relaxed">
            {analysis.follow_up_email}
          </pre>
        </Card>
      )}

      {/* Action Tracker */}
      <ActionTracker />

      {/* Ask Your Meeting */}
      {analysis.transcript && <MeetingChat transcript={analysis.transcript} />}
    </div>
  );
}
