import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import { YoutubeTranscript } from "youtube-transcript";
import type { SourceType } from "@/types";

const MAX_EXTRACTED_CHARS = 15_000;

export class ExtractionError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "ExtractionError";
    this.statusCode = statusCode;
  }
}

export function extractYouTubeVideoId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "music.youtube.com"
    ) {
      if (parsed.pathname === "/watch") {
        const id = parsed.searchParams.get("v");
        return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }

      const parts = parsed.pathname.split("/").filter(Boolean);
      if (
        parts.length >= 2 &&
        (parts[0] === "shorts" || parts[0] === "embed" || parts[0] === "live")
      ) {
        const id = parts[1];
        return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
      }
    }

    return null;
  } catch {
    return null;
  }
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(parseInt(dec, 10))
    );
}

export function normalizeWhitespace(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function smartChunkText(
  text: string,
  maxChars: number = MAX_EXTRACTED_CHARS
): string {
  if (text.length <= maxChars) return text;

  const separator = "\n\n[...]\n\n";
  const budget = maxChars - separator.length * 2;
  const sliceSize = Math.floor(budget / 3);

  const beginning = text.slice(0, sliceSize).trimEnd();
  const midStart = Math.max(
    sliceSize,
    Math.floor(text.length / 2 - sliceSize / 2)
  );
  const middle = text.slice(midStart, midStart + sliceSize).trim();
  const end = text.slice(text.length - sliceSize).trimStart();

  return `${beginning}${separator}${middle}${separator}${end}`.slice(
    0,
    maxChars
  );
}

function isBlockedHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "127.0.0.1" ||
    lower === "0.0.0.0" ||
    lower === "::1" ||
    lower.endsWith(".local")
  ) {
    return true;
  }
  if (
    /^10\.\d+\.\d+\.\d+$/.test(lower) ||
    /^192\.168\.\d+\.\d+$/.test(lower) ||
    /^169\.254\.\d+\.\d+$/.test(lower) ||
    /^172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+$/.test(lower)
  ) {
    return true;
  }
  return false;
}

export async function extractYouTubeTranscript(rawUrl: string): Promise<string> {
  const videoId = extractYouTubeVideoId(rawUrl);
  if (!videoId) {
    throw new ExtractionError(
      "Invalid YouTube URL. Please provide a valid youtube.com/watch, youtu.be, or Shorts link.",
      400
    );
  }

  try {
    const segments = await YoutubeTranscript.fetchTranscript(videoId);
    if (!segments || segments.length === 0) {
      throw new ExtractionError(
        "Captions are unavailable or empty for this YouTube video. Try another video or paste the transcript text.",
        400
      );
    }

    const combined = normalizeWhitespace(
      segments.map((s) => decodeHtmlEntities(s.text)).join(" ")
    );

    if (combined.length < 50) {
      throw new ExtractionError(
        "The fetched YouTube transcript is too short to generate a study deck.",
        400
      );
    }

    return smartChunkText(combined);
  } catch (err) {
    if (err instanceof ExtractionError) throw err;
    const message = err instanceof Error ? err.message : "";
    if (
      /disabled|not available|unavailable|could not find|no transcript/i.test(
        message
      )
    ) {
      throw new ExtractionError(
        "Captions are disabled or unavailable for this YouTube video. Please try a video with captions or paste the transcript under Paste Notes.",
        400
      );
    }
    throw new ExtractionError(
      "Unable to fetch the YouTube transcript right now. Check the video URL or paste the notes directly.",
      400
    );
  }
}

export async function extractArticleText(rawUrl: string): Promise<string> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new ExtractionError(
      "Invalid article URL. Please enter a full URL starting with https:// or http://.",
      400
    );
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new ExtractionError(
      "Only http:// and https:// article URLs are supported.",
      400
    );
  }

  if (isBlockedHostname(parsed.hostname)) {
    throw new ExtractionError(
      "Private or local network URLs cannot be fetched.",
      400
    );
  }

  let html: string;
  try {
    const response = await fetch(parsed.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      throw new ExtractionError(
        `Could not fetch article (HTTP ${response.status}). The site may block automated readers—try pasting the article text directly.`,
        400
      );
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (
      contentType &&
      !contentType.includes("text/html") &&
      !contentType.includes("application/xhtml+xml") &&
      !contentType.includes("text/plain")
    ) {
      throw new ExtractionError(
        "The provided URL did not return an HTML or text article.",
        400
      );
    }

    html = await response.text();
  } catch (err) {
    if (err instanceof ExtractionError) throw err;
    throw new ExtractionError(
      "Failed to fetch the article URL (request timed out or network blocked). Try pasting the article text under Paste Notes.",
      400
    );
  }

  try {
    const { document } = parseHTML(html);
    for (const selector of [
      "script",
      "style",
      "noscript",
      "nav",
      "footer",
      "aside",
      "iframe",
    ]) {
      document.querySelectorAll(selector).forEach((el: Element) => el.remove());
    }

    const reader = new Readability(document as unknown as Document);
    const article = reader.parse();

    const rawText =
      article?.textContent ||
      document.body?.textContent ||
      "";
    const cleaned = normalizeWhitespace(rawText);

    if (cleaned.length < 100) {
      throw new ExtractionError(
        "Could not extract enough readable text from this webpage. Try pasting the article content directly.",
        400
      );
    }

    const titled = article?.title
      ? `${article.title.trim()}\n\n${cleaned}`
      : cleaned;

    return smartChunkText(titled);
  } catch (err) {
    if (err instanceof ExtractionError) throw err;
    throw new ExtractionError(
      "Failed to parse readable content from the webpage.",
      400
    );
  }
}

export async function extractSourceContent(
  sourceType: SourceType,
  content: string
): Promise<string> {
  if (sourceType === "youtube") {
    return extractYouTubeTranscript(content);
  }

  if (sourceType === "article") {
    return extractArticleText(content);
  }

  const normalized = normalizeWhitespace(content);
  if (normalized.length < 50) {
    throw new ExtractionError(
      "Please paste at least 50 characters of lecture notes or study text.",
      400
    );
  }

  return smartChunkText(normalized);
}
