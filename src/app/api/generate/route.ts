import { GoogleGenAI, Type, type Schema } from "@google/genai";
import { NextResponse } from "next/server";
import { ExtractionError, extractSourceContent } from "@/lib/extractors";
import {
  GeneratedDeckPayloadSchema,
  GenerateRequestSchema,
} from "@/lib/schema";

const DIFFICULTY_INSTRUCTIONS = {
  beginner:
    "Core Concepts (Beginner): Focus on foundational definitions, clear intuition, and high-yield core concepts without overly obscure jargon.",
  intermediate:
    "Exam Prep (Intermediate): Focus on conceptual relationships, common exam traps, comparisons, and applied problem-solving.",
  advanced:
    "Deep Dive (Advanced): Focus on architectural tradeoffs, edge cases, formal mechanisms, and synthesis across subtopics.",
} as const;

const GEMINI_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "Concise, descriptive study deck title (3-8 words).",
    },
    summary: {
      type: Type.STRING,
      description: "Exactly 2 sentences summarizing the source material.",
    },
    flashcards: {
      type: Type.ARRAY,
      description: "Active-recall flashcards covering key concepts.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "Unique short ID such as fc-1." },
          front: {
            type: Type.STRING,
            description: "Clear question or active-recall prompt.",
          },
          back: {
            type: Type.STRING,
            description: "Concise, accurate answer.",
          },
          example: {
            type: Type.STRING,
            description: "Concrete real-world example or intuitive analogy.",
          },
          tag: {
            type: Type.STRING,
            description: "Short 1-3 word topic tag.",
          },
          masteryLevel: {
            type: Type.STRING,
            description: 'Always set to "new".',
          },
        },
        required: ["id", "front", "back", "example", "tag", "masteryLevel"],
      },
    },
    quiz: {
      type: Type.ARRAY,
      description: "Exactly 6 multiple-choice diagnostic questions.",
      minItems: "6",
      maxItems: "6",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "Unique short ID such as q-1." },
          question: {
            type: Type.STRING,
            description: "Clear multiple-choice question.",
          },
          options: {
            type: Type.ARRAY,
            description: "Exactly 4 plausible answer choices.",
            minItems: "4",
            maxItems: "4",
            items: { type: Type.STRING },
          },
          correctIndex: {
            type: Type.INTEGER,
            description: "Zero-based index (0 to 3) of the correct option.",
          },
          explanation: {
            type: Type.STRING,
            description:
              "Clear 1-2 sentence explanation of why the correct option is right.",
          },
        },
        required: ["id", "question", "options", "correctIndex", "explanation"],
      },
    },
  },
  required: ["title", "summary", "flashcards", "quiz"],
};

