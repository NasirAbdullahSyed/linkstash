import { db } from "@/db";
import { bookmarks } from "@/db/schema";
import { fetchLinkMetadata } from "@/lib/metadata";
import { eq, like, or, and, desc } from "drizzle-orm";
import type { SQL } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// GET /api/bookmarks — List all bookmarks with optional search & filter
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim();
    const tag = searchParams.get("tag")?.trim();
    const favoritesOnly = searchParams.get("favorites") === "true";

    const conditions: SQL[] = [];

    if (search) {
      const term = `%${search}%`;
      const searchCondition = or(
        like(bookmarks.url, term),
        like(bookmarks.title, term),
        like(bookmarks.description, term),
        like(bookmarks.tags, term)
      );
      if (searchCondition) conditions.push(searchCondition);
    }

    if (tag) {
      conditions.push(like(bookmarks.tags, `%${tag}%`));
    }

    if (favoritesOnly) {
      conditions.push(eq(bookmarks.isFavorite, true));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const results = await db
      .select()
      .from(bookmarks)
      .where(whereClause)
      .orderBy(desc(bookmarks.createdAt));

    return NextResponse.json(results);
  } catch (error) {
    console.error("Failed to fetch bookmarks:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookmarks" },
      { status: 500 }
    );
  }
}

// POST /api/bookmarks — Create a new bookmark
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, title, description, tags, isFavorite } = body;

    // Validate URL
    if (!url || typeof url !== "string" || url.trim() === "") {
      return NextResponse.json(
        { error: "URL is required" },
        { status: 400 }
      );
    }

    // Validate URL format
    let normalizedUrl = url.trim();
    if (
      !normalizedUrl.startsWith("http://") &&
      !normalizedUrl.startsWith("https://")
    ) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    try {
      new URL(normalizedUrl);
    } catch {
      return NextResponse.json(
        { error: "Invalid URL format" },
        { status: 400 }
      );
    }

    // Check for duplicate URL
    const existing = await db
      .select()
      .from(bookmarks)
      .where(eq(bookmarks.url, normalizedUrl))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "This URL has already been bookmarked", existing: existing[0] },
        { status: 409 }
      );
    }

    // Fetch metadata if title/description not provided
    let metadata = { title: null as string | null, description: null as string | null, favicon: null as string | null };
    if (!title || !description) {
      metadata = await fetchLinkMetadata(normalizedUrl);
    }

    const result = await db
      .insert(bookmarks)
      .values({
        url: normalizedUrl,
        title: title?.trim() || metadata.title || normalizedUrl,
        description: description?.trim() || metadata.description || null,
        favicon: metadata.favicon || null,
        tags: tags?.trim() || "",
        isFavorite: isFavorite || false,
      })
      .returning();

    return NextResponse.json(result[0], { status: 201 });
  } catch (error) {
    console.error("Failed to create bookmark:", error);
    return NextResponse.json(
      { error: "Failed to create bookmark" },
      { status: 500 }
    );
  }
}
