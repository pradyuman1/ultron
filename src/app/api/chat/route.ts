import { NextRequest, NextResponse } from "next/server";
import { ChatMessage, Memory } from "@/types";
import { chatWithUltron, extractMemories } from "@/lib/gemini";
import { getRelevantMemories, addMemory } from "@/lib/memory";

export async function POST(request: NextRequest) {
  try {
    const { message, chatHistory } = (await request.json()) as {
      message: string;
      chatHistory: ChatMessage[];
    };

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // Retrieve memories relevant to the current message
    const relevantMemories = await getRelevantMemories(message);

    // Generate response from Ultron
    const response = await chatWithUltron(
      message,
      relevantMemories,
      chatHistory
    );

    // Extract any new memories from the conversation
    const extractedMemories = await extractMemories(message, response);
    const newMemories: Memory[] = [];

    for (const mem of extractedMemories) {
      const saved = await addMemory(mem.fact, mem.category, "chat");
      newMemories.push(saved);
    }

    return NextResponse.json({ response, newMemories });
  } catch (error: any) {
    console.error("Chat API error:", error);
    const msg =
      error?.message?.includes("GEMINI_API_KEY")
        ? "GEMINI_API_KEY is missing in Vercel. Please add GEMINI_API_KEY to your Vercel project Environment Variables."
        : "Failed to process chat message";
    return NextResponse.json(
      { error: msg, response: "Boss, " + msg },
      { status: 200 }
    );
  }
}
