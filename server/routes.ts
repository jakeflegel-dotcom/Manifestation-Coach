import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertManifestationSchema, insertSessionLogSchema } from "@shared/schema";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Seed demo data on startup
  await storage.seedData();

  app.get("/api/manifestations", async (req, res) => {
    try {
      const manifestations = await storage.getManifestations();
      res.json(manifestations);
    } catch (error) {
      console.error("Error fetching manifestations:", error);
      res.status(500).json({ error: "Failed to fetch manifestations" });
    }
  });

  app.get("/api/manifestations/:id", async (req, res) => {
    try {
      const manifestation = await storage.getManifestation(req.params.id);
      if (!manifestation) {
        return res.status(404).json({ error: "Manifestation not found" });
      }
      res.json(manifestation);
    } catch (error) {
      console.error("Error fetching manifestation:", error);
      res.status(500).json({ error: "Failed to fetch manifestation" });
    }
  });

  app.post("/api/manifestations", async (req, res) => {
    try {
      const parsed = insertManifestationSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }
      const manifestation = await storage.createManifestation(parsed.data);
      res.status(201).json(manifestation);
    } catch (error) {
      console.error("Error creating manifestation:", error);
      res.status(500).json({ error: "Failed to create manifestation" });
    }
  });

  app.patch("/api/manifestations/:id", async (req, res) => {
    try {
      const updated = await storage.updateManifestation(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Manifestation not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating manifestation:", error);
      res.status(500).json({ error: "Failed to update manifestation" });
    }
  });

  app.delete("/api/manifestations/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteManifestation(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Manifestation not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting manifestation:", error);
      res.status(500).json({ error: "Failed to delete manifestation" });
    }
  });

  app.post("/api/manifestations/:id/practice", async (req, res) => {
    try {
      const updated = await storage.incrementManifestationPractice(req.params.id);
      if (!updated) {
        return res.status(404).json({ error: "Manifestation not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error incrementing practice count:", error);
      res.status(500).json({ error: "Failed to update practice count" });
    }
  });

  app.get("/api/sessions", async (req, res) => {
    try {
      const manifestationId = req.query.manifestationId as string | undefined;
      const sessions = await storage.getSessionLogs(manifestationId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching sessions:", error);
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  app.get("/api/session-history", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const sessions = await storage.getSessionHistory(limit);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching session history:", error);
      res.status(500).json({ error: "Failed to fetch session history" });
    }
  });

  app.post("/api/sessions", async (req, res) => {
    try {
      const parsed = insertSessionLogSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }
      const session = await storage.createSessionLog(parsed.data);
      res.status(201).json(session);
    } catch (error) {
      console.error("Error creating session:", error);
      res.status(500).json({ error: "Failed to create session" });
    }
  });

  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getSettings();
      res.json(settings);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.patch("/api/settings", async (req, res) => {
    try {
      const settings = await storage.updateSettings(req.body);
      res.json(settings);
    } catch (error) {
      console.error("Error updating settings:", error);
      res.status(500).json({ error: "Failed to update settings" });
    }
  });

  app.get("/api/streak", async (req, res) => {
    try {
      const streak = await storage.getStreak();
      res.json(streak);
    } catch (error) {
      console.error("Error fetching streak:", error);
      res.status(500).json({ error: "Failed to fetch streak" });
    }
  });

  app.get("/api/analytics", async (req, res) => {
    try {
      const analytics = await storage.getAnalytics();
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  app.post("/api/generate-statements", async (req, res) => {
    try {
      const { intention, feelings, scene, category, needStatement } = req.body;

      if (!intention) {
        return res.status(400).json({ error: "Intention is required" });
      }

      const prompt = `You are a manifestation coach helping someone create powerful present-tense manifestation statements. Based on their inputs, generate 4 personalized manifestation statements.

USER'S INPUTS:
- Intention/Goal: "${intention}"
${category ? `- Life Area: ${category}` : ""}
${feelings && feelings.length > 0 ? `- Desired Feelings: ${feelings.join(", ")}` : ""}
${scene ? `- Visualization Scene: "${scene}"` : ""}
${needStatement ? `- Why This Matters: "${needStatement}"` : ""}

REQUIREMENTS:
1. Each statement must be in PRESENT TENSE as if it's already true
2. Start with "I am", "I have", "I experience", or similar present-tense constructions
3. Incorporate the user's specific words and feelings naturally
4. Make each statement emotionally resonant and personal
5. Keep each statement under 25 words
6. Make each statement unique in structure and emphasis

Return ONLY a JSON object with this exact format:
{
  "statements": [
    "First manifestation statement here.",
    "Second manifestation statement here.",
    "Third manifestation statement here.",
    "Fourth manifestation statement here."
  ],
  "interpretation": "A brief 1-2 sentence summary of what the user is manifesting and the core feeling they seek."
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        max_tokens: 500,
        temperature: 0.8,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error("No response from AI");
      }

      const parsed = JSON.parse(content);
      res.json(parsed);
    } catch (error) {
      console.error("Error generating statements:", error);
      res.status(500).json({ 
        error: "Failed to generate statements",
        fallback: true,
        statements: [
          `I am grateful that ${req.body.intention || "my desire"} is now my reality.`,
          `I experience ${req.body.intention || "my desire"} and feel deeply fulfilled.`,
          `${req.body.intention || "My desire"} is manifesting in my life right now.`,
          `I am living the truth of ${req.body.intention || "my desire"} every day.`,
        ],
        interpretation: "Your manifestation is taking form."
      });
    }
  });

  return httpServer;
}
