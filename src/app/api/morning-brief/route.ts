import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/google-auth";
import { google } from "googleapis";
import { generateMorningBrief } from "@/lib/gemini";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !(session as any).accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({
      access_token: (session as any).accessToken,
    });

    // ── Fetch Calendar Events ──────────────────────────────────
    const calendar = google.calendar({ version: "v3", auth: oauth2Client });

    const now = new Date();
    const startOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const endOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      59,
      999
    );

    const calendarResponse = await calendar.events.list({
      calendarId: "primary",
      timeMin: startOfDay.toISOString(),
      timeMax: endOfDay.toISOString(),
      singleEvents: true,
      orderBy: "startTime",
    });

    const events =
      calendarResponse.data.items?.map((event) => ({
        id: event.id!,
        summary: event.summary ?? "Untitled Event",
        start: event.start?.dateTime ?? event.start?.date ?? "",
        end: event.end?.dateTime ?? event.end?.date ?? "",
        description: event.description ?? undefined,
      })) ?? [];

    // ── Fetch YouTube Stats ────────────────────────────────────
    const youtube = google.youtube({ version: "v3", auth: oauth2Client });

    let youtubeData: {
      subscriberCount: string;
      viewCount: string;
      videoCount: string;
      recentVideoTitle: string;
      recentVideoViews: string;
    } = {
      subscriberCount: "0",
      viewCount: "0",
      videoCount: "0",
      recentVideoTitle: "",
      recentVideoViews: "0",
    };

    try {
      const channelResponse = await youtube.channels.list({
        mine: true,
        part: ["statistics", "snippet"],
      });

      const channel = channelResponse.data.items?.[0];
      if (channel) {
        youtubeData.subscriberCount =
          channel.statistics?.subscriberCount ?? "0";
        youtubeData.viewCount = channel.statistics?.viewCount ?? "0";
        youtubeData.videoCount = channel.statistics?.videoCount ?? "0";

        // Get the most recent video
        const searchResponse = await youtube.search.list({
          channelId: channel.id!,
          maxResults: 1,
          order: "date",
          type: ["video"],
          part: ["snippet"],
        });

        const latestVideoId =
          searchResponse.data.items?.[0]?.id?.videoId;
        if (latestVideoId) {
          const videoResponse = await youtube.videos.list({
            id: [latestVideoId],
            part: ["statistics", "snippet"],
          });

          const latestVideo = videoResponse.data.items?.[0];
          if (latestVideo) {
            youtubeData.recentVideoTitle =
              latestVideo.snippet?.title ?? "";
            youtubeData.recentVideoViews =
              latestVideo.statistics?.viewCount ?? "0";
          }
        }
      }
    } catch {
      // YouTube data is optional — continue without it
    }

    // ── Watchlist Tickers ──────────────────────────────────────
    const tickers = process.env.WATCHLIST_TICKERS?.split(",") ?? [];

    // ── Generate Brief ─────────────────────────────────────────
    const marketBrief = await generateMorningBrief(
      events,
      youtubeData,
      tickers
    );

    return NextResponse.json({
      calendar: events,
      youtube: youtubeData,
      marketBrief,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Morning brief error:", error);
    return NextResponse.json(
      { error: "Failed to generate morning brief" },
      { status: 500 }
    );
  }
}
