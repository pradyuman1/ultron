import "./globals.css";
import type { Metadata, Viewport } from "next";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "ULTRON - Personal AI Assistant",
  description:
    "Your personal AI assistant powered by Gemini. Voice-activated, memory-enabled, always ready.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#0a0a0f",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-grid min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
