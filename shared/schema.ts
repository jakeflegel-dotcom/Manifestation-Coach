import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Categories for manifestations
export const categories = [
  "Money/Income",
  "Health",
  "Relationships",
  "Career",
  "Confidence",
  "Inner Peace",
  "Purpose",
  "Creativity",
  "Abundance",
  "Freedom"
] as const;

export type Category = typeof categories[number];

// Time horizons
export const timeHorizons = ["Soon", "Weeks", "Months", "Long-term"] as const;
export type TimeHorizon = typeof timeHorizons[number];

// Manifestation statuses
export const manifestationStatuses = ["Active", "Paused", "Fulfilled", "Archived"] as const;
export type ManifestationStatus = typeof manifestationStatuses[number];

// Feeling tags available - expanded for variety
export const feelingTags = [
  "Calm",
  "Relief",
  "Gratitude",
  "Joy",
  "Confidence",
  "Freedom",
  "Safety",
  "Pride",
  "Peace",
  "Excitement",
  "Love",
  "Abundance",
  "Empowered",
  "Secure",
  "Fulfilled",
  "Unstoppable",
  "Blissful",
  "Centered",
  "Worthy",
  "Content",
  "Inspired",
  "Victorious",
  "Serene",
  "Radiant"
] as const;

export type FeelingTag = typeof feelingTags[number];

// Timer durations in seconds
export const timerDurations = [30, 60, 120, 300] as const;
export type TimerDuration = typeof timerDurations[number];

// Repeat counts
export const repeatCounts = [3, 5, 10] as const;
export type RepeatCount = typeof repeatCounts[number];

// Problem disappears options for need reframe
export const problemDisappearsOptions = [
  "Relief from constant stress",
  "More freedom in my choices",
  "Safety and security",
  "Confidence in myself",
  "Trust in my path",
  "Energy and vitality",
  "Peace of mind",
  "Financial stability",
  "Emotional balance",
  "Physical comfort",
  "Mental clarity",
  "Self-worth and value"
] as const;
export type ProblemDisappearsOption = typeof problemDisappearsOptions[number];

// Consequence options for need reframe
export const consequenceOptions = [
  "More stress accumulates",
  "Less freedom to choose",
  "Opportunities keep passing",
  "Health keeps declining",
  "Relationships strain further",
  "Dreams fade away",
  "Energy depletes more",
  "Anxiety increases",
  "Self-doubt grows",
  "Motivation disappears",
  "Life feels stuck",
  "Joy becomes harder to find"
] as const;
export type ConsequenceOption = typeof consequenceOptions[number];

// Body sensations for need reframe
export const bodySensations = [
  "Chest tightness",
  "Gut heaviness", 
  "Jaw tension",
  "Shallow breathing",
  "Low energy",
  "Restlessness",
  "Shoulder tension",
  "Throat tightness",
  "Heart racing",
  "Back pain",
  "Headache or pressure",
  "Feeling disconnected"
] as const;
export type BodySensation = typeof bodySensations[number];

// Body releases for when resolved
export const bodyReleases = [
  "Breath deepens",
  "Shoulders drop",
  "Chest softens",
  "Mind quiets",
  "Jaw relaxes",
  "Energy rises",
  "Stomach settles",
  "Body stills",
  "Heart calms",
  "Muscles loosen",
  "Warmth spreads",
  "Lightness returns"
] as const;
export type BodyRelease = typeof bodyReleases[number];

// Identity shifts
export const identityShifts = [
  "Calm provider",
  "Grounded leader",
  "Healthy, capable body",
  "Confident decision-maker",
  "Stable creator",
  "Peaceful presence",
  "Secure foundation",
  "Trusted authority",
  "Abundant receiver",
  "Wise guide",
  "Resilient survivor",
  "Joyful being"
] as const;
export type IdentityShift = typeof identityShifts[number];

// Want vs Need quotes for rotation
export const wantNeedQuotes = {
  core: [
    "A want asks the universe. A need aligns the body.",
    "Wants are imagined. Needs are embodied.",
    "Manifestation responds to regulation, not desire.",
    "A need is something your nervous system agrees must exist.",
    "Wants live in thought. Needs live in the body."
  ],
  mindBody: [
    "A want is a thought. A need is a state.",
    "When the body believes something is necessary, reality follows.",
    "You don't manifest what you want—you manifest what your system requires.",
    "Needs manifest faster because they settle the system.",
    "The universe responds when the body says 'this must be so.'"
  ],
  short: [
    "Needs move reality. Wants decorate it.",
    "Desire asks. Necessity activates.",
    "If it doesn't regulate you, it won't materialize.",
    "Wants hope. Needs resolve.",
    "Needs are non-negotiable."
  ],
  identity: [
    "A want is optional. A need defines how you function.",
    "Needs arise from who you must be, not what you wish for.",
    "When a desire becomes identity-level, it becomes inevitable.",
    "Needs are about coherence, not craving.",
    "You manifest what allows you to function as yourself."
  ]
} as const;

