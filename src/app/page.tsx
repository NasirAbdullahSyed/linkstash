"use client";

import { useState, useEffect, useCallback } from "react";
import { BookmarkForm } from "@/components/bookmark-form";
import { BookmarkCard } from "@/components/bookmark-card";
import { EditModal } from "@/components/edit-modal";
import { DeleteModal } from "@/components/delete-modal";
import { Toast } from "@/components/toast";
import { EmptyState } from "@/components/empty-state";

export interface Bookmark {
  id: number;
  url: string;
  title: string | null;
  description: string | null;
  favicon: string | null;
  tags: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

type FilterMode = "all" | "favorites";

export default function HomePage() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [editingBookmark, setEditingBookmark] = useState<Bookmark | null>(null);
  const [deletingBookmark, setDeletingBookmark] = useState<Bookmark | null>(
    null
  );
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchBookmarks = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.set("search", searchQuery);
      if (selectedTag) params.set("tag", selectedTag);
      if (filterMode === "favorites") params.set("favorites", "true");

      const res = await fetch(`/api/bookmarks?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setBookmarks(data);
    } catch {
      showToast("Failed to load bookmarks", "error");
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedTag, filterMode]);

  useEffect(() => {
    fetchBookmarks();
  }, [fetchBookmarks]);

  const handleBookmarkCreated = () => {
    fetchBookmarks();
    showToast("Bookmark saved!");
  };

  const handleToggleFavorite = async (bookmark: Bookmark) => {
    try {
      const res = await fetch(`/api/bookmarks/${bookmark.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFavorite: !bookmark.isFavorite }),
      });
      if (!res.ok) throw new Error("Failed to update");
      fetchBookmarks();
    } catch {
      showToast("Failed to update bookmark", "error");
    }
  };

  const handleEdit = async (
    id: number,
    data: { title: string; description: string; tags: string }
  ) => {
    try {
      const res = await fetch(`/api/bookmarks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update");
      setEditingBookmark(null);
      fetchBookmarks();
      showToast("Bookmark updated!");
    } catch {
      showToast("Failed to update bookmark", "error");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/bookmarks/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setDeletingBookmark(null);
      fetchBookmarks();
      showToast("Bookmark deleted");
    } catch {
      showToast("Failed to delete bookmark", "error");
    }
  };

  // Extract all unique tags from bookmarks
  const allTags = Array.from(
    new Set(
      bookmarks
        .flatMap((b) => (b.tags ? b.tags.split(",").map((t) => t.trim()) : []))
        .filter(Boolean)
    )
  ).sort();

  const stats = {
    total: bookmarks.length,
    favorites: bookmarks.filter((b) => b.isFavorite).length,
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="glass sticky top-0 z-40 border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                  />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-semibold gradient-text">
                  LinkStash
                </h1>
                <p className="text-xs text-muted hidden sm:block">
                  Your personal bookmark manager
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-4 text-xs text-muted">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-primary" />
                {stats.total} saved
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-favorite" />
                {stats.favorites} starred
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-6 w-full">
        {/* Add Bookmark Form */}
        <BookmarkForm onBookmarkCreated={handleBookmarkCreated} />

        {/* Search & Filter Bar */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
              />
            </svg>
            <input
              id="search-input"
              type="text"
              placeholder="Search bookmarks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-surface border border-border rounded-lg
                         placeholder-muted text-foreground
                         focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50
                         transition-all duration-200"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Filter Buttons */}
          <div className="flex gap-2">
            <button
              id="filter-all"
              onClick={() => {
                setFilterMode("all");
                setSelectedTag(null);
              }}
              className={`px-4 py-2.5 text-sm rounded-lg border transition-all duration-200 cursor-pointer ${
                filterMode === "all" && !selectedTag
                  ? "bg-primary/15 border-primary/40 text-primary-hover"
                  : "bg-surface border-border text-muted hover:text-foreground hover:border-border-hover"
              }`}
            >
              All
            </button>
            <button
              id="filter-favorites"
              onClick={() => {
                setFilterMode("favorites");
                setSelectedTag(null);
              }}
              className={`px-4 py-2.5 text-sm rounded-lg border transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                filterMode === "favorites"
                  ? "bg-favorite/15 border-favorite/40 text-favorite"
                  : "bg-surface border-border text-muted hover:text-foreground hover:border-border-hover"
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
              </svg>
              Starred
            </button>
          </div>
        </div>

        {/* Tags row */}
        {allTags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2 animate-fade-in">
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  setSelectedTag(selectedTag === tag ? null : tag);
                  setFilterMode("all");
                }}
                className={`tag-badge cursor-pointer transition-all duration-200 ${
                  selectedTag === tag
                    ? "!bg-primary/25 !border-primary/50 !text-primary-hover"
                    : ""
                }`}
              >
                # {tag}
              </button>
            ))}
          </div>
        )}

        {/* Bookmark List */}
        <div className="mt-6">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="rounded-xl border border-border p-5 space-y-3"
                >
                  <div className="h-4 w-3/4 rounded animate-shimmer" />
                  <div className="h-3 w-full rounded animate-shimmer" />
                  <div className="h-3 w-1/2 rounded animate-shimmer" />
                </div>
              ))}
            </div>
          ) : bookmarks.length === 0 ? (
            <EmptyState
              hasFilters={!!searchQuery || !!selectedTag || filterMode === "favorites"}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {bookmarks.map((bookmark) => (
                <BookmarkCard
                  key={bookmark.id}
                  bookmark={bookmark}
                  onToggleFavorite={() => handleToggleFavorite(bookmark)}
                  onEdit={() => setEditingBookmark(bookmark)}
                  onDelete={() => setDeletingBookmark(bookmark)}
                  onTagClick={(tag) => {
                    setSelectedTag(tag);
                    setFilterMode("all");
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-4 mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center text-xs text-muted">
          LinkStash — built with Next.js, SQLite &amp; Drizzle
        </div>
      </footer>

      {/* Modals */}
      {editingBookmark && (
        <EditModal
          bookmark={editingBookmark}
          onSave={(data) => handleEdit(editingBookmark.id, data)}
          onClose={() => setEditingBookmark(null)}
        />
      )}
      {deletingBookmark && (
        <DeleteModal
          bookmark={deletingBookmark}
          onConfirm={() => handleDelete(deletingBookmark.id)}
          onClose={() => setDeletingBookmark(null)}
        />
      )}

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
}
