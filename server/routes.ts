import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";
import { insertPaperSchema } from "@shared/schema";
import multer from "multer";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");
import mammoth from "mammoth";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 } // 20MB limit
});

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

async function extractTextFromFile(file: Express.Multer.File): Promise<string> {
  const mimeType = file.mimetype;
  
  if (mimeType === "application/pdf") {
    const data = await pdfParse(file.buffer);
    return data.text;
  } else if (
    mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    mimeType === "application/msword"
  ) {
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    return result.value;
  } else if (mimeType === "text/plain") {
    return file.buffer.toString("utf-8");
  }
  
  throw new Error("Unsupported file type. Please upload PDF, Word (.docx), or text files.");
}

async function analyzeText(text: string, title?: string) {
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
  
  return insertPaperSchema.parse({
    title: title || result.title || "Untitled Paper",
    originalContent: text,
    summary: result.summary,
    keywords: result.keywords,
    methods: result.methods,
    conclusions: result.conclusions,
    graphData: result.graphData
  });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Analyze text directly
  app.post(api.papers.analyze.path, async (req, res) => {
    try {
      const { text, title } = api.papers.analyze.input.parse(req.body);
      const paperData = await analyzeText(text, title);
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

  // Analyze uploaded file (PDF, Word, or text)
  app.post("/api/analyze-file", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const text = await extractTextFromFile(req.file);
      
      if (text.length < 10) {
        return res.status(400).json({ message: "File contains too little text to analyze" });
      }

      const title = req.body.title || req.file.originalname.replace(/\.[^/.]+$/, "");
      const paperData = await analyzeText(text, title);
      const paper = await storage.createPaper(paperData);
      res.json(paper);
    } catch (err) {
      console.error("File analysis error:", err);
      if (err instanceof Error) {
        return res.status(400).json({ message: err.message });
      }
      res.status(500).json({ message: "Failed to analyze file" });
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
