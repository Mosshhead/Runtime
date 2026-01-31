import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";
import { insertPaperSchema } from "@shared/schema";

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post(api.papers.analyze.path, async (req, res) => {
    try {
      const { text, title } = api.papers.analyze.input.parse(req.body);

      // Call OpenAI to analyze the text
      const response = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [
          {
            role: "system",
            content: `You are an expert research assistant. Analyze the following academic text and extract key insights.
            Return a JSON object with the following structure:
            {
              "title": "Title of the paper (if not provided, infer it)",
              "summary": "A concise summary of the paper (approx 100-150 words)",
              "keywords": ["keyword1", "keyword2", ...],
              "methods": ["method1", "method2", ...],
              "conclusions": ["conclusion1", "conclusion2", ...],
              "graphData": {
                "nodes": [{"id": "1", "label": "Main Topic", "type": "input"}, {"id": "2", "label": "Subtopic"}],
                "edges": [{"id": "e1-2", "source": "1", "target": "2"}]
              }
            }
            Ensure the graphData creates a meaningful knowledge graph of concepts found in the paper.
            `
          },
          {
            role: "user",
            content: text
          }
        ],
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      
      const paperData = insertPaperSchema.parse({
        title: title || result.title || "Untitled Paper",
        originalContent: text,
        summary: result.summary,
        keywords: result.keywords,
        methods: result.methods,
        conclusions: result.conclusions,
        graphData: result.graphData
      });

      const paper = await storage.createPaper(paperData);
      res.json(paper);
    } catch (err) {
      console.error("Analysis error:", err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Failed to analyze paper" });
    }
  });

  app.get(api.papers.list.path, async (req, res) => {
    const papers = await storage.getPapers();
    res.json(papers);
  });

  app.get(api.papers.get.path, async (req, res) => {
    const paper = await storage.getPaper(Number(req.params.id));
    if (!paper) {
      return res.status(404).json({ message: 'Paper not found' });
    }
    res.json(paper);
  });

  app.delete(api.papers.delete.path, async (req, res) => {
    await storage.deletePaper(Number(req.params.id));
    res.status(204).send();
  });

  return httpServer;
}
