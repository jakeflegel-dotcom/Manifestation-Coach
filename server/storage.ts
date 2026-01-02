// Using PostgreSQL database integration
import {
  manifestations,
  sessionLogs,
  settings,
  type Manifestation,
  type InsertManifestation,
  type SessionLog,
  type InsertSessionLog,
  type Settings,
  type InsertSettings,
  type StreakData,
  type AnalyticsData,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, gte } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  getManifestations(): Promise<Manifestation[]>;
  getManifestation(id: string): Promise<Manifestation | undefined>;
  createManifestation(data: InsertManifestation): Promise<Manifestation>;
  updateManifestation(id: string, data: Partial<InsertManifestation>): Promise<Manifestation | undefined>;
  deleteManifestation(id: string): Promise<boolean>;
  incrementManifestationPractice(id: string): Promise<Manifestation | undefined>;

  getSessionLogs(manifestationId?: string): Promise<SessionLog[]>;
  getSessionHistory(limit?: number): Promise<SessionLog[]>;
  createSessionLog(data: InsertSessionLog): Promise<SessionLog>;

  getSettings(): Promise<Settings>;
  updateSettings(data: Partial<InsertSettings>): Promise<Settings>;

  getStreak(): Promise<StreakData>;
  getAnalytics(): Promise<AnalyticsData>;

  seedData(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getManifestations(): Promise<Manifestation[]> {
    return db.select().from(manifestations).orderBy(desc(manifestations.createdAt));
  }

  async getManifestation(id: string): Promise<Manifestation | undefined> {
    const [manifestation] = await db.select().from(manifestations).where(eq(manifestations.id, id));
    return manifestation || undefined;
  }

  async createManifestation(data: InsertManifestation): Promise<Manifestation> {
    const id = randomUUID();
    const [manifestation] = await db
      .insert(manifestations)
      .values({ ...data, id })
      .returning();
    return manifestation;
  }

  async updateManifestation(
    id: string,
    data: Partial<InsertManifestation>
  ): Promise<Manifestation | undefined> {
    const [updated] = await db
      .update(manifestations)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(manifestations.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteManifestation(id: string): Promise<boolean> {
    const existing = await this.getManifestation(id);
    if (!existing) return false;
    await db.delete(manifestations).where(eq(manifestations.id, id));
    return true;
  }

  async incrementManifestationPractice(id: string): Promise<Manifestation | undefined> {
    const existing = await this.getManifestation(id);
    if (!existing) return undefined;
    const [updated] = await db
      .update(manifestations)
      .set({
        practiceCount: (existing.practiceCount || 0) + 1,
        lastPracticedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(manifestations.id, id))
      .returning();
    return updated || undefined;
  }

  async getSessionLogs(manifestationId?: string): Promise<SessionLog[]> {
    if (manifestationId) {
      return db
        .select()
        .from(sessionLogs)
        .where(eq(sessionLogs.manifestationId, manifestationId))
        .orderBy(desc(sessionLogs.dateTime));
    }
    return db.select().from(sessionLogs).orderBy(desc(sessionLogs.dateTime));
  }

  async createSessionLog(data: InsertSessionLog): Promise<SessionLog> {
    const id = randomUUID();
    const [sessionLog] = await db
      .insert(sessionLogs)
      .values({ ...data, id })
      .returning();
    return sessionLog;
  }

  async getSessionHistory(limit: number = 10): Promise<SessionLog[]> {
    return db
      .select()
      .from(sessionLogs)
      .orderBy(desc(sessionLogs.dateTime))
      .limit(limit);
  }

  async getSettings(): Promise<Settings> {
    const [existingSettings] = await db.select().from(settings);
    if (existingSettings) {
      return existingSettings;
    }
    const [newSettings] = await db
      .insert(settings)
      .values({
        id: "default",
        voiceEnabled: true,
        defaultTimerDuration: 120,
        defaultRepeatCount: 5,
        defaultAnchorPhrase: "I am now this.",
        mode: "Morning",
      })
      .returning();
    return newSettings;
  }

  async updateSettings(data: Partial<InsertSettings>): Promise<Settings> {
    const current = await this.getSettings();
    const [updated] = await db
      .update(settings)
      .set(data)
      .where(eq(settings.id, current.id))
      .returning();
    return updated;
  }

  async getStreak(): Promise<StreakData> {
    const logs = await this.getSessionLogs();
    if (logs.length === 0) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        totalSessions: 0,
        lastSessionDate: null,
      };
    }

    const sessionDates = new Set(
      logs.map((l) => new Date(l.dateTime!).toDateString())
    );
    const sortedDates = Array.from(sessionDates)
      .map((d) => new Date(d))
      .sort((a, b) => b.getTime() - a.getTime());

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

    for (let i = 0; i < sortedDates.length; i++) {
      const date = new Date(sortedDates[i]);
      date.setHours(0, 0, 0, 0);

      if (i === 0) {
        if (date.getTime() === today.getTime() || date.getTime() === yesterday.getTime()) {
          currentStreak = 1;
          tempStreak = 1;
        }
      } else {
        const prevDate = new Date(sortedDates[i - 1]);
        prevDate.setHours(0, 0, 0, 0);
        const diff = (prevDate.getTime() - date.getTime()) / (24 * 60 * 60 * 1000);

        if (diff === 1) {
          tempStreak++;
          if (currentStreak > 0) {
            currentStreak = tempStreak;
          }
        } else {
          longestStreak = Math.max(longestStreak, tempStreak);
          tempStreak = 1;
          if (currentStreak > 0) {
            currentStreak = 0;
          }
        }
      }
    }

    longestStreak = Math.max(longestStreak, tempStreak, currentStreak);

    return {
      currentStreak,
      longestStreak,
      totalSessions: logs.length,
      lastSessionDate: sortedDates[0]?.toISOString() || null,
    };
  }

  async getAnalytics(): Promise<AnalyticsData> {
    const logs = await this.getSessionLogs();
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

    const thisMonthLogs = logs.filter(
      (l) => new Date(l.dateTime!) >= startOfMonth
    );

    const practicedDays = new Set(
      thisMonthLogs.map((l) => new Date(l.dateTime!).getDate())
    );

    const monthlyPractice = Array.from({ length: daysInMonth }, (_, i) => ({
      day: i + 1,
      practiced: practicedDays.has(i + 1),
    }));

    const emotionFrequency: Record<string, number> = {};
    const categoryFocus: Record<string, number> = {};
    
    for (const log of logs) {
      if (log.emotionsUsed) {
        for (const emotion of log.emotionsUsed) {
          emotionFrequency[emotion] = (emotionFrequency[emotion] || 0) + 1;
        }
      }
      if (log.manifestationCategory) {
        categoryFocus[log.manifestationCategory] = (categoryFocus[log.manifestationCategory] || 0) + 1;
      }
    }

    const confidenceScores = logs
      .map((l) => l.confidenceScore)
      .filter((s): s is number => s !== null && s !== undefined);
    const averageConfidence =
      confidenceScores.length > 0
        ? confidenceScores.reduce((a, b) => a + b, 0) / confidenceScores.length
        : 0;

    const tendencies: { label: string; description: string }[] = [];
    
    const sortedEmotions = Object.entries(emotionFrequency)
      .sort(([, a], [, b]) => b - a);
    
    const stressRelated = ["Anxiety", "Stress", "Worry", "Fear", "Overwhelm", "Tension"];
    const peacefulEmotions = ["Peace", "Calm", "Serenity", "Relaxation", "Contentment"];
    const abundanceEmotions = ["Gratitude", "Abundance", "Joy", "Freedom", "Confidence"];
    
    let stressCount = 0;
    let peaceCount = 0;
    let abundanceCount = 0;
    
    for (const [emotion, count] of Object.entries(emotionFrequency)) {
      if (stressRelated.some(s => emotion.toLowerCase().includes(s.toLowerCase()))) {
        stressCount += count;
      }
      if (peacefulEmotions.some(p => emotion.toLowerCase().includes(p.toLowerCase()))) {
        peaceCount += count;
      }
      if (abundanceEmotions.some(a => emotion.toLowerCase().includes(a.toLowerCase()))) {
        abundanceCount += count;
      }
    }
    
    const totalEmotionInstances = Object.values(emotionFrequency).reduce((a, b) => a + b, 0);
    
    if (totalEmotionInstances > 0) {
      if (stressCount > totalEmotionInstances * 0.2) {
        tendencies.push({
          label: "Processing Stress",
          description: "You're actively working through stress-related emotions. Keep practicing to find more calm."
        });
      }
      if (peaceCount > totalEmotionInstances * 0.3) {
        tendencies.push({
          label: "Cultivating Peace",
          description: "You frequently connect with peaceful, calm states. This is a powerful foundation."
        });
      }
      if (abundanceCount > totalEmotionInstances * 0.3) {
        tendencies.push({
          label: "Abundance Mindset",
          description: "You often tap into feelings of gratitude and abundance. This attracts more of the same."
        });
      }
    }
    
    const topCategory = Object.entries(categoryFocus).sort(([, a], [, b]) => b - a)[0];
    if (topCategory && logs.length >= 3) {
      tendencies.push({
        label: `Focused on ${topCategory[0]}`,
        description: `Your primary area of focus has been ${topCategory[0].toLowerCase()} with ${topCategory[1]} sessions.`
      });
    }

    return {
      daysThisMonth: practicedDays.size,
      averageConfidence,
      totalSessions: logs.length,
      emotionFrequency,
      monthlyPractice,
      categoryFocus,
      tendencies,
    };
  }

  async seedData(): Promise<void> {
    const existing = await this.getManifestations();
    if (existing.length > 0) return;

    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);

    const m1Id = randomUUID();
    const m2Id = randomUUID();
    const m3Id = randomUUID();

    await db.insert(manifestations).values([
      {
        id: m1Id,
        title: "Financial Abundance",
        category: "Money/Income",
        needWant: "want",
        timeHorizon: "Months",
        sceneText: "I am looking at my bank account and feeling deep gratitude for the abundance that flows to me effortlessly. Money comes to me from expected and unexpected sources.",
        feelingTags: ["Gratitude", "Freedom", "Abundance"],
        feelingNote: "I feel completely at ease about money, knowing I always have more than enough.",
        anchorPhrase: "I am financially free.",
        status: "Active",
        createdAt: twoDaysAgo,
        updatedAt: twoDaysAgo,
      },
      {
        id: m2Id,
        title: "Perfect Health",
        category: "Health",
        needWant: "want",
        timeHorizon: "Soon",
        sceneText: "I wake up every morning feeling energized and vibrant. My body is strong, healthy, and full of vitality.",
        feelingTags: ["Joy", "Confidence", "Peace"],
        feelingNote: "I trust my body's wisdom and its ability to heal and thrive.",
        anchorPhrase: "I am healthy and whole.",
        status: "Active",
        createdAt: yesterday,
        updatedAt: yesterday,
      },
      {
        id: m3Id,
        title: "Dream Career Opportunity",
        category: "Career",
        needWant: "want",
        timeHorizon: "Weeks",
        sceneText: "I just received the job offer for my dream position. The work is fulfilling, the team is amazing, and the compensation exceeds my expectations.",
        feelingTags: ["Excitement", "Pride", "Confidence"],
        feelingNote: "I am worthy of success and recognition in my career.",
        anchorPhrase: "I attract the perfect opportunities.",
        status: "Active",
        createdAt: now,
        updatedAt: now,
      },
    ]);

    await db.insert(sessionLogs).values([
      {
        id: randomUUID(),
        manifestationId: m1Id,
        dateTime: twoDaysAgo,
        durationSeconds: 120,
        confidenceScore: 8,
        bodyCuesNote: "Felt warmth in chest, deep relaxation",
        emotionsUsed: ["Gratitude", "Freedom", "Abundance"],
      },
      {
        id: randomUUID(),
        manifestationId: m2Id,
        dateTime: yesterday,
        durationSeconds: 120,
        confidenceScore: 7,
        bodyCuesNote: "Tingling sensation, sense of lightness",
        emotionsUsed: ["Joy", "Confidence", "Peace"],
      },
    ]);
  }
}

export const storage = new DatabaseStorage();
