"use client";

import { useState, useEffect } from "react";
import { CheckCircle2, Circle, Trash2, ClipboardList } from "lucide-react";
import { TrackedAction } from "@/types/meeting";

const STORAGE_KEY = "meetiq_actions";

const PRIORITY_DOT: Record<string, string> = {
  high: "bg-red-400",
  medium: "bg-yellow-400",
  low: "bg-green-400",
};

function load(): TrackedAction[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function save(actions: TrackedAction[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(actions));
}

export function useActionTracker() {
  const toggle = (id: string) => {
    const actions = load();
    const updated = actions.map((a) =>
      a.id === id ? { ...a, status: a.status === "done" ? "todo" : "done" } : a
    ) as TrackedAction[];
    save(updated);
  };

  const remove = (id: string) => {
    save(load().filter((a) => a.id !== id));
  };

  const add = (items: Omit<TrackedAction, "id" | "addedAt" | "status">[]) => {
    const existing = load();
    const newItems: TrackedAction[] = items.map((item) => ({
      ...item,
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      addedAt: new Date().toISOString(),
      status: "todo",
    }));
    save([...existing, ...newItems]);
  };

  return { add, toggle, remove };
}

export function ActionTracker() {
  const [actions, setActions] = useState<TrackedAction[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const { toggle, remove } = useActionTracker();

  const refresh = () => setActions(load());

  useEffect(() => {
    refresh();
    const onStorage = () => {
      refresh();
      setIsOpen(true);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const todo = actions.filter((a) => a.status === "todo");
  const done = actions.filter((a) => a.status === "done");

  const handleToggle = (id: string) => {
    toggle(id);
    refresh();
  };

  const handleRemove = (id: string) => {
    remove(id);
    refresh();
  };

  if (actions.length === 0) return null;

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden">
      <button
        onClick={() => setIsOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-700/30 transition-colors"
      >
        <div className="flex items-center gap-2">
          <ClipboardList className="w-4 h-4 text-blue-400" />
          <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Action Board
          </h3>
          {todo.length > 0 && (
            <span className="text-xs bg-blue-600 text-white rounded-full px-2 py-0.5 font-medium">
              {todo.length} pending
            </span>
          )}
        </div>
        <span className="text-slate-500 text-sm">{isOpen ? "▲" : "▼"}</span>
      </button>

      {isOpen && (
        <div className="px-5 pb-5 space-y-4 border-t border-slate-700 pt-4">
          {todo.length === 0 && done.length === 0 && (
            <p className="text-slate-500 text-sm">No tracked actions yet.</p>
          )}

          {todo.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-slate-500 uppercase tracking-wider">To Do</p>
              {todo.map((a) => (
                <ActionRow key={a.id} action={a} onToggle={handleToggle} onRemove={handleRemove} />
              ))}
            </div>
          )}

          {done.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-slate-500 uppercase tracking-wider">Done</p>
              {done.map((a) => (
                <ActionRow key={a.id} action={a} onToggle={handleToggle} onRemove={handleRemove} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ActionRow({
  action,
  onToggle,
  onRemove,
}: {
  action: TrackedAction;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div
      className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
        action.status === "done"
          ? "bg-slate-700/20 opacity-60"
          : "bg-slate-700/40"
      }`}
    >
      <button onClick={() => onToggle(action.id)} className="flex-shrink-0">
        {action.status === "done" ? (
          <CheckCircle2 className="w-5 h-5 text-green-400" />
        ) : (
          <Circle className="w-5 h-5 text-slate-500 hover:text-slate-300 transition-colors" />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <p
          className={`text-sm ${
            action.status === "done"
              ? "line-through text-slate-500"
              : "text-slate-200"
          }`}
        >
          {action.task}
        </p>
        <div className="flex items-center gap-3 mt-0.5">
          <span
            className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
              PRIORITY_DOT[action.priority] ?? "bg-slate-400"
            }`}
          />
          {action.owner && (
            <span className="text-xs text-slate-500 truncate">{action.owner}</span>
          )}
          {action.deadline && (
            <span className="text-xs text-slate-500">📅 {action.deadline}</span>
          )}
        </div>
      </div>

      <button
        onClick={() => onRemove(action.id)}
        className="text-slate-600 hover:text-red-400 transition-colors flex-shrink-0"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
