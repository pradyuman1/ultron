"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, Youtube, TrendingUp, Volume2 } from "lucide-react";
import { useState, useEffect } from "react";
import { MorningBrief as MorningBriefType, CalendarEvent } from "@/types";

interface MorningBriefProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MorningBrief({ isOpen, onClose }: MorningBriefProps) {
  const [briefData, setBriefData] = useState<MorningBriefType | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isReadingAloud, setIsReadingAloud] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchBrief();
    } else {
      setBriefData(null);
      setError(null);
    }
  }, [isOpen]);

  const fetchBrief = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/morning-brief");
      if (!response.ok) throw new Error("Failed to fetch morning brief");
      const data = await response.json();
      setBriefData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const readAloud = async () => {
    if (!briefData) return;

    setIsReadingAloud(true);
    try {
      const textParts: string[] = [];

      if (briefData.calendar?.length) {
        textParts.push("Here are your calendar events for today:");
        briefData.calendar.forEach((event: any) => {
          const title = event.title || event.summary || "Event";
          const time = event.time || (event.start ? new Date(event.start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "");
          textParts.push(`${time}: ${title}`);
        });
      }

      if (briefData.youtube) {
        const yt = briefData.youtube as any;
        const subs = yt.subscriberCount || yt.subscribers || "0";
        const views = yt.viewCount || yt.totalViews || "0";
        textParts.push(
          `Your YouTube channel has ${subs} subscribers and ${views} total views.`
        );
      }

      if (briefData.marketBrief) {
        textParts.push("Market brief: " + briefData.marketBrief);
      }

      const fullText = textParts.join(". ");

      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: fullText }),
      });
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.onended = () => {
        setIsReadingAloud(false);
        URL.revokeObjectURL(url);
      };
      audio.onerror = () => {
        setIsReadingAloud(false);
        URL.revokeObjectURL(url);
      };
      audio.play();
    } catch (err) {
      console.error("TTS error:", err);
      setIsReadingAloud(false);
    }
  };

  // Skeleton loader
  const SkeletonCard = () => (
    <div className="bg-ultron-panel border border-ultron-border rounded-lg p-6 space-y-3">
      <div className="h-5 w-32 bg-ultron-border rounded animate-pulse" />
      <div className="h-4 w-full bg-ultron-border/50 rounded animate-pulse" />
      <div className="h-4 w-3/4 bg-ultron-border/50 rounded animate-pulse" />
      <div className="h-4 w-1/2 bg-ultron-border/50 rounded animate-pulse" />
    </div>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="w-full h-full bg-ultron-dark border-t border-ultron-border overflow-y-auto"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-ultron-dark/90 backdrop-blur border-b border-ultron-border">
              <h2 className="text-xl font-bold text-white">Morning Brief</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={readAloud}
                  disabled={!briefData || isReadingAloud}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-ultron-panel border border-ultron-border text-gray-300 hover:text-white hover:bg-ultron-red/10 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Volume2 size={18} className={isReadingAloud ? "text-ultron-cyan animate-pulse" : ""} />
                  <span className="text-sm">
                    {isReadingAloud ? "Reading..." : "Read Aloud"}
                  </span>
                </button>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-ultron-red/10 transition text-gray-400 hover:text-white"
                >
                  <X size={22} />
                </button>
              </div>
            </div>

            <div className="max-w-4xl mx-auto p-6 space-y-6">
              {/* Error state */}
              {error && (
                <div className="bg-ultron-red/10 border border-ultron-red/30 rounded-lg p-4 text-ultron-red">
                  <p className="font-semibold">Error loading brief</p>
                  <p className="text-sm mt-1 text-ultron-red/70">{error}</p>
                  <button
                    onClick={fetchBrief}
                    className="mt-3 px-4 py-2 bg-ultron-red rounded-lg text-white text-sm hover:bg-ultron-red/80 transition"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Loading skeletons */}
              {isLoading && (
                <>
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </>
              )}

              {/* Content */}
              {briefData && !isLoading && (
                <>
                  {/* Calendar Section */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-ultron-panel border border-ultron-border rounded-lg p-6"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <Calendar className="text-ultron-cyan" size={20} />
                      <h3 className="text-lg font-bold text-white">
                        Today&apos;s Calendar
                      </h3>
                    </div>
                    {briefData.calendar && briefData.calendar.length > 0 ? (
                      <div className="space-y-3">
                        {briefData.calendar.map((event: any, index: number) => {
                          const title = event.title || event.summary || "Event";
                          const time = event.time || (event.start ? new Date(event.start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "");
                          return (
                            <div
                              key={index}
                              className="flex items-center gap-4 py-2 border-l-2 border-ultron-cyan/30 pl-4"
                            >
                              <span className="text-sm font-mono text-ultron-cyan min-w-[70px]">
                                {time}
                              </span>
                              <span className="text-sm text-gray-300">
                                {title}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">
                        No events scheduled for today.
                      </p>
                    )}
                  </motion.div>

                  {/* YouTube Section */}
                  {briefData.youtube && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="bg-ultron-panel border border-ultron-border rounded-lg p-6"
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <Youtube className="text-ultron-red" size={20} />
                        <h3 className="text-lg font-bold text-white">
                          YouTube Stats
                        </h3>
                      </div>
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div className="bg-ultron-dark/50 rounded-lg p-4 text-center">
                          <p className="text-2xl font-bold text-ultron-red">
                            {(briefData.youtube as any).subscriberCount || (briefData.youtube as any).subscribers || "0"}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Subscribers
                          </p>
                        </div>
                        <div className="bg-ultron-dark/50 rounded-lg p-4 text-center">
                          <p className="text-2xl font-bold text-ultron-cyan">
                            {(briefData.youtube as any).viewCount || (briefData.youtube as any).totalViews || "0"}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Total Views
                          </p>
                        </div>
                        <div className="bg-ultron-dark/50 rounded-lg p-4 text-center">
                          <p className="text-2xl font-bold text-white">
                            {(briefData.youtube as any).videoCount || "0"}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">Videos</p>
                        </div>
                      </div>
                      {briefData.youtube.recentVideos &&
                        briefData.youtube.recentVideos.length > 0 && (
                          <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">
                              Recent Videos
                            </p>
                            <div className="space-y-2">
                              {briefData.youtube.recentVideos.map(
                                (video: any, index: number) => (
                                  <div
                                    key={index}
                                    className="flex justify-between items-center py-1 text-sm"
                                  >
                                    <span className="text-gray-300 truncate mr-4">
                                      {video.title}
                                    </span>
                                    <span className="text-gray-500 text-xs whitespace-nowrap">
                                      {video.viewCount || video.views || "0"} views
                                    </span>
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        )}
                    </motion.div>
                  )}

                  {/* Market Brief Section */}
                  {briefData.marketBrief && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="bg-ultron-panel border border-ultron-border rounded-lg p-6"
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <TrendingUp className="text-green-400" size={20} />
                        <h3 className="text-lg font-bold text-white">
                          Market Brief
                        </h3>
                      </div>
                      <div className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                        {briefData.marketBrief}
                      </div>
                      <div className="mt-4 px-3 py-1.5 bg-yellow-500/10 border border-yellow-500/20 rounded text-xs text-yellow-500/80 inline-block">
                        ⚠ For informational purposes only. Not financial advice.
                      </div>
                    </motion.div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