// Modes
export const modes = ["Morning", "Bedtime"] as const;
export type Mode = typeof modes[number];

// Manifestation table - the "Library" of saved manifestation templates
export const manifestations = pgTable("manifestations", {
  id: varchar("id", { length: 36 }).primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  needWant: text("need_want").notNull().default("want"),
  timeHorizon: text("time_horizon").notNull(),
  sceneText: text("scene_text"),
  feelingTags: text("feeling_tags").array(),
  feelingNote: text("feeling_note"),
  anchorPhrase: text("anchor_phrase").default("I am now this."),
  status: text("status").notNull().default("Active"),
  sessionSnapshot: text("session_snapshot"),
  practiceCount: integer("practice_count").default(0),
  lastPracticedAt: timestamp("last_practiced_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertManifestationSchema = createInsertSchema(manifestations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertManifestation = z.infer<typeof insertManifestationSchema>;
export type Manifestation = typeof manifestations.$inferSelect;

// Session log table - tracks practice history
export const sessionLogs = pgTable("session_logs", {
  id: varchar("id", { length: 36 }).primaryKey(),
  manifestationId: varchar("manifestation_id", { length: 36 }),
  dateTime: timestamp("date_time").defaultNow(),
  durationSeconds: integer("duration_seconds").notNull(),
  confidenceScore: integer("confidence_score"),
  bodyCuesNote: text("body_cues_note"),
  emotionsUsed: text("emotions_used").array(),
  manifestationTitle: text("manifestation_title"),
  manifestationCategory: text("manifestation_category"),
  sessionSnapshot: text("session_snapshot"),
});

export const insertSessionLogSchema = createInsertSchema(sessionLogs).omit({
  id: true,
  dateTime: true,
}).extend({
  manifestationId: z.string().nullable().optional(),
});

export type InsertSessionLog = z.infer<typeof insertSessionLogSchema>;
export type SessionLog = typeof sessionLogs.$inferSelect;

// Settings (single row)
export const settings = pgTable("settings", {
  id: varchar("id", { length: 36 }).primaryKey(),
  voiceEnabled: boolean("voice_enabled").default(true),
  defaultTimerDuration: integer("default_timer_duration").default(120),
  defaultRepeatCount: integer("default_repeat_count").default(5),
  defaultAnchorPhrase: text("default_anchor_phrase").default("I am now this."),
  mode: text("mode").default("Morning"),
});

export const insertSettingsSchema = createInsertSchema(settings).omit({
  id: true,
});

export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settings.$inferSelect;

// Frontend-specific types for session flow
export interface SessionData {
  manifestationId?: string;
  title: string;
  manifestationStatement: string;
  category: Category;
  needWant: "need" | "want";
  timeHorizon: TimeHorizon;
  sceneText: string;
  avoidHow: boolean;
  feelingTags: FeelingTag[];
  feelingNote: string;
  anchorPhrase: string;
  repeatCount: RepeatCount;
  timerDuration: TimerDuration;
  bodyCuesNote: string;
  confidenceScore: number;
  // Need reframe data
  problemDisappears: string[];
  problemDisappearsCustom: string;
  consequenceIfNot: string[];
  consequenceIfNotCustom: string;
  bodySensations: string[];
  bodySensationsCustom: string;
  bodyReleases: string[];
  bodyReleasesCustom: string;
  identityShifts: string[];
  identityShiftsCustom: string;
  needStatement: string;
}

export const defaultSessionData: SessionData = {
  title: "",
  manifestationStatement: "",
  category: "Abundance",
  needWant: "want",
  timeHorizon: "Weeks",
  sceneText: "",
  avoidHow: true,
  feelingTags: [],
  feelingNote: "",
  anchorPhrase: "I am now this.",
  repeatCount: 5,
  timerDuration: 120,
  bodyCuesNote: "",
  confidenceScore: 7,
  // Need reframe defaults
  problemDisappears: [],
  problemDisappearsCustom: "",
  consequenceIfNot: [],
  consequenceIfNotCustom: "",
  bodySensations: [],
  bodySensationsCustom: "",
  bodyReleases: [],
  bodyReleasesCustom: "",
  identityShifts: [],
  identityShiftsCustom: "",
  needStatement: "",
};

// Streak data type
export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  totalSessions: number;
  lastSessionDate: string | null;
}

// Analytics data type
export interface AnalyticsData {
  daysThisMonth: number;
  averageConfidence: number;
  totalSessions: number;
  emotionFrequency: Record<string, number>;
  monthlyPractice: { day: number; practiced: boolean }[];
  categoryFocus: Record<string, number>;
  tendencies: { label: string; description: string }[];
}

// Chat tables for AI integration
import { sql } from "drizzle-orm";
import { serial } from "drizzle-orm/pg-core";

export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`).notNull(),
});

export type Conversation = typeof conversations.$inferSelect;
export type Message = typeof messages.$inferSelect;
