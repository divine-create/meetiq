import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { GoogleAIFileManager, FileState } from "@google/generative-ai/server";

const ANALYSIS_PROMPT = `You are an expert meeting analyst for enterprise teams. Analyze this meeting recording or transcript and extract structured intelligence that helps the team stay aligned and act fast.

Guidelines:
- Summary: 2-3 sentences an executive could read in 30 seconds
- Decisions: only concrete decisions made, not topics discussed
- Action items: specific, ownable tasks — infer priority from urgency, business impact, and tone
- Blockers: real risks that could derail progress
- Follow-up email: professional, ready to send, with subject line and body
- Next agenda: practical items based on what was left unresolved
- Use names when identifiable; fall back to roles otherwise
- Score the meeting honestly:
  - efficiency_score: 0-100 (100 = every minute had purpose, clear decisions, no tangents)
  - meeting_grade: single letter A/B/C/D/F
  - grade_reason: one sentence explaining the grade
  - time_wasted_estimate: e.g. "~8 minutes on tangents and status updates"
  - decisions_per_hour: number of concrete decisions normalized to 60 minutes
- transcript: clean, readable version of what was said (reconstruct from audio if needed)`;

const responseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    summary: { type: SchemaType.STRING },
    participants: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
    key_decisions: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          decision: { type: SchemaType.STRING },
          context: { type: SchemaType.STRING },
          owner: { type: SchemaType.STRING },
        },
        required: ["decision", "context", "owner"],
      },
    },
    action_items: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          task: { type: SchemaType.STRING },
          owner: { type: SchemaType.STRING },
          deadline: { type: SchemaType.STRING },
          priority: { type: SchemaType.STRING },
        },
        required: ["task", "owner", "priority"],
      },
    },
    topics_discussed: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
    blockers: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
    follow_up_email: { type: SchemaType.STRING },
    next_meeting_agenda: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
    meeting_sentiment: { type: SchemaType.STRING },
    estimated_duration_minutes: { type: SchemaType.NUMBER },
    transcript: { type: SchemaType.STRING },
    score: {
      type: SchemaType.OBJECT,
      properties: {
        efficiency_score: { type: SchemaType.NUMBER },
        meeting_grade: { type: SchemaType.STRING },
        grade_reason: { type: SchemaType.STRING },
        time_wasted_estimate: { type: SchemaType.STRING },
        decisions_per_hour: { type: SchemaType.NUMBER },
      },
      required: ["efficiency_score", "meeting_grade", "grade_reason", "time_wasted_estimate"],
    },
  },
  required: [
    "summary",
    "participants",
    "key_decisions",
    "action_items",
    "topics_discussed",
    "blockers",
    "follow_up_email",
    "next_meeting_agenda",
    "meeting_sentiment",
    "score",
    "transcript",
  ],
};

function buildModel() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  return genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: responseSchema as any,
    },
  });
}

export async function analyzeMeetingText(transcript: string) {
  const model = buildModel();
  const result = await model.generateContent([
    { text: ANALYSIS_PROMPT },
    { text: `\n\nMEETING TRANSCRIPT:\n${transcript}` },
  ]);
  return JSON.parse(result.response.text());
}

export async function analyzeMeetingFile(
  buffer: Buffer,
  mimeType: string,
  displayName: string
) {
  const { writeFile, unlink } = await import("fs/promises");
  const { join } = await import("path");
  const { tmpdir } = await import("os");
  const { randomUUID } = await import("crypto");

  const tmpPath = join(tmpdir(), `${randomUUID()}-${displayName}`);
  await writeFile(tmpPath, buffer);

  const fileManager = new GoogleAIFileManager(process.env.GEMINI_API_KEY!);
  let uploadResult;
  try {
    uploadResult = await fileManager.uploadFile(tmpPath, { mimeType, displayName });
  } finally {
    await unlink(tmpPath).catch(() => {});
  }

  let fileData = await fileManager.getFile(uploadResult.file.name);
  while (fileData.state === FileState.PROCESSING) {
    await new Promise((r) => setTimeout(r, 1500));
    fileData = await fileManager.getFile(uploadResult.file.name);
  }

  if (fileData.state === FileState.FAILED) {
    throw new Error("Gemini file processing failed");
  }

  const model = buildModel();
  const result = await model.generateContent([
    { text: ANALYSIS_PROMPT },
    { fileData: { mimeType: fileData.mimeType, fileUri: fileData.uri } },
  ]);

  await fileManager.deleteFile(uploadResult.file.name).catch(() => {});
  return JSON.parse(result.response.text());
}
