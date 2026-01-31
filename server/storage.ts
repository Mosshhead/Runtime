import { db } from "./db";
import { papers, type InsertPaper, type Paper } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getPapers(): Promise<Paper[]>;
  getPaper(id: number): Promise<Paper | undefined>;
  createPaper(paper: InsertPaper): Promise<Paper>;
  deletePaper(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getPapers(): Promise<Paper[]> {
    return await db.select().from(papers).orderBy(desc(papers.createdAt));
  }

  async getPaper(id: number): Promise<Paper | undefined> {
    const [paper] = await db.select().from(papers).where(eq(papers.id, id));
    return paper;
  }

  async createPaper(insertPaper: InsertPaper): Promise<Paper> {
    const [paper] = await db.insert(papers).values(insertPaper).returning();
    return paper;
  }

  async deletePaper(id: number): Promise<void> {
    await db.delete(papers).where(eq(papers.id, id));
  }
}

export const storage = new DatabaseStorage();
