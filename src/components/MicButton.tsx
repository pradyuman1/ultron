"use client";

import { Mic, MicOff } from "lucide-react";
import { motion } from "framer-motion";

interface MicButtonProps {
  isListening: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export default function MicButton({
  isListening,
  onClick,
  disabled = false,
}: MicButtonProps) {
  return (
    <div className="relative flex items-center justify-center my-6">
      {/* Pulsing ring when listening */}
      {isListening && (
        <motion.div
          className="absolute w-20 h-20 rounded-full border-2 border-ultron-cyan/50"
          animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      <motion.button
        whileTap={{ scale: 0.9 }}
        whileHover={!disabled ? { scale: 1.05 } : undefined}
        onClick={onClick}
        disabled={disabled}
        className={`relative z-10 w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 ${
          disabled
            ? "opacity-50 cursor-not-allowed bg-gray-700"
            : isListening
            ? "bg-ultron-cyan shadow-[0_0_30px_rgba(0,240,255,0.4)]"
            : "bg-ultron-red hover:shadow-[0_0_30px_rgba(255,48,70,0.4)]"
        }`}
      >
        {isListening ? (
          <MicOff className="text-white" size={24} />
        ) : (
          <Mic className="text-white" size={24} />
        )}
      </motion.button>
    </div>
  );
}
