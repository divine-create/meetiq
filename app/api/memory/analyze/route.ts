import { NextRequest, NextResponse } from "next/server";
import { analyzeTeamMemory } from "@/lib/gemini-memory";

export async function POST(request: NextRequest) {
  try {
    const { meetings } = await request.json();

    if (!Array.isArray(meetings) || meetings.length < 2) {
      return NextResponse.json(
        { error: "Provide at least 2 meeting transcripts." },
        { status: 400 }
      );
    }

    const analysis = await analyzeTeamMemory(meetings);
    return NextResponse.json(analysis);
  } catch (err) {
    console.error("[memory/analyze]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Analysis failed." },
      { status: 500 }
    );
  }
}
