import type { z } from "zod";
import type {
  DifficultySchema,
  FlashcardSchema,
  GeneratedDeckPayloadSchema,
  GenerateRequestSchema,
  MasteryLevelSchema,
  QuizQuestionSchema,
  QuizScoreSchema,
  SourceTypeSchema,
  StudyDeckSchema,
} from "@/lib/schema";

export type SourceType = z.infer<typeof SourceTypeSchema>;
export type Difficulty = z.infer<typeof DifficultySchema>;
export type MasteryLevel = z.infer<typeof MasteryLevelSchema>;
export type GenerateRequest = z.infer<typeof GenerateRequestSchema>;
export type Flashcard = z.infer<typeof FlashcardSchema>;
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;
export type GeneratedDeckPayload = z.infer<typeof GeneratedDeckPayloadSchema>;
export type QuizScore = z.infer<typeof QuizScoreSchema>;
export type StudyDeck = z.infer<typeof StudyDeckSchema>;
