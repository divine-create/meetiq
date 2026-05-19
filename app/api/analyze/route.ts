import { NextRequest, NextResponse } from "next/server";
import { analyzeMeetingText, analyzeMeetingFile } from "@/lib/gemini";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const transcript = formData.get("transcript") as string | null;

    if (file && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const analysis = await analyzeMeetingFile(buffer, file.type, file.name);
      return NextResponse.json(analysis);
    }

    if (transcript?.trim()) {
      const analysis = await analyzeMeetingText(transcript);
      return NextResponse.json(analysis);
    }

    return NextResponse.json(
      { error: "Provide a file or transcript text." },
      { status: 400 }
    );
  } catch (err) {
    console.error("[analyze]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Analysis failed." },
      { status: 500 }
    );
  }
}
