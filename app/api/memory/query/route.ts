import { NextRequest, NextResponse } from "next/server";
import { queryTeamMemory } from "@/lib/gemini-memory";

export async function POST(request: NextRequest) {
  try {
    const { meetings, question, history } = await request.json();

    if (!meetings?.length || !question) {
      return NextResponse.json(
        { error: "meetings and question required." },
        { status: 400 }
      );
    }

    const answer = await queryTeamMemory(meetings, question, history ?? []);
    return NextResponse.json({ answer });
  } catch (err) {
    console.error("[memory/query]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Query failed." },
      { status: 500 }
    );
  }
}
