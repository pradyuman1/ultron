"use client";

import { motion, AnimatePresence } from "framer-motion";
import { UltronState } from "@/types";

interface UltronCoreProps {
  state: UltronState;
}

const stateLabels: Record<UltronState, string> = {
  idle: "STANDING BY",
  listening: "LISTENING",
  thinking: "PROCESSING",
  speaking: "SPEAKING",
};

export default function UltronCore({ state }: UltronCoreProps) {
  const isListening = state === "listening";

  const coreClass = {
    idle: "core-idle",
    listening: "core-listening",
    thinking: "core-thinking",
    speaking: "core-speaking",
  }[state];

  const ringBorderColor = isListening
    ? "border-ultron-cyan/20"
    : "border-ultron-red/20";
  const middleRingBorderColor = isListening
    ? "border-ultron-cyan/30"
    : "border-ultron-red/30";
  const innerRingBorderColor = isListening
    ? "border-ultron-cyan/20"
    : "border-ultron-red/20";

  const coreGradient = isListening
    ? "radial-gradient(circle, rgba(0,240,255,0.8) 0%, rgba(0,240,255,0.2) 70%, transparent 100%)"
    : "radial-gradient(circle, rgba(255,48,70,0.8) 0%, rgba(255,48,70,0.2) 70%, transparent 100%)";

  return (
    <div className="relative flex items-center justify-center h-[300px]">
      {/* Outermost ring - dashed, slow spin */}
      <div
        className={`absolute w-[280px] h-[280px] rounded-full border-2 border-dashed ${ringBorderColor} animate-spin-slow`}
      />

      {/* Middle ring - pulse */}
      <div
        className={`absolute w-[220px] h-[220px] rounded-full border ${middleRingBorderColor} animate-pulse-slow`}
      />

      {/* Inner ring */}
      <div
        className={`absolute w-[180px] h-[180px] rounded-full border ${innerRingBorderColor}`}
      />

      {/* Core */}
      <div
        className={`w-[140px] h-[140px] rounded-full ${coreClass} flex items-center justify-center`}
        style={{ background: coreGradient }}
      />

      {/* ULTRON title */}
      <div className="absolute bottom-8 flex flex-col items-center gap-2">
        <h1 className="text-2xl font-bold text-ultron-red text-glow-red tracking-wider">
          ULTRON
        </h1>

        {/* Status badge with animated transitions */}
        <AnimatePresence mode="wait">
          <motion.span
            key={state}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2 }}
            className={`text-xs uppercase tracking-widest ${
              isListening ? "text-ultron-cyan" : "text-ultron-red/60"
            }`}
          >
            {stateLabels[state]}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}
