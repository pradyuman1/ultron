"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ChatMessage } from "@/types";
import { useRef, useEffect } from "react";

interface ChatHistoryProps {
  messages: ChatMessage[];
  isLoading: boolean;
}

function formatRelativeTime(timestamp: number | Date): string {
  const now = new Date();
  const diff = Math.floor((now.getTime() - new Date(timestamp).getTime()) / 1000);

  if (diff < 10) return "just now";
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function ChatHistory({ messages, isLoading }: ChatHistoryProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  return (
    <div
      ref={scrollRef}
      className="w-full max-w-2xl max-h-[400px] overflow-y-auto px-4 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-ultron-border"
    >
      <AnimatePresence initial={false}>
        {messages.map((message) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className={`mb-2 ${
              message.role === "user" ? "ml-auto" : "mr-auto"
            } max-w-[80%]`}
          >
            <div
              className={`bg-ultron-panel p-3 rounded-lg ${
                message.role === "user"
                  ? "border-l-2 border-ultron-cyan"
                  : "border-l-2 border-ultron-red"
              }`}
            >
              <p
                className={`text-xs font-semibold mb-1 ${
                  message.role === "user"
                    ? "text-ultron-cyan"
                    : "text-ultron-red"
                }`}
              >
                {message.role === "user" ? "YOU" : "ULTRON"}
              </p>
              <p className="text-sm text-gray-200 leading-relaxed">
                {message.content}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {formatRelativeTime(message.timestamp)}
              </p>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Loading indicator */}
      {isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mr-auto max-w-[80%] mb-2"
        >
          <div className="bg-ultron-panel border-l-2 border-ultron-red p-3 rounded-lg">
            <p className="text-xs font-semibold mb-1 text-ultron-red">ULTRON</p>
            <div className="flex items-center gap-1 text-sm text-gray-400">
              <span>Ultron is thinking</span>
              <motion.span
                animate={{ opacity: [0, 1, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                ...
              </motion.span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
