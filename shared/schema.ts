import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const meetings = pgTable("meetings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  duration: integer("duration").notNull(), // in seconds
  participantCount: integer("participant_count").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
  audioFilePath: text("audio_file_path").notNull(),
  transcription: text("transcription"),
  summary: jsonb("summary"), // JSON object containing summary data
  actionItems: jsonb("action_items"), // Array of action items
  keyPoints: jsonb("key_points"), // Array of key discussion points
  decisions: jsonb("decisions"), // Array of decisions made
  insights: jsonb("insights"), // Analysis insights
  isProcessed: boolean("is_processed").default(false).notNull(),
  processingStatus: text("processing_status").default("pending").notNull(), // pending, transcribing, analyzing, completed, failed
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertMeetingSchema = createInsertSchema(meetings).omit({
  id: true,
  uploadedAt: true,
  isProcessed: true,
  processingStatus: true,
});

export const updateMeetingSchema = createInsertSchema(meetings).partial();

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Meeting = typeof meetings.$inferSelect;
export type InsertMeeting = z.infer<typeof insertMeetingSchema>;
export type UpdateMeeting = z.infer<typeof updateMeetingSchema>;

// Frontend types for structured data
export interface MeetingSummary {
  executiveSummary: string;
  keyPoints: Array<{
    id: string;
    text: string;
    category: 'primary' | 'secondary' | 'accent';
  }>;
  decisions: Array<{
    id: string;
    text: string;
  }>;
  sentimentScore: number;
  sentimentAnalysis: string;
  topics: Array<{
    name: string;
    color: string;
  }>;
  speakingTime: Array<{
    name: string;
    initials: string;
    percentage: number;
    color: string;
  }>;
  effectiveness: {
    agendaAdherence: number;
    decisionMaking: number;
    participation: number;
  };
}

export interface ActionItem {
  id: string;
  title: string;
  description: string;
  assignee: string;
  assigneeInitials: string;
  team: string;
  priority: 'High Priority' | 'Medium Priority' | 'Low Priority';
  dueDate: string;
  isCompleted: boolean;
}

export interface TranscriptSegment {
  id: string;
  speaker: {
    name: string;
    initials: string;
    color: string;
  };
  timestamp: string;
  text: string;
}
