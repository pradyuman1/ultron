import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { generateMeetingSummary } from "@/lib/gemini";
import { addMemory } from "@/lib/memory";

export async function POST(request: NextRequest) {
  try {
    const { transcript, title } = (await request.json()) as {
      transcript: string;
      title?: string;
    };

    if (!transcript) {
      return NextResponse.json(
        { error: "Transcript is required" },
        { status: 400 }
      );
    }

    const meetingSummary = await generateMeetingSummary(transcript);

    // Save each action item to memory
    for (const actionItem of meetingSummary.actionItems) {
      await addMemory(actionItem, "task", "meeting");
    }

    const result = {
      id: uuidv4(),
      title: title || "Untitled Meeting",
      date: new Date().toISOString(),
      duration: "N/A",
      summary: meetingSummary.summary,
      actionItems: meetingSummary.actionItems,
      transcript,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("Meeting summary error:", error);
    return NextResponse.json(
      { error: "Failed to generate meeting summary" },
      { status: 500 }
    );
  }
}
