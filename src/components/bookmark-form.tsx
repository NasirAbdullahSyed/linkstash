"use client";

import { useState } from "react";

interface BookmarkFormProps {
  onBookmarkCreated: () => void;
}

export function BookmarkForm({ onBookmarkCreated }: BookmarkFormProps) {
  const [url, setUrl] = useState("");
  const [tags, setTags] = useState("");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<{
    title: string | null;
    description: string | null;
    favicon: string | null;
  } | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const handleFetchPreview = async () => {
    if (!url.trim()) return;
    setPreviewLoading(true);
    setError(null);
    setShowPreview(true);

    try {
      const res = await fetch("/api/bookmarks/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to fetch preview");
        setPreview(null);
        return;
      }

      setPreview({
        title: data.title,
        description: data.description,
        favicon: data.favicon,
      });
      // Update URL with normalized version
      if (data.url) setUrl(data.url);
    } catch {
      setError("Failed to fetch preview");
      setPreview(null);
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: url.trim(),
          title: preview?.title || undefined,
          description: preview?.description || undefined,
          tags: tags.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to save bookmark");
        return;
      }

      // Reset form
      setUrl("");
      setTags("");
      setPreview(null);
      setShowPreview(false);
      onBookmarkCreated();
    } catch {
      setError("Failed to save bookmark");
    } finally {
      setLoading(false);
    }
  };

  const handleUrlKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Tab" && url.trim() && !preview && !previewLoading) {
      e.preventDefault();
      handleFetchPreview();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {/* URL Input Row */}
      <div className="flex gap-2">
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
              d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-3.061a4.5 4.5 0 00-1.242-7.244l4.5-4.5a4.5 4.5 0 016.364 6.364l-1.757 1.757"
            />
          </svg>
          <input
            id="url-input"
            type="text"
            placeholder="Paste a URL and press Tab to preview..."
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (preview) {
                setPreview(null);
                setShowPreview(false);
              }
            }}
            onKeyDown={handleUrlKeyDown}
            onBlur={() => {
              if (url.trim() && !preview && !previewLoading) {
                handleFetchPreview();
              }
            }}
            className="w-full pl-10 pr-4 py-3 text-sm bg-surface border border-border rounded-xl
                       placeholder-muted text-foreground
                       focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50
                       transition-all duration-200"
            autoFocus
          />
        </div>

        <button
          type="button"
          onClick={handleFetchPreview}
          disabled={!url.trim() || previewLoading}
          className="px-4 py-3 text-sm bg-surface border border-border rounded-xl text-muted
                     hover:text-foreground hover:border-border-hover
                     disabled:opacity-40 disabled:cursor-not-allowed
                     transition-all duration-200 cursor-pointer flex items-center gap-2"
        >
          {previewLoading ? (
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
          )}
          <span className="hidden sm:inline">Preview</span>
        </button>
      </div>

      {/* Preview Card */}
      {showPreview && (
        <div className="animate-slide-down rounded-xl border border-border bg-surface p-4 space-y-3">
          {previewLoading ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded animate-shimmer" />
                <div className="h-4 w-1/2 rounded animate-shimmer" />
              </div>
              <div className="h-3 w-3/4 rounded animate-shimmer" />
              <p className="text-xs text-muted flex items-center gap-1.5">
                <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Fetching page metadata...
              </p>
            </div>
          ) : preview ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                {preview.favicon && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={preview.favicon}
                    alt=""
                    className="w-4 h-4 rounded"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                )}
                <p className="text-sm font-medium text-foreground truncate">
                  {preview.title || "No title found"}
                </p>
              </div>
              {preview.description && (
                <p className="text-xs text-muted line-clamp-2">
                  {preview.description}
                </p>
              )}
              <p className="text-xs text-success flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                Metadata fetched successfully
              </p>
            </div>
          ) : error ? (
            <p className="text-xs text-danger flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
              {error}
            </p>
          ) : null}
        </div>
      )}

      {/* Tags + Submit Row */}
      <div className="flex gap-2">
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
              d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z"
            />
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
          </svg>
          <input
            id="tags-input"
            type="text"
            placeholder="Tags (comma separated: dev, tools, reading)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className="w-full pl-10 pr-4 py-3 text-sm bg-surface border border-border rounded-xl
                       placeholder-muted text-foreground
                       focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/50
                       transition-all duration-200"
          />
        </div>

        <button
          id="save-button"
          type="submit"
          disabled={!url.trim() || loading}
          className="px-6 py-3 text-sm font-medium bg-primary text-primary-text rounded-xl
                     hover:bg-primary-hover
                     disabled:opacity-40 disabled:cursor-not-allowed
                     transition-all duration-200 cursor-pointer flex items-center gap-2
                     glow-primary"
        >
          {loading ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Saving...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Stash
            </>
          )}
        </button>
      </div>

      {/* Error */}
      {error && !showPreview && (
        <div className="animate-fade-in rounded-lg border border-danger/30 bg-danger/10 px-4 py-2.5">
          <p className="text-xs text-danger">{error}</p>
        </div>
      )}
    </form>
  );
}
