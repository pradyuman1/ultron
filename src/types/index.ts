export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number | Date;
}

export interface Memory {
  id: string;
  fact: string;
  category: "name" | "goal" | "preference" | "person" | "task" | "general";
  createdAt: number;
  source: string;
}

export interface YouTubeStats {
  subscriberCount: string;
  viewCount: string;
  videoCount: string;
}

export interface YouTubeVideo {
  id: string;
  title: string;
  publishedAt: string;
  viewCount: string;
  likeCount: string;
  commentCount: string;
  thumbnailUrl: string;
}

export interface YouTubeComment {
  id: string;
  videoId: string;
  videoTitle: string;
  author: string;
  text: string;
  likeCount: number;
  publishedAt: string;
}

export interface CalendarEvent {
  id: string;
  summary: string;
  start: string;
  end: string;
  description?: string;
  location?: string;
}

export interface MeetingSummary {
  id: string;
  title: string;
  date: string;
  duration: string;
  summary: string;
  actionItems: string[];
  transcript: string;
}

export interface MorningBrief {
  calendar: CalendarEvent[];
  youtube: {
    stats: YouTubeStats;
    recentVideos: YouTubeVideo[];
  };
  marketBrief: string;
  generatedAt: string;
}

export type UltronState = "idle" | "listening" | "thinking" | "speaking";


export interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

export interface SpeechRecognitionErrorEvent {
  error: string;
  message?: string;
}

export interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}
