import { z } from "zod";

export const SourceTypeSchema = z.enum(["youtube", "article", "text"]);

export const DifficultySchema = z.enum(["beginner", "intermediate", "advanced"]);

export const MasteryLevelSchema = z.enum(["new", "learning", "mastered"]);

export const GenerateRequestSchema = z.object({
  sourceType: SourceTypeSchema,
  content: z.string().trim().min(1, "Please provide source content or a URL."),
  cardCount: z.coerce.number().int().min(4).max(24).default(10),
  difficulty: DifficultySchema.default("intermediate"),
});

export const FlashcardSchema = z.object({
  id: z.string().min(1),
  front: z.string().min(1),
  back: z.string().min(1),
  example: z.string().min(1),
  tag: z.string().min(1),
  masteryLevel: MasteryLevelSchema.default("new"),
});

export const QuizQuestionSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  options: z.tuple([
    z.string().min(1),
    z.string().min(1),
    z.string().min(1),
    z.string().min(1),
  ]),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().min(1),
});

export const GeneratedDeckPayloadSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  flashcards: z.array(FlashcardSchema).min(1),
  quiz: z.array(QuizQuestionSchema).length(6),
});

export const QuizScoreSchema = z.object({
  correct: z.number().int().min(0),
  total: z.number().int().min(1),
  seconds: z.number().int().min(0),
  completedAt: z.string(),
});

export const StudyDeckSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  sourceType: SourceTypeSchema,
  sourceLabel: z.string().optional(),
  difficulty: DifficultySchema,
  createdAt: z.string(),
  updatedAt: z.string(),
  lastStudiedAt: z.string().optional(),
  flashcards: z.array(FlashcardSchema).min(1),
  quiz: z.array(QuizQuestionSchema).min(1),
  lastQuizScore: QuizScoreSchema.optional(),
});
