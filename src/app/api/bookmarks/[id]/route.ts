import { db } from "@/db";
import { bookmarks } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

type RouteParams = { params: Promise<{ id: string }> };

// GET /api/bookmarks/:id — Get a single bookmark
export async function GET(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const bookmarkId = parseInt(id, 10);

    if (isNaN(bookmarkId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const result = await db
      .select()
      .from(bookmarks)
      .where(eq(bookmarks.id, bookmarkId))
      .limit(1);

    if (result.length === 0) {
      return NextResponse.json(
        { error: "Bookmark not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Failed to fetch bookmark:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookmark" },
      { status: 500 }
    );
  }
}

// PUT /api/bookmarks/:id — Update a bookmark
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const bookmarkId = parseInt(id, 10);

    if (isNaN(bookmarkId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const body = await request.json();
    const { title, description, tags, isFavorite } = body;

    const existing = await db
      .select()
      .from(bookmarks)
      .where(eq(bookmarks.id, bookmarkId))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json(
        { error: "Bookmark not found" },
        { status: 404 }
      );
    }

    const result = await db
      .update(bookmarks)
      .set({
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && { description: description.trim() }),
        ...(tags !== undefined && { tags: tags.trim() }),
        ...(isFavorite !== undefined && { isFavorite }),
        updatedAt: sql`datetime('now')`,
      })
      .where(eq(bookmarks.id, bookmarkId))
      .returning();

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Failed to update bookmark:", error);
    return NextResponse.json(
      { error: "Failed to update bookmark" },
      { status: 500 }
    );
  }
}

// DELETE /api/bookmarks/:id — Delete a bookmark
export async function DELETE(_request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const bookmarkId = parseInt(id, 10);

    if (isNaN(bookmarkId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const existing = await db
      .select()
      .from(bookmarks)
      .where(eq(bookmarks.id, bookmarkId))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json(
        { error: "Bookmark not found" },
        { status: 404 }
      );
    }

    await db.delete(bookmarks).where(eq(bookmarks.id, bookmarkId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete bookmark:", error);
    return NextResponse.json(
      { error: "Failed to delete bookmark" },
      { status: 500 }
    );
  }
}
