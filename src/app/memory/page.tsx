"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  Pencil,
  Trash2,
  Plus,
  ArrowLeft,
  Search,
  User,
  Target,
  Heart,
  Users,
  CheckSquare,
  Tag,
  Save,
  X,
} from "lucide-react";
import Link from "next/link";
import { Memory } from "@/types";

type MemoryCategory = Memory["category"];

const categoryConfig: Record<
  MemoryCategory,
  { icon: React.ElementType; color: string; bgColor: string }
> = {
  name: { icon: User, color: "text-blue-400", bgColor: "bg-blue-400/10" },
  goal: { icon: Target, color: "text-green-400", bgColor: "bg-green-400/10" },
  preference: { icon: Heart, color: "text-pink-400", bgColor: "bg-pink-400/10" },
  person: { icon: Users, color: "text-purple-400", bgColor: "bg-purple-400/10" },
  task: {
    icon: CheckSquare,
    color: "text-orange-400",
    bgColor: "bg-orange-400/10",
  },
  general: { icon: Tag, color: "text-gray-400", bgColor: "bg-gray-400/10" },
};

const allCategories: MemoryCategory[] = [
  "name",
  "goal",
  "preference",
  "person",
  "task",
  "general",
];

export default function MemoryPage() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    MemoryCategory | "all"
  >("all");
  const [showAddForm, setShowAddForm] = useState(false);
  const [newFact, setNewFact] = useState("");
  const [newCategory, setNewCategory] = useState<MemoryCategory>("general");
  const [isLoading, setIsLoading] = useState(true);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Fetch memories on mount
  useEffect(() => {
    fetchMemories();
  }, []);

  const fetchMemories = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/memory");
      const data = await response.json();
      setMemories(data.memories || data || []);
    } catch (error) {
      console.error("Error fetching memories:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter logic
  const filteredMemories = memories.filter((memory) => {
    const matchesSearch =
      !searchQuery ||
      memory.fact.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || memory.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Edit memory
  const startEdit = (memory: Memory) => {
    setEditingId(memory.id);
    setEditText(memory.fact);
  };

  const saveEdit = async (id: string) => {
    try {
      await fetch("/api/memory", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, fact: editText }),
      });
      setMemories((prev) =>
        prev.map((m) => (m.id === id ? { ...m, fact: editText } : m))
      );
      setEditingId(null);
      setEditText("");
    } catch (error) {
      console.error("Error updating memory:", error);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  // Delete memory
  const deleteMemory = async (id: string) => {
    try {
      await fetch("/api/memory", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      setMemories((prev) => prev.filter((m) => m.id !== id));
      setDeleteConfirmId(null);
    } catch (error) {
      console.error("Error deleting memory:", error);
    }
  };

  // Add memory
  const addMemory = async () => {
    if (!newFact.trim()) return;
    try {
      const response = await fetch("/api/memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fact: newFact, category: newCategory, source: "manual" }),
      });
      const data = await response.json();
      setMemories((prev) => [data, ...prev]);
      setNewFact("");
      setNewCategory("general");
      setShowAddForm(false);
    } catch (error) {
      console.error("Error adding memory:", error);
    }
  };

  const formatDate = (date: Date | string | number) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-ultron-dark">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-ultron-dark/90 backdrop-blur-lg border-b border-ultron-border">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-lg hover:bg-ultron-red/10 transition text-gray-400 hover:text-white"
            >
              <ArrowLeft size={20} />
            </Link>
            <Brain className="text-ultron-red" size={22} />
            <h1 className="text-xl font-bold text-white">ULTRON Memory</h1>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-3 py-2 bg-ultron-red rounded-lg text-white text-sm font-semibold hover:bg-ultron-red/80 transition"
          >
            <Plus size={16} />
            Add Memory
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Search bar */}
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
            size={18}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search memories..."
            className="w-full bg-ultron-panel border border-ultron-border rounded-lg pl-10 pr-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-ultron-red/50 transition"
          />
        </div>

        {/* Category filter pills */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
              selectedCategory === "all"
                ? "bg-ultron-red text-white"
                : "bg-ultron-panel text-gray-400 hover:text-white border border-ultron-border"
            }`}
          >
            All
          </button>
          {allCategories.map((cat) => {
            const config = categoryConfig[cat];
            const Icon = config.icon;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? `${config.bgColor} ${config.color} ring-1 ring-current`
                    : "bg-ultron-panel text-gray-400 hover:text-white border border-ultron-border"
                }`}
              >
                <Icon size={12} />
                <span className="capitalize">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Add form */}
        <AnimatePresence>
          {showAddForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="bg-ultron-panel border border-ultron-border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">
                    Add New Memory
                  </h3>
                  <button
                    onClick={() => setShowAddForm(false)}
                    className="text-gray-500 hover:text-white transition"
                  >
                    <X size={16} />
                  </button>
                </div>
                <input
                  type="text"
                  value={newFact}
                  onChange={(e) => setNewFact(e.target.value)}
                  placeholder="Enter a fact or memory..."
                  className="w-full bg-ultron-dark border border-ultron-border rounded-lg px-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-ultron-red/50 transition"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") addMemory();
                  }}
                />
                <div className="flex items-center gap-3">
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as MemoryCategory)
                    }
                    className="bg-ultron-dark border border-ultron-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ultron-red/50 transition"
                  >
                    {allCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={addMemory}
                    disabled={!newFact.trim()}
                    className="flex items-center gap-2 px-4 py-2 bg-ultron-red rounded-lg text-white text-sm font-semibold hover:bg-ultron-red/80 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Save size={14} />
                    Save
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading */}
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-ultron-panel border border-ultron-border rounded-lg p-4 animate-pulse"
              >
                <div className="h-4 w-20 bg-ultron-border rounded mb-3" />
                <div className="h-4 w-full bg-ultron-border/50 rounded mb-2" />
                <div className="h-3 w-24 bg-ultron-border/30 rounded" />
              </div>
            ))}
          </div>
        )}

        {/* Memory list */}
        {!isLoading && (
          <AnimatePresence mode="popLayout">
            {filteredMemories.length > 0 ? (
              filteredMemories.map((memory) => {
                const config = categoryConfig[memory.category] || categoryConfig.general;
                const Icon = config.icon;
                const isEditing = editingId === memory.id;
                const isDeleting = deleteConfirmId === memory.id;

                return (
                  <motion.div
                    key={memory.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="bg-ultron-panel border border-ultron-border rounded-lg p-4 mb-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        {/* Category badge */}
                        <div
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold mb-2 ${config.bgColor} ${config.color}`}
                        >
                          <Icon size={10} />
                          <span className="capitalize">{memory.category}</span>
                        </div>

                        {/* Fact text */}
                        {isEditing ? (
                          <div className="flex items-center gap-2 mt-1">
                            <input
                              type="text"
                              value={editText}
                              onChange={(e) => setEditText(e.target.value)}
                              className="flex-1 bg-ultron-dark border border-ultron-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-ultron-red/50 transition"
                              onKeyDown={(e) => {
                                if (e.key === "Enter") saveEdit(memory.id);
                                if (e.key === "Escape") cancelEdit();
                              }}
                              autoFocus
                            />
                            <button
                              onClick={() => saveEdit(memory.id)}
                              className="px-3 py-2 bg-ultron-red rounded-lg text-white text-xs font-semibold hover:bg-ultron-red/80 transition"
                            >
                              Save
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="px-3 py-2 bg-ultron-panel border border-ultron-border rounded-lg text-gray-400 text-xs hover:text-white transition"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <p className="text-sm text-gray-200 leading-relaxed">
                            {memory.fact}
                          </p>
                        )}

                        {/* Metadata */}
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-xs text-gray-500">
                            {formatDate(memory.createdAt)}
                          </span>
                          {memory.source && (
                            <span className="text-xs text-gray-600 bg-ultron-dark/50 px-2 py-0.5 rounded">
                              {memory.source}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      {!isEditing && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => startEdit(memory)}
                            className="p-2 rounded-lg hover:bg-ultron-red/10 transition text-gray-500 hover:text-ultron-cyan"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(memory.id)}
                            className="p-2 rounded-lg hover:bg-ultron-red/10 transition text-gray-500 hover:text-ultron-red"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Delete confirmation */}
                    <AnimatePresence>
                      {isDeleting && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-3 pt-3 border-t border-ultron-border flex items-center justify-between"
                        >
                          <span className="text-xs text-ultron-red">
                            Delete this memory?
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => deleteMemory(memory.id)}
                              className="px-3 py-1.5 bg-ultron-red/20 text-ultron-red rounded text-xs font-semibold hover:bg-ultron-red/30 transition"
                            >
                              Delete
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-3 py-1.5 bg-ultron-panel border border-ultron-border rounded text-xs text-gray-400 hover:text-white transition"
                            >
                              Cancel
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-16"
              >
                <Brain className="mx-auto text-gray-700 mb-4" size={48} />
                <p className="text-gray-500 text-lg">No memories found</p>
                <p className="text-gray-600 text-sm mt-1">
                  {searchQuery || selectedCategory !== "all"
                    ? "Try adjusting your search or filters"
                    : "Start adding memories to build Ultron's knowledge base"}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
