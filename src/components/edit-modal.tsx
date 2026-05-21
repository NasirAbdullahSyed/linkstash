"use client";

import { useState } from "react";
import type { Bookmark } from "@/app/page";

interface EditModalProps {
  bookmark: Bookmark;
  onSave: (data: { title: string; description: string; tags: string }) => void;
  onClose: () => void;
}

export function EditModal({ bookmark, onSave, onClose }: EditModalProps) {
  const [title, setTitle] = useState(bookmark.title || "");
  const [description, setDescription] = useState(bookmark.description || "");
  const [tags, setTags] = useState(bookmark.tags || "");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSave({ title, description, tags });
    setSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content w-full max-w-lg mx-4 rounded-2xl border border-border bg-surface p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">
            Edit Bookmark
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-muted hover:text-foreground transition-colors cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* URL (read-only) */}
        <div className="text-xs text-muted truncate px-1">{bookmark.url}</div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="edit-title"
              className="text-xs font-medium text-muted"
            >
              Title
            </label>
            <input
              id="edit-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-background border border-border rounded-lg
                         placeholder-muted text-foreground
                         focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50
                         transition-all duration-200"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="edit-description"
              className="text-xs font-medium text-muted"
            >
              Description
            </label>
            <textarea
              id="edit-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2.5 text-sm bg-background border border-border rounded-lg
                         placeholder-muted text-foreground resize-none
                         focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50
                         transition-all duration-200"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="edit-tags"
              className="text-xs font-medium text-muted"
            >
              Tags
            </label>
            <input
              id="edit-tags"
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="dev, tools, reading"
              className="w-full px-3 py-2.5 text-sm bg-background border border-border rounded-lg
                         placeholder-muted text-foreground
                         focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50
                         transition-all duration-200"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm border border-border rounded-lg text-muted
                         hover:text-foreground hover:border-border-hover transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 px-4 py-2.5 text-sm font-medium bg-primary text-primary-text rounded-lg
                         hover:bg-primary-hover disabled:opacity-50
                         transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
