export interface TeamDecision {
  decision: string;
  made_by: string;
  meeting_context: string;
  date_hint: string;
  status: "implemented" | "in_progress" | "stalled" | "reversed";
}

export interface CommitmentBreach {
  person: string;
  commitment: string;
  made_in: string;
  times_repeated: number;
  current_status: "broken" | "at_risk" | "delivered";
}

export interface RecurringDeadend {
  topic: string;
  times_discussed: number;
  first_appeared: string;
  reason_unresolved: string;
}

export interface PersonDriftScore {
  person: string;
  commitments_made: number;
  commitments_delivered: number;
  drift_score: number;
  pattern: string;
}

export interface TeamRecommendation {
  priority: "critical" | "high" | "medium";
  recommendation: string;
  rationale: string;
}

export interface TeamMemoryAnalysis {
  team_health_score: number;
  total_meetings_analyzed: number;
  date_range: { from: string; to: string };
  team_health_summary: string;
  organizational_patterns: string[];
  key_risks: string[];
  decision_timeline: TeamDecision[];
  commitment_breaches: CommitmentBreach[];
  recurring_deadends: RecurringDeadend[];
  person_drift_scores: PersonDriftScore[];
  recommendations: TeamRecommendation[];
}

export interface MeetingInput {
  id: string;
  label: string;
  transcript: string;
}
