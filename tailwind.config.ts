import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ultron: {
          red: "#ff3046",
          cyan: "#00f0ff",
          dark: "#0a0a0f",
          panel: "#111118",
          border: "#1a1a25",
        },
      },
      boxShadow: {
        "red-glow": "0 0 30px rgba(255, 48, 70, 0.4), 0 0 60px rgba(255, 48, 70, 0.2)",
        "cyan-glow": "0 0 20px rgba(0, 240, 255, 0.3), 0 0 40px rgba(0, 240, 255, 0.15)",
        "red-pulse": "0 0 60px rgba(255, 48, 70, 0.6), 0 0 120px rgba(255, 48, 70, 0.3)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "spin-slow": "spin 8s linear infinite",
        "glow-pulse": "glowPulse 2s ease-in-out infinite",
      },
      keyframes: {
        glowPulse: {
          "0%, 100%": { opacity: "0.6", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.05)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
