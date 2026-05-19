export interface ActionItem {
  task: string;
  owner: string;
  deadline: string | null;
  priority: "high" | "medium" | "low";
}

export interface KeyDecision {
  decision: string;
  context: string;
  owner: string;
}

export interface MeetingScore {
  efficiency_score: number;
  meeting_grade: string;
  grade_reason: string;
  time_wasted_estimate: string;
  decisions_per_hour: number | null;
}

export interface MeetingAnalysis {
  summary: string;
  participants: string[];
  key_decisions: KeyDecision[];
  action_items: ActionItem[];
  topics_discussed: string[];
  blockers: string[];
  follow_up_email: string;
  next_meeting_agenda: string[];
  meeting_sentiment: string;
  estimated_duration_minutes: number | null;
  score: MeetingScore;
  transcript: string;
}

export interface TrackedAction {
  id: string;
  task: string;
  owner: string;
  deadline: string | null;
  priority: "high" | "medium" | "low";
  status: "todo" | "done";
  addedAt: string;
}

export interface ChatMessage {
  role: "user" | "model";
  content: string;
}
