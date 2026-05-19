import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(request: NextRequest) {
  try {
    const { transcript, question, history } = await request.json();

    if (!transcript || !question) {
      return NextResponse.json({ error: "transcript and question required" }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const chat = model.startChat({
      history: [
        {
          role: "user",
          parts: [
            {
              text: `You are a meeting intelligence assistant. The following is the full meeting transcript:\n\n---\n${transcript}\n---\n\nAnswer questions about this meeting concisely and accurately. If something isn't in the transcript, say so.`,
            },
          ],
        },
        {
          role: "model",
          parts: [
            {
              text: "I've read the meeting transcript and I'm ready to answer your questions about it.",
            },
          ],
        },
        ...history.map((m: { role: string; content: string }) => ({
          role: m.role as "user" | "model",
          parts: [{ text: m.content }],
        })),
      ],
    });

    const result = await chat.sendMessage(question);
    return NextResponse.json({ answer: result.response.text() });
  } catch (err) {
    console.error("[chat]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Chat failed." },
      { status: 500 }
    );
  }
}
