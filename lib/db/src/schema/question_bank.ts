import { pgTable, text, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const questionBankTable = pgTable("question_bank", {
  id: serial("id").primaryKey(),
  schoolType: text("school_type").notNull(),
  category: text("category").notNull(),
  difficulty: text("difficulty").notNull().default("medium"),
  text: text("text").notNull(),
});

export const insertQuestionBankSchema = createInsertSchema(questionBankTable).omit({ id: true });
export type InsertQuestionBank = z.infer<typeof insertQuestionBankSchema>;
export type QuestionBank = typeof questionBankTable.$inferSelect;
