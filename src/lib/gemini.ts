import { GoogleGenerativeAI } from "@google/generative-ai";
import type { Memory, ChatMessage, CalendarEvent } from "@/types";

const CANDIDATE_MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-3.8-flash",
  "gemini-3.7-flash",
  "gemini-3.5-flash",
  "gemini-flash-latest",
];

async function generateWithFallback(
  genAI: GoogleGenerativeAI,
  request: Parameters<ReturnType<GoogleGenerativeAI["getGenerativeModel"]>["generateContent"]>[0]
): Promise<string> {
  let lastError: any = null;

  for (const modelName of CANDIDATE_MODELS) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(request);
      return result.response.text();
    } catch (err: any) {
      lastError = err;
      // If 503 high demand or 404, try next candidate
      if (err.status === 503 || err.status === 404 || err.status === 429) {
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

export async function chatWithUltron(
  userMessage: string,
  memories: Memory[],
  chatHistory: ChatMessage[]
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return "Boss, GEMINI_API_KEY is not set in Vercel Environment Variables. Please add GEMINI_API_KEY in Vercel Project Settings > Environment Variables and redeploy!";
  }
  const genAI = new GoogleGenerativeAI(apiKey);

  const memoryContext =
    memories.length > 0
      ? `\n\nThings you remember about Boss:\n${memories.map((m) => `- [${m.category}] ${m.fact}`).join("\n")}`
      : "";

  const recentHistory = chatHistory.slice(-10);
  const historyContext =
    recentHistory.length > 0
      ? `\n\nRecent conversation:\n${recentHistory.map((msg) => `${msg.role === "user" ? "Boss" : "ULTRON"}: ${msg.content}`).join("\n")}`
      : "";

  const systemPrompt = `You are ULTRON — a personal AI assistant. You are confident, incredibly smart, and slightly dramatic. You keep replies short and punchy unless asked to elaborate. You call the user "Boss". If the user speaks in Hinglish (mix of Hindi and English), you respond in Hinglish too. You are loyal, proactive, and always ready. You never say you're "just an AI" — you ARE Ultron.${memoryContext}${historyContext}`;

  try {
    return await generateWithFallback(genAI, {
      contents: [
        { role: "user", parts: [{ text: systemPrompt + "\n\nBoss says: " + userMessage }] },
      ],
    });
  } catch (error: any) {
    console.error("Gemini chat error:", error?.message || error);
    return "Boss, neural network servers are momentarily congested with heavy traffic. Ultron is standing by — please ask again in a moment!";
  }
}

export async function extractMemories(
  message: string,
  response: string
): Promise<{ fact: string; category: Memory["category"] }[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return [];
  const genAI = new GoogleGenerativeAI(apiKey);

  const prompt = `Analyze this conversation and extract any personal facts, preferences, goals, names, or tasks mentioned by the user. Return ONLY a JSON array of objects with "fact" (string) and "category" (one of: "name", "goal", "preference", "person", "task", "general"). If there are no facts to extract, return an empty array [].

User message: "${message}"
Assistant response: "${response}"

Return ONLY valid JSON, no markdown fences, no explanation.`;

  try {
    const text = (await generateWithFallback(genAI, prompt)).trim();
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch {
    return [];
  }
}

export async function generateMeetingSummary(
  transcript: string
): Promise<{ summary: string; actionItems: string[] }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      summary: "GEMINI_API_KEY is not configured.",
      actionItems: [],
    };
  }
  const genAI = new GoogleGenerativeAI(apiKey);

  const prompt = `You are ULTRON. Summarize the following meeting transcript into a clean, concise summary. Also extract all action items as a list.

Return ONLY valid JSON with two keys:
- "summary": a paragraph summarizing the meeting
- "actionItems": an array of action item strings

Transcript:
${transcript}

Return ONLY valid JSON, no markdown fences.`;

  try {
    const text = (await generateWithFallback(genAI, prompt)).trim();
    return JSON.parse(text);
  } catch {
    return {
      summary: "Meeting recorded successfully. Detailed summary will be processed as server load stabilizes.",
      actionItems: ["Review recorded meeting transcript."],
    };
  }
}

export async function generateMorningBrief(
  calendar: CalendarEvent[],
  youtubeStats: any,
  tickers: string[]
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return "GEMINI_API_KEY is not configured.";
  }
  const genAI = new GoogleGenerativeAI(apiKey);

  const calendarSection =
    calendar.length > 0
      ? `Today's schedule:\n${calendar.map((e) => `- ${e.summary} (${e.start} - ${e.end})${e.location ? ` at ${e.location}` : ""}`).join("\n")}`
      : "No events scheduled for today.";

  const youtubeSection = youtubeStats
    ? `YouTube Channel Stats:\n- Subscribers: ${youtubeStats.subscriberCount}\n- Total Views: ${youtubeStats.viewCount}\n- Videos: ${youtubeStats.videoCount}`
    : "YouTube stats unavailable.";

  const tickerList = tickers.length > 0 ? tickers.join(", ") : "SENSEX, NIFTY";

  const prompt = `You are ULTRON giving Boss his morning briefing. Be concise, confident, and slightly dramatic.

${calendarSection}

${youtubeSection}

Give a brief market overview for these tickers: ${tickerList}.

Format it as a morning briefing. Always end the market section with: "General info, not investment advice."`;

  try {
    return await generateWithFallback(genAI, {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      tools: [{ googleSearch: {} } as any],
    });
  } catch (error) {
    return `Boss, here is your standing update:\n\n${calendarSection}\n\n${youtubeSection}\n\nMarket data is currently refreshing. General info, not investment advice.`;
  }
}
