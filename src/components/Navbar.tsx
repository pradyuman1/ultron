"use client";

import { Brain, Radio, Sun, Menu, X, LogIn, LogOut } from "lucide-react";
import { useSession, signIn, signOut } from "next-auth/react";
import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

interface NavbarProps {
  onMeetingMode: () => void;
  onMorningBrief: () => void;
}

export default function Navbar({ onMeetingMode, onMorningBrief }: NavbarProps) {
  const { data: session } = useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = (
    <>
      <Link
        href="/memory"
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-ultron-red/10 transition text-gray-300 hover:text-white"
      >
        <Brain size={18} />
        <span className="text-sm">Memory</span>
      </Link>

      <button
        onClick={onMeetingMode}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-ultron-red/10 transition text-gray-300 hover:text-white"
      >
        <Radio size={18} />
        <span className="text-sm">Meeting Mode</span>
      </button>

      <button
        onClick={onMorningBrief}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-ultron-red/10 transition text-gray-300 hover:text-white"
      >
        <Sun size={18} />
        <span className="text-sm">Morning Brief</span>
      </button>

      {session ? (
        <div className="flex items-center gap-2">
          {session.user?.image && (
            <img
              src={session.user.image}
              alt={session.user.name || "User"}
              className="rounded-full w-8 h-8 border border-ultron-border"
            />
          )}
          <button
            onClick={() => signOut()}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-ultron-red/10 transition text-gray-300 hover:text-white"
          >
            <LogOut size={18} />
            <span className="text-sm">Sign Out</span>
          </button>
        </div>
      ) : (
        <button
          onClick={() => signIn("google")}
          className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-ultron-red/10 transition text-gray-300 hover:text-white"
        >
          <LogIn size={18} />
          <span className="text-sm">Sign In</span>
        </button>
      )}
    </>
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-ultron-dark/80 backdrop-blur-lg border-b border-ultron-border">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="text-xl font-bold text-ultron-red text-glow-red tracking-wider">
          ULTRON
        </Link>

        {/* Desktop nav items */}
        <div className="hidden md:flex items-center gap-1">
          {navItems}
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden p-2 rounded-lg hover:bg-ultron-red/10 transition text-gray-300"
        >
          {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-ultron-border bg-ultron-dark/95 backdrop-blur-lg overflow-hidden"
          >
            <div className="flex flex-col p-4 gap-1">
              {navItems}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
