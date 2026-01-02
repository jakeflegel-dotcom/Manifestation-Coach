import { createContext, useContext, useState, type ReactNode } from "react";
import { type SessionData, defaultSessionData, type Manifestation } from "@shared/schema";

interface SessionContextType {
  sessionData: SessionData;
  updateSession: (updates: Partial<SessionData>) => void;
  resetSession: () => void;
  loadFromManifestation: (manifestation: Manifestation) => void;
  loadFromSnapshot: (snapshot: SessionData) => void;
  currentStep: number;
  setCurrentStep: (step: number) => void;
  isInSession: boolean;
  startSession: () => void;
  endSession: () => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [sessionData, setSessionData] = useState<SessionData>(defaultSessionData);
  const [currentStep, setCurrentStep] = useState(0);
  const [isInSession, setIsInSession] = useState(false);

  const updateSession = (updates: Partial<SessionData>) => {
    setSessionData((prev) => ({ ...prev, ...updates }));
  };

  const resetSession = () => {
    setSessionData(defaultSessionData);
    setCurrentStep(0);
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

  const loadFromSnapshot = (snapshot: SessionData) => {
    setSessionData({
      ...defaultSessionData,
      ...snapshot,
      manifestationId: undefined,
    });
  };

  const startSession = () => {
    setIsInSession(true);
    setCurrentStep(1);
  };

  const endSession = () => {
    setIsInSession(false);
    setCurrentStep(0);
    resetSession();
  };

  return (
    <SessionContext.Provider
      value={{
        sessionData,
        updateSession,
        resetSession,
        loadFromManifestation,
        loadFromSnapshot,
        currentStep,
        setCurrentStep,
        isInSession,
        startSession,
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
