"use client";

import { useState, useCallback } from "react";
import { Plus, Trash2, Sparkles, Loader2, Brain, X } from "lucide-react";
import Link from "next/link";
import { MeetingInput, TeamMemoryAnalysis } from "@/types/memory";
import { TeamMemoryResults } from "@/components/memory/TeamMemoryResults";

const SAMPLE_MEETINGS: Omit<MeetingInput, "id">[] = [
  {
    label: "Sprint Planning — Week 12",
    transcript: `[00:00] Sarah (Product Lead): Let's kick off sprint planning. We need to nail down priorities.
[00:15] Marcus (Backend): Quick flag — the auth service bug is still open from last sprint. I've been pulled into the infrastructure migration.
[00:30] Sarah: That auth bug closes this sprint, no exceptions. Marcus, commit to Friday?
[00:38] Marcus: Yes. I'll block Thursday and Friday. Friday it's done.
[01:00] Sarah: Good. Big picture — we're targeting Q3 for the v2 launch. Eight weeks out. What's the path?
[01:15] James (PM): I need to finish user research first. Six interviews scheduled. Synthesis doc by next Wednesday.
[01:30] Sarah: Wednesday for research, Friday for auth. Marcus, also own the database schema migration for v2?
[01:45] Marcus: Should be fine. Two weeks is plenty.
[02:00] Alex (Frontend): Flag — mobile is significantly more complex than estimated. We may need to choose between mobile and web for Q3.
[02:15] Sarah: Decision: prioritize web for Q3, mobile becomes Q4. Everyone aligned?
[02:20] All: Yes.
[02:30] Sarah: Recap — Marcus fixes auth by Friday and owns DB migration. James delivers research by Wednesday. Alex scopes web-only.`,
  },
  {
    label: "Sprint Review — Week 12",
    transcript: `[00:00] Sarah: Sprint retrospective. Auth bug — Marcus?
[00:05] Marcus: Not done. Got pulled into a production incident Wednesday. I'll have it done by Tuesday next week. Promise.
[00:15] Sarah: That's the second sprint it's been open. What do we need?
[00:20] Marcus: Just time. Tuesday, no question.
[00:30] Sarah: James — user research?
[00:35] James: Four of six interviews done. Two people rescheduled. Full synthesis by end of this week.
[00:45] Sarah: Q3 v2 timeline — still tracking?
[00:50] Alex: Honestly, it's tight. We've lost a week on auth. Still no research to finalize specs.
[01:00] Sarah: What does that mean for the date?
[01:05] Alex: We need to reduce scope. We can hit Q3 if we cut the new analytics dashboard.
[01:15] Sarah: Decision: v2 launches Q3 with analytics dashboard cut. Marcus — Tuesday for auth is a hard deadline. James — end of week for research, no extensions.
[01:25] Marcus: Tuesday.
[01:30] James: Done.`,
  },
  {
    label: "Emergency Sync — Week 13",
    transcript: `[00:00] Sarah: Calling this because we have a problem. Auth bug is still open. Marcus?
[00:08] Marcus: I know. There was a server incident that took most of Tuesday. I have a fix 80% ready. I can finish it today — this Friday.
[00:15] Sarah: Marcus, this has been open for three weeks. It was supposed to be done two Fridays ago.
[00:20] Marcus: Friday. I will not leave without shipping it.
[00:30] Sarah: James — research?
[00:35] James: Still incomplete. One person keeps rescheduling. By Monday for sure.
[00:40] Sarah: Q3 launch is now officially at risk. Alex — honest timeline?
[00:50] Alex: Without auth and research we can't finalize specs. Realistically, full v2 is Q4. We could do a limited web beta in Q3.
[01:00] Sarah: Decision: v2 full launch moves to Q4. Limited web beta Q3, invite-only. Marcus — auth today, done, no more extensions.
[01:15] Marcus: Done today.
[01:20] Sarah: DB migration status, Marcus?
[01:25] Marcus: Haven't started. Been focused on auth.
[01:30] Sarah: That needs to start next week. It's a hard dependency for v2.`,
  },
  {
    label: "Weekly Standup — Week 14",
    transcript: `[00:00] Sarah: Auth bug.
[00:02] Marcus: Done. Merged and deployed. Finally.
[00:05] Sarah: Good. Four weeks for a bug estimated at two days. We'll do a retrospective on that. James — research?
[00:10] James: Complete. Synthesis doc in Notion. Key finding: users want real-time collaboration we didn't plan for. That's a big scope implication.
[00:20] Sarah: DB migration, Marcus.
[00:25] Marcus: Started yesterday. About three days of work.
[00:30] Sarah: New issue — Priya flagged database performance degradation in production. Response times up 40% this week.
[00:40] Marcus: That's related to migration prep. I'll look at it today.
[00:45] Alex: If not resolved, it blocks the Q3 beta.
[00:50] Sarah: Marcus — DB performance is P0. Migration waits.
[00:55] Marcus: On it.
[01:00] Sarah: Investor demo in three weeks. We need a stable build by then. Everyone clear on that dependency?
[01:05] All: Yes.
[01:10] Sarah: Also — the real-time collaboration finding from James is significant. We need a product decision about whether to include it. James and Alex, come to Thursday's planning meeting with a recommendation.
[01:20] James: Will do.
[01:25] Sarah: Q4 launch planning is Thursday. Come with estimates. And Marcus — if the DB performance issue isn't resolved by EOD tomorrow, we're escalating.`,
  },
];

