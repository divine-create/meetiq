"use client";

import { useState, useCallback } from "react";
import { Sparkles, Loader2, Zap } from "lucide-react";
import Link from "next/link";
import { UploadZone } from "@/components/UploadZone";
import { RecordingZone } from "@/components/RecordingZone";
import { MeetingResults } from "@/components/MeetingResults";
import { MeetingAnalysis } from "@/types/meeting";

const SAMPLE_TRANSCRIPT = `[00:00:02] Sarah (Engineering Lead): Good morning everyone. Let's get started. We have a lot to cover today.

[00:00:15] Marcus (Product Manager): Before we start, I wanted to flag that the Q3 deployment is still showing issues in staging.

[00:00:30] Sarah: Right, let's add that to the agenda. Sprint review first — we completed 18 of 23 story points. The Salesforce API integration is done, but the dashboard refactor is at 60%.

[00:01:45] Priya (Design Lead): The dashboard delay is partly on my end — I need to finalize component specs. Marcus, can you review the mockups I sent yesterday?

[00:02:10] Marcus: Yes, I'll review them today and get back to you by EOD.

[00:02:30] Sarah: Good. Decision point — do we delay the full dashboard to Q4 or ship it partially?

[00:03:15] Marcus: Given customer feedback, we need at least the analytics view by end of October. Revenue team is asking for it.

[00:03:45] Sarah: Agreed. Analytics view ships October 31st, full dashboard moves to Q4. James, can you update the roadmap?

[00:04:00] James (PM): Will do. I'll get the updated roadmap to stakeholders by Thursday.

[00:04:20] Sarah: Now the Q3 staging issue Marcus flagged. Root cause?

[00:04:35] Marcus: Memory leak in the background worker. Identified yesterday. Estimated 2 days to fix.

[00:05:00] Sarah: That's a blocker for the Thursday release window. Alex, can you pick this up today?

[00:05:40] Alex (Backend Engineer): Already on it. Should have a fix by tomorrow EOD.

[00:06:00] Sarah: Perfect. Q3 release moves to Friday pending Alex's fix. Next — Q4 budget. Finance wants to cut contractor spend by 20%. Thoughts?

[00:06:45] Marcus: That impacts the iOS rewrite timeline. We need those contractors for mobile.

[00:07:10] Sarah: Let's document the risk and escalate. James, can you prepare a budget impact analysis?

[00:07:30] James: Sure — ready by Wednesday for the leadership sync.

[00:07:55] Priya: One more thing — design system tokens aren't finalized. It's blocking three components. I need engineering sign-off on the proposed changes.

[00:08:15] Sarah: Alex, can you review Priya's design system proposal today?

[00:08:20] Alex: Yes, I'll look at it this afternoon.

[00:08:30] Sarah: Great. Next meeting Thursday same time. Thanks everyone.`;

type InputMode = "file" | "text" | "record";

