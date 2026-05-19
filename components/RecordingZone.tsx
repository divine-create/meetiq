"use client";

import { useState, useRef, useCallback } from "react";
import { Mic, Square, Mic2, CheckCircle } from "lucide-react";

interface RecordingZoneProps {
  onRecordingComplete: (file: File) => void;
  recordedFile: File | null;
  onClear: () => void;
}

function formatDuration(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export function RecordingZone({ onRecordingComplete, recordedFile, onClear }: RecordingZoneProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      chunksRef.current = [];

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const file = new File([blob], `recording-${Date.now()}.webm`, { type: "audio/webm" });
        onRecordingComplete(file);
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) clearInterval(timerRef.current);
      };

      mr.start(500);
      setIsRecording(true);
      setDuration(0);
      timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000);
    } catch {
      setError("Microphone access denied. Allow it in your browser settings.");
    }
  }, [onRecordingComplete]);

  const stop = useCallback(() => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);
  }, []);

  if (recordedFile) {
    return (
      <div className="flex items-center justify-between p-4 bg-green-500/10 border border-green-500/30 rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-green-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-200">Recording ready</p>
            <p className="text-xs text-slate-500">
              {(recordedFile.size / 1024).toFixed(1)} KB · audio/webm
            </p>
          </div>
        </div>
        <button onClick={onClear} className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
          Re-record
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-40 border-2 border-dashed border-slate-600 rounded-xl bg-slate-700/20">
      {error && <p className="text-xs text-red-400 mb-3 text-center px-4">{error}</p>}
      {isRecording ? (
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
            <span className="text-white font-mono text-xl tabular-nums">
              {formatDuration(duration)}
            </span>
          </div>
          <button
            onClick={stop}
            className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-sm font-semibold transition-all"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            Stop Recording
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <button
            onClick={start}
            className="w-14 h-14 bg-blue-600 hover:bg-blue-500 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-lg shadow-blue-500/25"
          >
            <Mic className="w-6 h-6 text-white" />
          </button>
          <p className="text-sm text-slate-400">Click to start recording</p>
          <p className="text-xs text-slate-600 flex items-center gap-1">
            <Mic2 className="w-3 h-3" /> Microphone access required
          </p>
        </div>
      )}
    </div>
  );
}