function MeetingCard({
  meeting,
  index,
  onChange,
  onRemove,
  canRemove,
}: {
  meeting: MeetingInput;
  index: number;
  onChange: (id: string, field: "label" | "transcript", value: string) => void;
  onRemove: (id: string) => void;
  canRemove: boolean;
}) {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1">
          <span className="w-6 h-6 bg-blue-600/20 text-blue-400 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
            {index + 1}
          </span>
          <input
            value={meeting.label}
            onChange={(e) => onChange(meeting.id, "label", e.target.value)}
            placeholder={`Meeting ${index + 1} (optional label)`}
            className="flex-1 bg-transparent text-slate-200 text-sm placeholder-slate-600 focus:outline-none"
          />
        </div>
        {canRemove && (
          <button
            onClick={() => onRemove(meeting.id)}
            className="text-slate-600 hover:text-red-400 transition-colors flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      <textarea
        value={meeting.transcript}
        onChange={(e) => onChange(meeting.id, "transcript", e.target.value)}
        placeholder="Paste meeting transcript here…"
        className="w-full h-32 bg-slate-700/40 border border-slate-600/50 rounded-lg px-3 py-2.5 text-slate-300 placeholder-slate-600 text-xs resize-none focus:outline-none focus:ring-1 focus:ring-blue-500/50 transition-all"
      />
    </div>
  );
}

function newMeeting(): MeetingInput {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, label: "", transcript: "" };
}

const STEPS = [
  { label: "Sending all meetings to Gemini in one call", detail: "2M token context window" },
  { label: "Reading across full meeting history", detail: "cross-document reasoning" },
  { label: "Detecting commitment patterns", detail: "promise vs. delivery tracking" },
  { label: "Scoring accountability per person", detail: "drift score calculation" },
  { label: "Identifying recurring dead-ends", detail: "topic recurrence analysis" },
  { label: "Building team intelligence report", detail: "Gemini 2.5 Flash" },
];

