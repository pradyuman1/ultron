"use client";

import UltronCore from "@/components/UltronCore";
import MicButton from "@/components/MicButton";
import ChatHistory from "@/components/ChatHistory";
import Navbar from "@/components/Navbar";
import MeetingMode from "@/components/MeetingMode";
import MorningBrief from "@/components/MorningBrief";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useWakeWord } from "@/hooks/useWakeWord";
import { ChatMessage, UltronState } from "@/types";
import { useState, useCallback, useRef, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import { Send } from "lucide-react";

export default function Home() {
  const [ultronState, setUltronState] = useState<UltronState>("idle");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [textInput, setTextInput] = useState("");
  const [showMeetingMode, setShowMeetingMode] = useState(false);
  const [showMorningBrief, setShowMorningBrief] = useState(false);

  const {
    transcript,
    isListening,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  const sendMessage = useCallback(
    async (message: string) => {
      if (!message.trim()) return;

      setUltronState("thinking");

      const userMessage: ChatMessage = {
        id: uuidv4(),
        role: "user",
        content: message.trim(),
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: message.trim(),
            chatHistory: messages.slice(-10),
          }),
        });

        const data = await response.json();

        const assistantMessage: ChatMessage = {
          id: uuidv4(),
          role: "assistant",
          content:
            data.response ||
            data.message ||
            data.error ||
            "I could not process that.",
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, assistantMessage]);
        setUltronState("speaking");
        await playTTS(assistantMessage.content);
      } catch (error) {
        console.error("Chat error:", error);
        const errorMessage: ChatMessage = {
          id: uuidv4(),
          role: "assistant",
          content: "I encountered an error processing your request.",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
        setUltronState("idle");
      }
    },
    [messages]
  );

  const playTTS = async (text: string) => {
    try {
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        // Fallback to browser SpeechSynthesis if ElevenLabs is not configured or fails
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = "en-IN";
          utterance.rate = 1.0;
          utterance.pitch = 0.9;
          utterance.onend = () => setUltronState("idle");
          utterance.onerror = () => setUltronState("idle");
          window.speechSynthesis.speak(utterance);
          return;
        }
        setUltronState("idle");
        return;
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);

      audio.onended = () => {
        setUltronState("idle");
        URL.revokeObjectURL(url);
      };

      audio.onerror = () => {
        // Fallback to browser speech if audio playback fails
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.lang = "en-IN";
          utterance.onend = () => setUltronState("idle");
          utterance.onerror = () => setUltronState("idle");
          window.speechSynthesis.speak(utterance);
        } else {
          setUltronState("idle");
        }
        URL.revokeObjectURL(url);
      };

      await audio.play();
    } catch (error) {
      console.error("TTS error:", error);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "en-IN";
        utterance.onend = () => setUltronState("idle");
        utterance.onerror = () => setUltronState("idle");
        window.speechSynthesis.speak(utterance);
      } else {
        setUltronState("idle");
      }
    }
  };

  const handleMicClick = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
      setUltronState("listening");
    }
  }, [isListening, startListening, stopListening]);

  const handleTextSubmit = useCallback(() => {
    if (textInput.trim()) {
      sendMessage(textInput);
      setTextInput("");
    }
  }, [textInput, sendMessage]);

  // Wake word detection - auto-start listening when "Hey Ultron" detected
  useWakeWord(() => {
    startListening();
    setUltronState("listening");
  });

  // When speech recognition ends with a transcript, send the message
  useEffect(() => {
    if (!isListening && transcript.trim()) {
      sendMessage(transcript);
      resetTranscript();
    }
    if (!isListening && ultronState === "listening") {
      setUltronState("idle");
    }
  }, [isListening, transcript, sendMessage, resetTranscript, ultronState]);

  return (
    <div className="min-h-screen flex flex-col bg-ultron-dark">
      <Navbar
        onMeetingMode={() => setShowMeetingMode(true)}
        onMorningBrief={() => setShowMorningBrief(true)}
      />

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center pt-20 pb-24">
        <UltronCore state={ultronState} />

        {/* Live transcript display */}
        {isListening && transcript && (
          <div className="max-w-lg text-center px-4 mb-2">
            <p className="text-ultron-cyan/60 text-sm italic animate-pulse">
              &ldquo;{transcript}&rdquo;
            </p>
          </div>
        )}

        <MicButton
          isListening={isListening}
          onClick={handleMicClick}
          disabled={
            ultronState === "thinking" || ultronState === "speaking"
          }
        />

        <ChatHistory
          messages={messages}
          isLoading={ultronState === "thinking"}
        />
      </main>

      {/* Bottom text input bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-ultron-dark/90 backdrop-blur border-t border-ultron-border">
        <div className="max-w-2xl mx-auto flex items-center gap-3 px-4 py-3">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleTextSubmit();
              }
            }}
            placeholder="Type a message..."
            className="flex-1 bg-ultron-panel border border-ultron-border rounded-lg px-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-ultron-red/50 transition"
            disabled={
              ultronState === "thinking" || ultronState === "speaking"
            }
          />
          <button
            onClick={handleTextSubmit}
            disabled={
              !textInput.trim() ||
              ultronState === "thinking" ||
              ultronState === "speaking"
            }
            className="bg-ultron-red hover:bg-ultron-red/80 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg p-2.5 text-white transition"
          >
            <Send size={18} />
          </button>
        </div>
      </div>

      {/* Modals */}
      <MeetingMode
        isOpen={showMeetingMode}
        onClose={() => setShowMeetingMode(false)}
      />
      <MorningBrief
        isOpen={showMorningBrief}
        onClose={() => setShowMorningBrief(false)}
      />
    </div>
  );
}
