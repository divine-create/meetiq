import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";

const MEMORY_PROMPT = `You are an organizational intelligence analyst specializing in team dynamics, accountability, and decision-making patterns.

You will analyze MULTIPLE meeting transcripts from the same team. Your job is to surface patterns that no single-meeting analysis can reveal — commitment drift, recurring dysfunction, organizational blind spots.

Guidelines:
- Track EVERY commitment made by EVERY person across ALL meetings
- Flag when the same commitment appears in multiple meetings unresolved (commitment drift)
- Identify topics discussed repeatedly without resolution (organizational dead-ends)
- Score each person's reliability: (commitments_delivered / commitments_made) × 100 = drift_score
- Surface implicit organizational dysfunction (avoidance, circular discussion, decision paralysis)
- Provide brutally honest, specific recommendations ranked by business impact
- Be specific — name names, reference exact commitments, cite which meeting something first appeared
- For decision status: "implemented" = visible action taken, "in_progress" = actively worked on, "stalled" = no movement after commitment, "reversed" = explicitly changed direction
- For commitment status: "delivered" = confirmed complete, "at_risk" = overdue but still mentioned, "broken" = repeated and never resolved`;

const responseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    team_health_score: { type: SchemaType.NUMBER },
    total_meetings_analyzed: { type: SchemaType.NUMBER },
    date_range: {
      type: SchemaType.OBJECT,
      properties: {
        from: { type: SchemaType.STRING },
        to: { type: SchemaType.STRING },
      },
      required: ["from", "to"],
    },
    team_health_summary: { type: SchemaType.STRING },
    organizational_patterns: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
    key_risks: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
    decision_timeline: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          decision: { type: SchemaType.STRING },
          made_by: { type: SchemaType.STRING },
          meeting_context: { type: SchemaType.STRING },
          date_hint: { type: SchemaType.STRING },
          status: { type: SchemaType.STRING },
        },
        required: ["decision", "made_by", "meeting_context", "date_hint", "status"],
      },
    },
    commitment_breaches: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          person: { type: SchemaType.STRING },
          commitment: { type: SchemaType.STRING },
          made_in: { type: SchemaType.STRING },
          times_repeated: { type: SchemaType.NUMBER },
          current_status: { type: SchemaType.STRING },
        },
        required: ["person", "commitment", "made_in", "times_repeated", "current_status"],
      },
    },
    recurring_deadends: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          topic: { type: SchemaType.STRING },
          times_discussed: { type: SchemaType.NUMBER },
          first_appeared: { type: SchemaType.STRING },
          reason_unresolved: { type: SchemaType.STRING },
        },
        required: ["topic", "times_discussed", "first_appeared", "reason_unresolved"],
      },
    },
    person_drift_scores: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          person: { type: SchemaType.STRING },
          commitments_made: { type: SchemaType.NUMBER },
          commitments_delivered: { type: SchemaType.NUMBER },
          drift_score: { type: SchemaType.NUMBER },
          pattern: { type: SchemaType.STRING },
        },
        required: ["person", "commitments_made", "commitments_delivered", "drift_score", "pattern"],
      },
    },
    recommendations: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          priority: { type: SchemaType.STRING },
          recommendation: { type: SchemaType.STRING },
          rationale: { type: SchemaType.STRING },
        },
        required: ["priority", "recommendation", "rationale"],
      },
    },
  },
  required: [
    "team_health_score",
    "total_meetings_analyzed",
    "date_range",
    "team_health_summary",
    "organizational_patterns",
    "key_risks",
    "decision_timeline",
    "commitment_breaches",
    "recurring_deadends",
    "person_drift_scores",
    "recommendations",
  ],
};

export async function analyzeTeamMemory(
  meetings: Array<{ label: string; transcript: string }>
) {
  const combined = meetings
    .map(
      (m, i) =>
        `${"=".repeat(60)}\nMEETING ${i + 1}${m.label ? `: ${m.label}` : ""}\n${"=".repeat(60)}\n${m.transcript}`
    )
    .join("\n\n");

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: responseSchema as any,
    },
  });

  const result = await model.generateContent([
    { text: MEMORY_PROMPT },
    {
      text: `\n\nAnalyze these ${meetings.length} meetings as a connected body of organizational work:\n\n${combined}`,
    },
  ]);

  return JSON.parse(result.response.text());
}

export async function queryTeamMemory(
  meetings: Array<{ label: string; transcript: string }>,
  question: string,
  history: Array<{ role: string; content: string }>
) {
  const combined = meetings
    .map(
      (m, i) =>
        `MEETING ${i + 1}${m.label ? ` (${m.label})` : ""}:\n${m.transcript}`
    )
    .join("\n\n---\n\n");

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const chat = model.startChat({
    history: [
      {
        role: "user",
        parts: [
          {
            text: `You are an organizational intelligence assistant. You have access to the following team meeting history:\n\n${combined}\n\nAnswer questions about patterns, decisions, commitments, and people across ALL these meetings. Be specific, cite meeting context, and be direct.`,
          },
        ],
      },
      {
        role: "model",
        parts: [
          {
            text: `I've analyzed all ${meetings.length} meetings and I'm ready to answer questions about your team's patterns, decisions, and commitments across this period.`,
          },
        ],
      },
      ...history.map((m) => ({
        role: m.role as "user" | "model",
        parts: [{ text: m.content }],
      })),
    ],
  });

  const result = await chat.sendMessage(question);
  return result.response.text();
}
