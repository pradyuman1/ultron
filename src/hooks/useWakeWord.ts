"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import type {
  SpeechRecognitionInstance,
  SpeechRecognitionEvent,
  SpeechRecognitionErrorEvent,
} from "@/types";

interface UseWakeWordReturn {
  isWakeListening: boolean;
  startWakeListener: () => void;
  stopWakeListener: () => void;
}

export function useWakeWord(onWake: () => void): UseWakeWordReturn {
  const [isWakeListening, setIsWakeListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const onWakeRef = useRef(onWake);

  // Keep the callback ref up to date
  useEffect(() => {
    onWakeRef.current = onWake;
  }, [onWake]);

  const startWakeListener = useCallback(() => {
    if (typeof window === "undefined") return;

    const win = window as any;
    const SpeechRecognitionAPI =
      win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) return;

    const recognition: SpeechRecognitionInstance = new SpeechRecognitionAPI();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript.toLowerCase().trim();
        if (transcript.includes("hey ultron")) {
          onWakeRef.current();
          // Restart recognition after wake word detection
          recognition.stop();
          break;
        }
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error("Wake word recognition error:", event.error);
      // Restart on non-fatal errors
      if (event.error !== "not-allowed" && event.error !== "service-not-allowed") {
        setTimeout(() => {
          if (recognitionRef.current) {
            try {
              recognitionRef.current.start();
            } catch {
              // Already started or other error
            }
          }
        }, 1000);
      }
    };

    recognition.onend = () => {
      // Auto-restart to keep listening for wake word
      if (recognitionRef.current) {
        try {
          recognitionRef.current.start();
        } catch {
          // Already started or other error
        }
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsWakeListening(true);
  }, []);

  const stopWakeListener = useCallback(() => {
    if (recognitionRef.current) {
      const ref = recognitionRef.current;
      recognitionRef.current = null; // Prevent auto-restart in onend
      ref.stop();
      setIsWakeListening(false);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        const ref = recognitionRef.current;
        recognitionRef.current = null;
        ref.stop();
      }
    };
  }, []);

  return {
    isWakeListening,
    startWakeListener,
    stopWakeListener,
  };
}
