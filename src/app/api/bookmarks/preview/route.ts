import { fetchLinkMetadata } from "@/lib/metadata";
import { NextRequest, NextResponse } from "next/server";

// POST /api/bookmarks/preview — Fetch metadata for a URL without saving
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url || typeof url !== "string" || url.trim() === "") {
      return NextResponse.json(
        { error: "URL is required" },
        { status: 400 }
      );
    }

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

    const metadata = await fetchLinkMetadata(normalizedUrl);

    return NextResponse.json({
      url: normalizedUrl,
      ...metadata,
    });
  } catch (error) {
    console.error("Failed to fetch preview:", error);
    return NextResponse.json(
      { error: "Failed to fetch preview" },
      { status: 500 }
    );
  }
}
