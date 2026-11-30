import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/google-auth";
import { google } from "googleapis";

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

    const youtube = google.youtube({ version: "v3", auth: oauth2Client });

    // Fetch channel statistics
    const channelResponse = await youtube.channels.list({
      mine: true,
      part: ["statistics", "snippet"],
    });

    const channel = channelResponse.data.items?.[0];
    if (!channel) {
      return NextResponse.json(
        { error: "No channel found" },
        { status: 404 }
      );
    }

    const channelId = channel.id!;
    const stats = {
      subscriberCount: channel.statistics?.subscriberCount ?? "0",
      viewCount: channel.statistics?.viewCount ?? "0",
      videoCount: channel.statistics?.videoCount ?? "0",
      channelTitle: channel.snippet?.title ?? "",
    };

    // Fetch latest 5 videos
    const searchResponse = await youtube.search.list({
      channelId,
      maxResults: 5,
      order: "date",
      type: ["video"],
      part: ["snippet"],
    });

    const videoIds =
      searchResponse.data.items
        ?.map((item) => item.id?.videoId)
        .filter(Boolean) as string[];

    let videos: Array<{
      id: string;
      title: string;
      publishedAt: string;
      viewCount: string;
      likeCount: string;
      commentCount: string;
      thumbnail: string;
    }> = [];

    if (videoIds.length > 0) {
      const videosResponse = await youtube.videos.list({
        id: videoIds,
        part: ["statistics", "snippet"],
      });

      videos =
        videosResponse.data.items?.map((video) => ({
          id: video.id!,
          title: video.snippet?.title ?? "",
          publishedAt: video.snippet?.publishedAt ?? "",
          viewCount: video.statistics?.viewCount ?? "0",
          likeCount: video.statistics?.likeCount ?? "0",
          commentCount: video.statistics?.commentCount ?? "0",
          thumbnail:
            video.snippet?.thumbnails?.medium?.url ??
            video.snippet?.thumbnails?.default?.url ??
            "",
        })) ?? [];
    }

    // Fetch top comments from recent videos
    let comments: Array<{
      videoId: string;
      videoTitle: string;
      author: string;
      text: string;
      likeCount: number;
      publishedAt: string;
    }> = [];

    for (const video of videos.slice(0, 3)) {
      try {
        const commentsResponse = await youtube.commentThreads.list({
          videoId: video.id,
          part: ["snippet"],
          maxResults: 5,
          order: "relevance",
        });

        const videoComments =
          commentsResponse.data.items?.map((item) => ({
            videoId: video.id,
            videoTitle: video.title,
            author:
              item.snippet?.topLevelComment?.snippet
                ?.authorDisplayName ?? "",
            text:
              item.snippet?.topLevelComment?.snippet?.textDisplay ?? "",
            likeCount:
              item.snippet?.topLevelComment?.snippet?.likeCount ?? 0,
            publishedAt:
              item.snippet?.topLevelComment?.snippet?.publishedAt ?? "",
          })) ?? [];

        comments.push(...videoComments);
      } catch {
        // Comments may be disabled on some videos
      }
    }

    return NextResponse.json({ stats, videos, comments });
  } catch (error) {
    console.error("YouTube API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch YouTube data" },
      { status: 500 }
    );
  }
}
