import { createContext, useContext, useState, type ReactNode } from "react";
import { type SessionData, defaultSessionData, type Manifestation } from "@shared/schema";

type SessionMode = "create" | "practice" | "review";

interface SessionContextType {
  sessionData: SessionData;
  updateSession: (updates: Partial<SessionData>) => void;
  resetSession: () => void;
  loadFromManifestation: (manifestation: Manifestation) => void;
  currentStep: number;
  setCurrentStep: (step: number) => void;
  isInSession: boolean;
  sessionMode: SessionMode;
  startSession: () => void;
  startReviewSession: (snapshot: SessionData) => void;
  endSession: () => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [sessionData, setSessionData] = useState<SessionData>(defaultSessionData);
  const [currentStep, setCurrentStep] = useState(0);
  const [isInSession, setIsInSession] = useState(false);
  const [sessionMode, setSessionMode] = useState<SessionMode>("create");

  const updateSession = (updates: Partial<SessionData>) => {
    setSessionData((prev) => ({ ...prev, ...updates }));
  };

  const resetSession = () => {
    setSessionData(defaultSessionData);
    setCurrentStep(0);
    setSessionMode("create");
  };

  const loadFromManifestation = (manifestation: Manifestation) => {
    setSessionData({
      ...defaultSessionData,
      manifestationId: manifestation.id,
      title: manifestation.title,
      category: manifestation.category as SessionData["category"],
      needWant: manifestation.needWant as "need" | "want",
      timeHorizon: manifestation.timeHorizon as SessionData["timeHorizon"],
      sceneText: manifestation.sceneText || "",
      feelingTags: (manifestation.feelingTags || []) as SessionData["feelingTags"],
      feelingNote: manifestation.feelingNote || "",
      anchorPhrase: manifestation.anchorPhrase || "I am now this.",
    });
  };

  const startSession = () => {
    setSessionMode(sessionData.manifestationId ? "practice" : "create");
    setIsInSession(true);
    setCurrentStep(1);
  };

  const startReviewSession = (snapshot: SessionData) => {
    setSessionData({
      ...defaultSessionData,
      ...snapshot,
      manifestationId: undefined,
      manifestationStatement: snapshot.manifestationStatement || "",
    });
    setSessionMode("review");
    setIsInSession(true);
    setCurrentStep(1);
  };

  const endSession = () => {
    setIsInSession(false);
    setCurrentStep(0);
    setSessionMode("create");
    resetSession();
  };

  return (
    <SessionContext.Provider
      value={{
        sessionData,
        updateSession,
        resetSession,
        loadFromManifestation,
        currentStep,
        setCurrentStep,
        isInSession,
        sessionMode,
        startSession,
        startReviewSession,
        endSession,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return context;
}
