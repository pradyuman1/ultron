import { NextRequest, NextResponse } from "next/server";
import type { Memory } from "@/types";
import {
  getMemories,
  addMemory,
  updateMemory,
  deleteMemory,
} from "@/lib/memory";

export async function GET() {
  try {
    const memories = await getMemories();
    return NextResponse.json(memories);
  } catch (error) {
    console.error("Memory GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch memories" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { fact, category, source } = (await request.json()) as {
      fact: string;
      category: Memory["category"];
      source: string;
    };

    if (!fact || !category || !source) {
      return NextResponse.json(
        { error: "fact, category, and source are required" },
        { status: 400 }
      );
    }

    const memory = addMemory(fact, category, source);
    return NextResponse.json(memory);
  } catch (error) {
    console.error("Memory POST error:", error);
    return NextResponse.json(
      { error: "Failed to add memory" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id, fact } = (await request.json()) as {
      id: string;
      fact: string;
    };

    if (!id || !fact) {
      return NextResponse.json(
        { error: "id and fact are required" },
        { status: 400 }
      );
    }

    const memory = await updateMemory(id, fact);
    return NextResponse.json(memory);
  } catch (error) {
    console.error("Memory PUT error:", error);
    return NextResponse.json(
      { error: "Failed to update memory" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = (await request.json()) as { id: string };

    if (!id) {
      return NextResponse.json(
        { error: "id is required" },
        { status: 400 }
      );
    }

    await deleteMemory(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Memory DELETE error:", error);
    return NextResponse.json(
      { error: "Failed to delete memory" },
      { status: 500 }
    );
  }
}