export async function POST(request: Request) {
  try {
    const rawKey = process.env.GEMINI_API_KEY?.trim() ?? "";
    const apiKey = rawKey.replace(/^['"]|['"]$/g, "");
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY is not configured. Add your Gemini API key to .env.local and restart the server.",
        },
        { status: 500 }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const parsedRequest = GenerateRequestSchema.safeParse(rawBody);
    if (!parsedRequest.success) {
      const firstIssue = parsedRequest.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message || "Invalid request parameters." },
        { status: 400 }
      );
    }

    const { sourceType, content, cardCount, difficulty } = parsedRequest.data;
    const extractedText = await extractSourceContent(sourceType, content);

    const ai = new GoogleGenAI({ apiKey });

    const prompt = [
      "You are NoteDeck AI, an expert instructional designer creating active-recall study decks and diagnostic quizzes.",
      `Target difficulty: ${DIFFICULTY_INSTRUCTIONS[difficulty]}`,
      `Requirements:`,
      `1. Create a concise, descriptive title.`,
      `2. Write a 2-sentence executive summary of the material.`,
      `3. Generate exactly ${cardCount} distinct flashcards. Every flashcard must have masteryLevel set to "new", a short topic tag, a crisp active-recall prompt on the front, a direct answer on the back, and a concrete real-world example or analogy.`,
      `4. Generate exactly 6 multiple-choice quiz questions with 4 distinct options each, correctIndex from 0 to 3, and a helpful explanation.`,
      `5. Base all content strictly on the provided source material.`,
      `\n--- SOURCE MATERIAL ---\n${extractedText}`,
    ].join("\n");

    const preferredModel = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
    const candidateModels = Array.from(
      new Set([preferredModel, "gemini-3.5-flash-lite", "gemini-2.5-flash"])
    );

    let response: Awaited<ReturnType<typeof ai.models.generateContent>> | null = null;
    let lastModelError: unknown = null;

    for (const model of candidateModels) {
      try {
        response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: GEMINI_RESPONSE_SCHEMA,
            temperature: 0.4,
          },
        });
        break;
      } catch (modelErr) {
        lastModelError = modelErr;
        const errStatus = (modelErr as { status?: number })?.status;
        if (errStatus === 404) {
          continue;
        }
        throw modelErr;
      }
    }

    if (!response) {
      throw lastModelError ?? new Error("No compatible Gemini model available.");
    }

    const responseText = response.text;
    if (!responseText) {
      return NextResponse.json(
        { error: "Gemini returned an empty response. Please try again." },
        { status: 502 }
      );
    }

    let rawPayload: unknown;
    try {
      rawPayload = JSON.parse(responseText);
    } catch {
      return NextResponse.json(
        { error: "Gemini returned malformed JSON. Please try again." },
        { status: 502 }
      );
    }

    // Normalize masteryLevel to "new" and ensure unique IDs before strict Zod validation
    if (rawPayload && typeof rawPayload === "object") {
      const candidate = rawPayload as Record<string, unknown>;
      if (Array.isArray(candidate.flashcards)) {
        candidate.flashcards = candidate.flashcards.map((card, idx) => {
          if (card && typeof card === "object") {
            const c = card as Record<string, unknown>;
            return {
              ...c,
              id: typeof c.id === "string" && c.id.trim() ? c.id : `fc-${idx + 1}`,
              masteryLevel: "new",
            };
          }
          return card;
        });
      }
      if (Array.isArray(candidate.quiz)) {
        candidate.quiz = candidate.quiz.slice(0, 6).map((q, idx) => {
          if (q && typeof q === "object") {
            const item = q as Record<string, unknown>;
            return {
              ...item,
              id: typeof item.id === "string" && item.id.trim() ? item.id : `q-${idx + 1}`,
            };
          }
          return q;
        });
      }
    }

    const validated = GeneratedDeckPayloadSchema.safeParse(rawPayload);
    if (!validated.success) {
      return NextResponse.json(
        {
          error:
            "Generated study deck failed schema validation. Please try generating again.",
          details: validated.error.flatten(),
        },
        { status: 502 }
      );
    }

    return NextResponse.json(validated.data, { status: 200 });
  } catch (err) {
    if (err instanceof ExtractionError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.statusCode }
      );
    }

    console.error("[/api/generate] Error:", err);

    const status =
      typeof (err as { status?: number })?.status === "number"
        ? (err as { status: number }).status
        : 500;
    const message = err instanceof Error ? err.message : "Unexpected error";

    if (status === 429 || /rate limit|quota|resource exhausted/i.test(message)) {
      return NextResponse.json(
        {
          error:
            "Gemini API rate limit reached. Please wait a few seconds and try again.",
        },
        { status: 429 }
      );
    }

    if (status === 401 || status === 403 || /api key|permission/i.test(message)) {
      return NextResponse.json(
        {
          error:
            "Gemini API authentication failed. Please verify GEMINI_API_KEY in .env.local.",
        },
        { status: 500 }
      );
    }

    if (status === 404) {
      return NextResponse.json(
        {
          error:
            "Configured Gemini model was not found for this API key. Set GEMINI_MODEL in .env.local or use the default gemini-3.5-flash-lite.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { error: "Failed to generate study deck. Please try again." },
      { status: 500 }
    );
  }
}
