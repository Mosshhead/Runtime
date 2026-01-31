import { pgTable, text, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const papers = pgTable("papers", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  originalContent: text("original_content").notNull(),
  summary: text("summary").notNull(),
  keywords: text("keywords").array().notNull(),
  methods: text("methods").array().notNull(),
  conclusions: text("conclusions").array().notNull(),
  // Storing graph data as JSONB. 
  // Expected structure: { nodes: [{id, label, type}], edges: [{id, source, target}] }
  graphData: jsonb("graph_data").notNull(), 
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPaperSchema = createInsertSchema(papers).omit({ 
  id: true, 
  createdAt: true 
});

export type Paper = typeof papers.$inferSelect;
export type InsertPaper = z.infer<typeof insertPaperSchema>;

// Request type for analysis
export const analyzePaperSchema = z.object({
  text: z.string().min(10, "Text must be at least 10 characters long"),
  title: z.string().optional(),
});

export type AnalyzePaperRequest = z.infer<typeof analyzePaperSchema>;