export default function Home() {
  const [inputMode, setInputMode] = useState<InputMode>("file");
  const [file, setFile] = useState<File | null>(null);
  const [transcript, setTranscript] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [analysis, setAnalysis] = useState<MeetingAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ANALYSIS_STEPS = [
    { label: "Uploading to Gemini Files API", detail: "multimodal processing" },
    { label: "Identifying participants & topics", detail: "entity extraction" },
    { label: "Extracting decisions & action items", detail: "structured output schema" },
    { label: "Scoring meeting efficiency", detail: "A–F grading" },
    { label: "Drafting follow-up email", detail: "long-form generation" },
    { label: "Building intelligence report", detail: "Gemini 2.5 Flash" },
  ];

  const canSubmit =
    !isAnalyzing &&
    (inputMode === "file" || inputMode === "record" ? !!file : transcript.trim().length > 0);

  const analyze = useCallback(async () => {
    if (!canSubmit) return;
    setIsAnalyzing(true);
    setError(null);
    setAnalysis(null);
    setStepIdx(0);

    const interval = setInterval(
      () => setStepIdx((i) => Math.min(i + 1, ANALYSIS_STEPS.length - 1)),
      5000
    );

    try {
      const formData = new FormData();
      if ((inputMode === "file" || inputMode === "record") && file) {
        formData.append("file", file);
      } else {
        formData.append("transcript", transcript);
      }

      const res = await fetch("/api/analyze", { method: "POST", body: formData });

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
  }, [canSubmit, inputMode, file, transcript]);

  const reset = () => {
    setAnalysis(null);
    setFile(null);
    setTranscript("");
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-700/50 bg-slate-900/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="text-white font-bold text-lg tracking-tight">MeetIQ</span>
            </div>
            <nav className="flex gap-1 p-1 bg-slate-800 border border-slate-700 rounded-lg">
              <span className="px-3 py-1.5 rounded-md text-sm font-medium bg-slate-700 text-white">
                Single Meeting
              </span>
              <Link
                href="/memory"
                className="px-3 py-1.5 rounded-md text-sm text-slate-400 hover:text-slate-200 transition-colors"
              >
                Team Memory
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-800 border border-slate-700 rounded-full px-3 py-1.5">
            <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
            Gemini 2.5 Flash
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {!analysis ? (
          <div className="max-w-2xl mx-auto">
            {/* Hero */}
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1.5 text-xs text-blue-400 font-medium mb-6">
                <Sparkles className="w-3.5 h-3.5" />
                Enterprise Meeting Intelligence
              </div>
              <h1 className="text-4xl font-bold text-white mb-4 leading-tight">
                Turn meetings into{" "}
                <span className="text-blue-400">decisions</span>
              </h1>
              <p className="text-slate-400 text-lg leading-relaxed">
                Upload a recording or paste a transcript. Get a structured
                breakdown — decisions, action items, risks, and a follow-up
                email — in seconds.
              </p>
            </div>

            {/* Upload card */}
            <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6">
              {/* Tabs */}
              <div className="flex gap-1 p-1 bg-slate-700/50 rounded-xl mb-6">
                {(["file", "record", "text"] as InputMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => { setInputMode(mode); setFile(null); }}
                    className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                      inputMode === mode
                        ? "bg-slate-600 text-white shadow-sm"
                        : "text-slate-400 hover:text-slate-300"
                    }`}
                  >
                    {mode === "file" ? "Upload" : mode === "record" ? "🎙 Record" : "Paste"}
                  </button>
                ))}
              </div>

              {inputMode === "file" ? (
                <UploadZone file={file} onFileSelect={setFile} />
              ) : inputMode === "record" ? (
                <RecordingZone
                  onRecordingComplete={(f) => setFile(f)}
                  recordedFile={file}
                  onClear={() => setFile(null)}
                />
              ) : (
                <div className="space-y-2">
                  <textarea
                    value={transcript}
                    onChange={(e) => setTranscript(e.target.value)}
                    placeholder="Paste your meeting transcript here…"
                    className="w-full h-48 bg-slate-700/50 border border-slate-600 rounded-xl px-4 py-3 text-slate-200 placeholder-slate-500 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                  />
                  <button
                    onClick={() => setTranscript(SAMPLE_TRANSCRIPT)}
                    className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    Try sample meeting →
                  </button>
                </div>
              )}

              {error && (
                <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
                  {error}
                </div>
              )}

              {isAnalyzing ? (
                <div className="mt-6 p-4 bg-slate-700/30 border border-slate-600/50 rounded-xl space-y-2">
                  {ANALYSIS_STEPS.map((s, i) => (
                    <div key={i} className="flex items-center gap-3">
                      {i < stepIdx ? (
                        <span className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-[9px] font-bold">✓</span>
                        </span>
                      ) : i === stepIdx ? (
                        <Loader2 className="w-4 h-4 text-blue-400 animate-spin flex-shrink-0" />
                      ) : (
                        <span className="w-4 h-4 rounded-full border border-slate-600 flex-shrink-0" />
                      )}
                      <span className={`text-sm ${i <= stepIdx ? "text-slate-200" : "text-slate-600"}`}>
                        {s.label}
                      </span>
                      {i === stepIdx && (
                        <span className="ml-auto text-xs text-blue-400/70">{s.detail}</span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <button
                  onClick={analyze}
                  disabled={!canSubmit}
                  className="mt-6 w-full py-3.5 px-6 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2.5 text-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  Analyze Meeting
                </button>
              )}
            </div>

            {/* Gemini capability badges */}
            <div className="mt-6 flex flex-wrap gap-2 justify-center">
              {[
                { badge: "Files API", desc: "Audio · Video · PDF" },
                { badge: "Response Schema", desc: "Structured JSON output" },
                { badge: "2M Token Context", desc: "Full meeting history" },
                { badge: "Multi-turn Chat", desc: "Ask your meeting" },
              ].map((f) => (
                <div
                  key={f.badge}
                  className="flex items-center gap-2 px-3 py-1.5 bg-slate-800/60 border border-slate-700/50 rounded-full"
                >
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                  <span className="text-xs font-medium text-slate-300">{f.badge}</span>
                  <span className="text-xs text-slate-600">{f.desc}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <MeetingResults analysis={analysis} onReset={reset} />
        )}
      </main>
    </div>
  );
}
