"use client";

import { useCallback, useState } from "react";
import { Upload, Mic, Video, FileText, X } from "lucide-react";

interface UploadZoneProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function UploadZone({ file, onFileSelect }: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) onFileSelect(dropped);
    },
    [onFileSelect]
  );

  if (file) {
    const isAudio = file.type.startsWith("audio/");
    const isVideo = file.type.startsWith("video/");
    const Icon = isAudio ? Mic : isVideo ? Video : FileText;

    return (
      <div className="flex items-center justify-between p-4 bg-slate-700/30 border border-slate-600 rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Icon className="w-5 h-5 text-blue-400" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate max-w-xs">
              {file.name}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">{formatBytes(file.size)}</p>
          </div>
        </div>
        <button
          onClick={() => onFileSelect(null)}
          className="text-slate-500 hover:text-slate-300 transition-colors ml-4"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`flex flex-col items-center justify-center h-40 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
        isDragging
          ? "border-blue-400 bg-blue-500/10"
          : "border-slate-600 hover:border-slate-500 bg-slate-700/20 hover:bg-slate-700/30"
      }`}
    >
      <input
        type="file"
        className="hidden"
        accept="audio/*,video/*,.pdf,.txt"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFileSelect(f);
        }}
      />
      <Upload
        className={`w-7 h-7 mb-3 transition-colors ${
          isDragging ? "text-blue-400" : "text-slate-500"
        }`}
      />
      <p className="text-sm text-slate-400">
        <span className="text-blue-400 font-medium">Choose a file</span> or drag & drop
      </p>
      <p className="text-xs text-slate-600 mt-1.5">MP3 · MP4 · WAV · MOV · PDF · TXT</p>
    </label>
  );
}
