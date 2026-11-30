"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Radio, Square, Save } from "lucide-react";
import { useState, useEffect, useRef, useCallback } from "react";
import { MeetingSummary } from "@/types";

interface MeetingModeProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MeetingMode({ isOpen, onClose }: MeetingModeProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [meetingSummary, setMeetingSummary] = useState<MeetingSummary | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [timer, setTimer] = useState(0);
  const recognitionRef = useRef<any>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);

  // Timer
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRecording) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  const formatTime = (seconds: number): string => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const startRecording = useCallback(() => {
    const win = typeof window !== "undefined" ? (window as any) : {};
    const SpeechRecognitionAPI =
      win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    recognition.onresult = (event: any) => {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript + " ";
        } else {
          interimTranscript += result[0].transcript;
        }
      }

      if (finalTranscript) {
        setTranscript((prev) => prev + finalTranscript);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      if (event.error !== "no-speech") {
        setIsRecording(false);
      }
    };

    recognition.onend = () => {
      // Restart if still recording
      if (recognitionRef.current && isRecording) {
        recognitionRef.current.start();
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
    setTimer(0);
    setMeetingSummary(null);
  }, [isRecording]);

  const stopRecording = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsRecording(false);
  }, []);

  const endAndSummarize = useCallback(async () => {
    stopRecording();
    if (!transcript.trim()) return;

    setIsProcessing(true);
    try {
      const response = await fetch("/api/meeting-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
      });
      const data = await response.json();
      setMeetingSummary(data);
    } catch (error) {
      console.error("Error summarizing meeting:", error);
    } finally {
      setIsProcessing(false);
    }
  }, [transcript, stopRecording]);

  const saveToMemory = useCallback(async () => {
    if (!meetingSummary) return;
    try {
      await fetch("/api/memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fact: `Meeting Summary: ${meetingSummary.summary}`,
          category: "general",
          source: "meeting-mode",
        }),
      });
      alert("Meeting summary saved to memory!");
    } catch (error) {
      console.error("Error saving to memory:", error);
    }
  }, [meetingSummary]);

  // Auto-scroll transcript
  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [transcript]);

  // Reset state on close
  useEffect(() => {
    if (!isOpen) {
      stopRecording();
      setTranscript("");
      setMeetingSummary(null);
      setTimer(0);
      setIsProcessing(false);
    }
  }, [isOpen, stopRecording]);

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
              <div className="flex items-center gap-3">
                <Radio className="text-ultron-red" size={22} />
                <h2 className="text-xl font-bold text-white">Meeting Mode</h2>
                {isRecording && (
                  <span className="flex items-center gap-2 text-ultron-red text-sm">
                    <span className="w-2 h-2 rounded-full bg-ultron-red animate-pulse" />
                    REC {formatTime(timer)}
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-ultron-red/10 transition text-gray-400 hover:text-white"
              >
                <X size={22} />
              </button>
            </div>

            <div className="max-w-4xl mx-auto p-6 space-y-6">
              {/* Controls */}
              <div className="flex items-center gap-4">
                {!isRecording ? (
                  <button
                    onClick={startRecording}
                    className="flex items-center gap-2 px-6 py-3 bg-ultron-red rounded-lg text-white font-semibold hover:bg-ultron-red/80 transition"
                  >
                    <Radio size={18} />
                    Start Recording
                  </button>
                ) : (
                  <button
                    onClick={stopRecording}
                    className="flex items-center gap-2 px-6 py-3 bg-ultron-cyan rounded-lg text-black font-semibold hover:bg-ultron-cyan/80 transition"
                  >
                    <Square size={18} />
                    Stop Recording
                  </button>
                )}

                <button
                  onClick={endAndSummarize}
                  disabled={!transcript.trim() || isProcessing}
                  className="flex items-center gap-2 px-6 py-3 bg-ultron-panel border border-ultron-border rounded-lg text-white font-semibold hover:bg-ultron-red/10 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  End &amp; Summarize
                </button>
              </div>

              {/* Transcript */}
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  Live Transcript
                </h3>
                <div
                  ref={transcriptRef}
                  className="h-[250px] overflow-y-auto bg-ultron-panel border border-ultron-border rounded-lg p-4 font-mono text-sm text-gray-300 leading-relaxed"
                >
                  {transcript || (
                    <span className="text-gray-600 italic">
                      Transcript will appear here when recording starts...
                    </span>
                  )}
                </div>
              </div>

              {/* Processing indicator */}
              {isProcessing && (
                <div className="flex items-center gap-3 text-ultron-cyan">
                  <div className="w-5 h-5 border-2 border-ultron-cyan border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm">Generating summary...</span>
                </div>
              )}

              {/* Summary */}
              {meetingSummary && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="bg-ultron-panel border border-ultron-border rounded-lg p-6">
                    <h3 className="text-lg font-bold text-ultron-red mb-3">
                      Meeting Summary
                    </h3>
                    <p className="text-gray-300 leading-relaxed">
                      {meetingSummary.summary}
                    </p>
                  </div>

                  {meetingSummary.actionItems && meetingSummary.actionItems.length > 0 && (
                    <div className="bg-ultron-panel border border-ultron-border rounded-lg p-6">
                      <h3 className="text-lg font-bold text-ultron-cyan mb-3">
                        Action Items
                      </h3>
                      <ul className="space-y-2">
                        {meetingSummary.actionItems.map((item, index) => (
                          <li
                            key={index}
                            className="flex items-start gap-2 text-gray-300"
                          >
                            <span className="text-ultron-cyan mt-0.5">▹</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <button
                    onClick={saveToMemory}
                    className="flex items-center gap-2 px-6 py-3 bg-ultron-red rounded-lg text-white font-semibold hover:bg-ultron-red/80 transition"
                  >
                    <Save size={18} />
                    Save to Memory
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