export default function MemoryPage() {
  const [meetings, setMeetings] = useState<MeetingInput[]>([newMeeting(), newMeeting()]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [analysis, setAnalysis] = useState<TeamMemoryAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadSamples = () => {
    setMeetings(
      SAMPLE_MEETINGS.map((m) => ({
        ...m,
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      }))
    );
  };

  const addMeeting = () => setMeetings((prev) => [...prev, newMeeting()]);

  const removeMeeting = (id: string) =>
    setMeetings((prev) => prev.filter((m) => m.id !== id));

  const updateMeeting = (id: string, field: "label" | "transcript", value: string) =>
    setMeetings((prev) => prev.map((m) => (m.id === id ? { ...m, [field]: value } : m)));

  const filled = meetings.filter((m) => m.transcript.trim().length > 0);
  const canAnalyze = !isAnalyzing && filled.length >= 2;

  const analyze = useCallback(async () => {
    if (!canAnalyze) return;
    setIsAnalyzing(true);
    setError(null);
    setAnalysis(null);
    setStepIdx(0);

    const interval = setInterval(
      () => setStepIdx((i) => Math.min(i + 1, STEPS.length - 1)),
      4000
    );

    try {
      const res = await fetch("/api/memory/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          meetings: filled.map((m) => ({ label: m.label, transcript: m.transcript })),
        }),
      });
      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error ?? "Analysis failed.");
      }
      setAnalysis(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      clearInterval(interval);
      setIsAnalyzing(false);
    }
  }, [canAnalyze, filled]);

  const reset = () => {
    setAnalysis(null);
    setMeetings([newMeeting(), newMeeting()]);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-white font-bold text-lg tracking-tight">MeetIQ</span>
            </Link>
            <nav className="flex gap-1 p-1 bg-slate-800 border border-slate-700 rounded-lg">
              <Link
                href="/"
                className="px-3 py-1.5 rounded-md text-sm text-slate-400 hover:text-slate-200 transition-colors"
              >
                Single Meeting
              </Link>
              <span className="px-3 py-1.5 rounded-md text-sm font-medium bg-slate-700 text-white">
                Team Memory
              </span>
            </nav>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-800 border border-slate-700 rounded-full px-3 py-1.5">
            <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-pulse" />
            Gemini 2.5 Flash · 2M context
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {!analysis ? (
          <div className="max-w-3xl mx-auto">
            {/* Hero */}
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-full px-4 py-1.5 text-xs text-violet-400 font-medium mb-6">
                <Brain className="w-3.5 h-3.5" />
                Organizational Intelligence
              </div>
              <h1 className="text-4xl font-bold text-white mb-4 leading-tight">
                Your team has{" "}
                <span className="text-violet-400">amnesia.</span>
              </h1>
              <p className="text-slate-400 text-lg leading-relaxed max-w-xl mx-auto">
                Upload multiple meetings. Gemini reads them all in one call — up to 2 million
                tokens — and surfaces the patterns your team can't see: broken promises,
                recurring dead-ends, accountability gaps.
              </p>
            </div>

            {/* Meeting inputs */}
            <div className="space-y-3 mb-4">
              {meetings.map((m, i) => (
                <MeetingCard
                  key={m.id}
                  meeting={m}
                  index={i}
                  onChange={updateMeeting}
                  onRemove={removeMeeting}
                  canRemove={meetings.length > 2}
                />
              ))}
            </div>

            <div className="flex items-center justify-between mb-6">
              <div className="flex gap-3">
                <button
                  onClick={addMeeting}
                  className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add meeting
                </button>
                {meetings.length > 2 && (
                  <button
                    onClick={() => setMeetings([newMeeting(), newMeeting()])}
                    className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Clear all
                  </button>
                )}
              </div>
              <button
                onClick={loadSamples}
                className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
              >
                Load 4 connected sample meetings →
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              onClick={analyze}
              disabled={!canAnalyze}
              className="w-full py-4 px-6 bg-violet-600 hover:bg-violet-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2.5"
            >
              {isAnalyzing ? (
                <div className="w-full space-y-2">
                  {STEPS.map((s, i) => (
                    <div key={i} className="flex items-center gap-3">
                      {i < stepIdx ? (
                        <span className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-[9px] font-bold">✓</span>
                        </span>
                      ) : i === stepIdx ? (
                        <Loader2 className="w-4 h-4 text-violet-400 animate-spin flex-shrink-0" />
                      ) : (
                        <span className="w-4 h-4 rounded-full border border-slate-500 flex-shrink-0" />
                      )}
                      <span className={`text-sm ${i <= stepIdx ? "text-white" : "text-slate-500"}`}>
                        {s.label}
                      </span>
                      {i === stepIdx && (
                        <span className="ml-auto text-xs text-violet-300/70 hidden sm:inline">
                          {s.detail}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <Brain className="w-4 h-4" />
                  Analyze {filled.length >= 2 ? `${filled.length} Meetings` : "Team Memory"}
                  {filled.length >= 2 && (
                    <span className="text-violet-300 text-xs font-normal">
                      ~{(filled.reduce((a, m) => a + m.transcript.length, 0) / 4).toLocaleString()} tokens
                    </span>
                  )}
                </>
              )}
            </button>

            {!canAnalyze && !isAnalyzing && (
              <p className="text-center text-xs text-slate-600 mt-2">
                Add at least 2 meetings with transcripts to analyze
              </p>
            )}

            {/* Stats */}
            <div className="mt-8 grid grid-cols-3 gap-4">
              {[
                { label: "2M token context", desc: "All meetings in one call" },
                { label: "Cross-meeting patterns", desc: "What individuals can't see" },
                { label: "Accountability scoring", desc: "Promise vs. delivery rates" },
              ].map((f) => (
                <div
                  key={f.label}
                  className="text-center p-4 bg-slate-800/30 border border-slate-700/50 rounded-xl"
                >
                  <p className="text-sm font-medium text-slate-300">{f.label}</p>
                  <p className="text-xs text-slate-500 mt-1">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <TeamMemoryResults analysis={analysis} meetings={meetings.filter(m => m.transcript.trim())} onReset={reset} />
        )}
      </main>
    </div>
  );
}
