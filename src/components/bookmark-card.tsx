"use client";

import type { Bookmark } from "@/app/page";

interface BookmarkCardProps {
  bookmark: Bookmark;
  onToggleFavorite: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onTagClick: (tag: string) => void;
}

export function BookmarkCard({
  bookmark,
  onToggleFavorite,
  onEdit,
  onDelete,
  onTagClick,
}: BookmarkCardProps) {
  const tags = bookmark.tags
    ? bookmark.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  const hostname = (() => {
    try {
      return new URL(bookmark.url).hostname.replace("www.", "");
    } catch {
      return bookmark.url;
    }
  })();

  const timeAgo = (() => {
    const now = new Date();
    const created = new Date(bookmark.createdAt + "Z");
    const diffMs = now.getTime() - created.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 30) return `${diffDays}d ago`;
    return created.toLocaleDateString();
  })();

  return (
    <div
      className="bookmark-card group relative rounded-xl border border-border bg-surface
                 hover:border-border-hover hover:bg-surface-hover
                 transition-all duration-200 p-4 space-y-3"
    >
      {/* Top: Favicon + Title + Favorite */}
      <div className="flex items-start gap-3">
        {/* Favicon */}
        <div className="flex-shrink-0 mt-0.5">
          {bookmark.favicon ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={bookmark.favicon}
              alt=""
              className="w-5 h-5 rounded"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = "none";
                target.nextElementSibling?.classList.remove("hidden");
              }}
            />
          ) : null}
          <div
            className={`w-5 h-5 rounded bg-primary/20 flex items-center justify-center ${bookmark.favicon ? "hidden" : ""}`}
          >
            <span className="text-[10px] font-bold text-primary uppercase">
              {hostname.charAt(0)}
            </span>
          </div>
        </div>

        {/* Title & URL */}
        <div className="flex-1 min-w-0">
          <a
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-foreground hover:text-primary transition-colors
                       block truncate"
            title={bookmark.title || bookmark.url}
          >
            {bookmark.title || bookmark.url}
          </a>
          <p className="text-xs text-muted truncate mt-0.5">{hostname}</p>
        </div>

        {/* Favorite Button */}
        <button
          onClick={onToggleFavorite}
          className={`flex-shrink-0 p-1 rounded-md transition-all duration-200 cursor-pointer ${
            bookmark.isFavorite
              ? "text-favorite"
              : "text-muted opacity-0 group-hover:opacity-100 hover:text-favorite"
          }`}
          title={bookmark.isFavorite ? "Unstar" : "Star"}
        >
          <svg
            className="w-4 h-4"
            fill={bookmark.isFavorite ? "currentColor" : "none"}
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
            />
          </svg>
        </button>
      </div>

      {/* Description */}
      {bookmark.description && (
        <p className="text-xs text-muted line-clamp-2 leading-relaxed">
          {bookmark.description}
        </p>
      )}

      {/* Bottom: Tags + Actions */}
      <div className="flex items-center justify-between gap-2">
        {/* Tags */}
        <div className="flex items-center gap-1.5 flex-1 min-w-0 overflow-hidden">
          {tags.slice(0, 3).map((tag) => (
            <button
              key={tag}
              onClick={() => onTagClick(tag)}
              className="tag-badge cursor-pointer"
            >
              {tag}
            </button>
          ))}
          {tags.length > 3 && (
            <span className="text-[10px] text-muted">+{tags.length - 3}</span>
          )}
        </div>

        {/* Time + Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-[10px] text-muted">{timeAgo}</span>

          {/* Action buttons - visible on hover */}
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              onClick={onEdit}
              className="p-1.5 rounded-md text-muted hover:text-foreground hover:bg-border/30 transition-all cursor-pointer"
              title="Edit"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
              </svg>
            </button>
            <button
              onClick={onDelete}
              className="p-1.5 rounded-md text-muted hover:text-danger hover:bg-danger/10 transition-all cursor-pointer"
              title="Delete"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
