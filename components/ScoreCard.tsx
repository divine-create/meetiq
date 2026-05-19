"use client";

import { MeetingScore } from "@/types/meeting";

const GRADE_STYLES: Record<string, { bg: string; text: string; ring: string }> = {
  A: { bg: "bg-green-500/20", text: "text-green-400", ring: "ring-green-500/40" },
  B: { bg: "bg-blue-500/20", text: "text-blue-400", ring: "ring-blue-500/40" },
  C: { bg: "bg-yellow-500/20", text: "text-yellow-400", ring: "ring-yellow-500/40" },
  D: { bg: "bg-orange-500/20", text: "text-orange-400", ring: "ring-orange-500/40" },
  F: { bg: "bg-red-500/20", text: "text-red-400", ring: "ring-red-500/40" },
};

function scoreColor(n: number): string {
  if (n >= 80) return "text-green-400";
  if (n >= 60) return "text-yellow-400";
  if (n >= 40) return "text-orange-400";
  return "text-red-400";
}

function scoreBarColor(n: number): string {
  if (n >= 80) return "bg-green-500";
  if (n >= 60) return "bg-yellow-500";
  if (n >= 40) return "bg-orange-500";
  return "bg-red-500";
}

export function ScoreCard({ score }: { score: MeetingScore }) {
  const gradeKey = score.meeting_grade?.charAt(0).toUpperCase() ?? "C";
  const gradeStyle = GRADE_STYLES[gradeKey] ?? GRADE_STYLES["C"];
  const pct = Math.min(100, Math.max(0, score.efficiency_score ?? 0));

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
        Meeting Efficiency
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Score */}
        <div className="bg-slate-700/40 rounded-xl p-4 flex flex-col items-center gap-2">
          <span className={`text-4xl font-black tabular-nums ${scoreColor(pct)}`}>{pct}</span>
          <div className="w-full bg-slate-600/50 rounded-full h-1.5">
            <div
              className={`h-1.5 rounded-full transition-all ${scoreBarColor(pct)}`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-xs text-slate-500">Efficiency Score</span>
        </div>

        {/* Grade */}
        <div className="bg-slate-700/40 rounded-xl p-4 flex flex-col items-center gap-2">
          <span
            className={`text-4xl font-black ring-2 ring-offset-2 ring-offset-slate-700/40 w-14 h-14 flex items-center justify-center rounded-full ${gradeStyle.bg} ${gradeStyle.text} ${gradeStyle.ring}`}
          >
            {gradeKey}
          </span>
          <span className="text-xs text-slate-500">Meeting Grade</span>
        </div>

        {/* Time Wasted */}
        <div className="bg-slate-700/40 rounded-xl p-4 flex flex-col items-center gap-2 text-center">
          <span className="text-xl font-bold text-slate-200 leading-tight">
            {score.time_wasted_estimate ?? "—"}
          </span>
          <span className="text-xs text-slate-500">Time Wasted</span>
        </div>

        {/* Decisions/hr */}
        <div className="bg-slate-700/40 rounded-xl p-4 flex flex-col items-center gap-2">
          <span className="text-4xl font-black text-slate-200">
            {score.decisions_per_hour != null ? score.decisions_per_hour.toFixed(1) : "—"}
          </span>
          <span className="text-xs text-slate-500">Decisions / hr</span>
        </div>
      </div>

      {score.grade_reason && (
        <p className="mt-4 text-sm text-slate-400 italic border-t border-slate-700 pt-3">
          "{score.grade_reason}"
        </p>
      )}
    </div>
  );
}
