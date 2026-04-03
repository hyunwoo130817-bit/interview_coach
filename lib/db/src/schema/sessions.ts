import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const sessionsTable = pgTable("sessions", {
  id: serial("id").primaryKey(),
  schoolType: text("school_type").notNull(),
  interviewMode: text("interview_mode"),
  timeLimitMinutes: integer("time_limit_minutes"),
  status: text("status").notNull().default("setup"),
  totalQuestions: integer("total_questions").notNull().default(0),
  answeredCount: integer("answered_count").notNull().default(0),
  selfIntroText: text("self_intro_text"),
  overallFeedback: text("overall_feedback"),
  overallScore: integer("overall_score"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSessionSchema = createInsertSchema(sessionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type Session = typeof sessionsTable.$inferSelect;
