import * as cheerio from "cheerio";

export interface LinkMetadata {
  title: string | null;
  description: string | null;
  favicon: string | null;
}

/**
 * Fetches metadata (title, description, favicon) from a given URL.
 * Gracefully handles failures — returns nulls if the URL is unreachable,
 * times out, or returns invalid HTML.
 *
 * EDGE CASE: If the URL is unreachable (network error, DNS failure, SSL error,
 * HTTP 4xx/5xx), this function catches the error and returns null values instead
 * of throwing. Without this handling, submitting any broken or internal URL would
 * crash the bookmark creation flow entirely.
 */
export async function fetchLinkMetadata(url: string): Promise<LinkMetadata> {
  const empty: LinkMetadata = { title: null, description: null, favicon: null };

  try {
    // Validate URL format before attempting fetch
    const parsedUrl = new URL(url);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000); // 5s timeout

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; LinkStash/1.0; +https://github.com)",
      },
      redirect: "follow",
    });

    clearTimeout(timeout);

    if (!response.ok) {
      return empty;
    }

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("text/html")) {
      return empty;
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Extract title: prefer og:title > twitter:title > <title> tag
    const title =
      $('meta[property="og:title"]').attr("content") ||
      $('meta[name="twitter:title"]').attr("content") ||
      $("title").first().text() ||
      null;

    // Extract description: prefer og:description > meta description
    const description =
      $('meta[property="og:description"]').attr("content") ||
      $('meta[name="description"]').attr("content") ||
      null;

    // Extract favicon: prefer link[rel="icon"] > default /favicon.ico
    let favicon =
      $('link[rel="icon"]').attr("href") ||
      $('link[rel="shortcut icon"]').attr("href") ||
      null;

    // Resolve relative favicon URLs to absolute
    if (favicon && !favicon.startsWith("http")) {
      favicon = new URL(favicon, `${parsedUrl.protocol}//${parsedUrl.host}`)
        .href;
    }

    // Fallback to default favicon path
    if (!favicon) {
      favicon = `${parsedUrl.protocol}//${parsedUrl.host}/favicon.ico`;
    }

    return {
      title: title?.trim() || null,
      description: description?.trim() || null,
      favicon,
    };
  } catch {
    // Network errors, DNS failures, timeouts, invalid URLs — all caught here.
    // We return empty metadata so the bookmark still gets created with the raw URL.
    return empty;
  }
}
