import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import type { Memory } from "@/types";

const DATA_DIR = path.resolve("./data");
const MEMORIES_FILE = path.join(DATA_DIR, "memories.json");

function ensureDataFile(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(MEMORIES_FILE)) {
    fs.writeFileSync(MEMORIES_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

function readMemories(): Memory[] {
  ensureDataFile();
  const raw = fs.readFileSync(MEMORIES_FILE, "utf-8");
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeMemories(memories: Memory[]): void {
  ensureDataFile();
  fs.writeFileSync(MEMORIES_FILE, JSON.stringify(memories, null, 2), "utf-8");
}

export function getMemories(): Memory[] {
  return readMemories();
}

export function addMemory(
  fact: string,
  category: Memory["category"],
  source: string
): Memory {
  const memories = readMemories();
  const newMemory: Memory = {
    id: uuidv4(),
    fact,
    category,
    createdAt: Date.now(),
    source,
  };
  memories.push(newMemory);
  writeMemories(memories);
  return newMemory;
}

export function updateMemory(id: string, fact: string): Memory {
  const memories = readMemories();
  const index = memories.findIndex((m) => m.id === id);
  if (index === -1) {
    throw new Error(`Memory with id "${id}" not found`);
  }
  memories[index].fact = fact;
  writeMemories(memories);
  return memories[index];
}

export function deleteMemory(id: string): boolean {
  const memories = readMemories();
  const index = memories.findIndex((m) => m.id === id);
  if (index === -1) {
    return false;
  }
  memories.splice(index, 1);
  writeMemories(memories);
  return true;
}

export function getRelevantMemories(query: string): Memory[] {
  const memories = readMemories();
  const words = query
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length >= 3);

  if (words.length === 0) {
    return memories;
  }

  return memories.filter((memory) => {
    const factLower = memory.fact.toLowerCase();
    return words.some((word) => factLower.includes(word));
  });
}
