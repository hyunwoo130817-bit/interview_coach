import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const sessionQuestionsTable = pgTable("session_questions", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull(),
  bankQuestionId: integer("bank_question_id"),
  text: text("text").notNull(),
  category: text("category").notNull(),
  difficulty: text("difficulty").notNull().default("medium"),
  orderIndex: integer("order_index").notNull(),
  isPersonalized: boolean("is_personalized").notNull().default(false),
  followupText: text("followup_text"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSessionQuestionSchema = createInsertSchema(sessionQuestionsTable).omit({ id: true, createdAt: true });
export type InsertSessionQuestion = z.infer<typeof insertSessionQuestionSchema>;
export type SessionQuestion = typeof sessionQuestionsTable.$inferSelect;
