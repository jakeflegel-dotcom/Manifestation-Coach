import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/lib/theme";
import { SessionProvider, useSession } from "@/lib/session-context";
import { BottomNav } from "@/components/bottom-nav";
import Home from "@/pages/home";
import Library from "@/pages/library";
import Analytics from "@/pages/analytics";
import Settings from "@/pages/settings";
import Session from "@/pages/session";
import NotFound from "@/pages/not-found";
import { type Manifestation, type SessionData } from "@shared/schema";

function AppContent() {
  const [location, setLocation] = useLocation();
  const { startSession, loadFromManifestation, startReviewSession, isInSession } = useSession();

  const handleStartSession = (manifestation?: Manifestation) => {
    if (manifestation) {
      loadFromManifestation(manifestation);
    }
    startSession();
    setLocation("/session");
  };

  const handleRepeatSession = (sessionData: SessionData) => {
    startReviewSession(sessionData);
    setLocation("/session");
  };

  const handlePracticeFromLibrary = (manifestation: Manifestation) => {
    if (manifestation.sessionSnapshot) {
      try {
        const snapshot = typeof manifestation.sessionSnapshot === 'string' 
          ? JSON.parse(manifestation.sessionSnapshot) 
          : manifestation.sessionSnapshot;
        startReviewSession(snapshot as SessionData);
        setLocation("/session");
        return;
      } catch (error) {
        console.error("Failed to parse sessionSnapshot:", error);
      }
    }
    
    const basicSessionData = {
      title: manifestation.title,
      category: manifestation.category,
      needWant: manifestation.needWant,
      timeHorizon: manifestation.timeHorizon,
      sceneText: manifestation.sceneText || "",
      avoidHow: true,
      feelingTags: manifestation.feelingTags || [],
      feelingNote: manifestation.feelingNote || "",
      anchorPhrase: manifestation.anchorPhrase || "",
      repeatCount: 3,
      timerDuration: 30,
      bodyCuesNote: "",
      confidenceScore: 7,
      problemDisappears: [] as string[],
      problemDisappearsCustom: "",
      consequenceIfNot: [] as string[],
      consequenceIfNotCustom: "",
      bodySensations: [] as string[],
      bodySensationsCustom: "",
      bodyReleases: [] as string[],
      bodyReleasesCustom: "",
      identityShifts: [] as string[],
      identityShiftsCustom: "",
      needStatement: manifestation.anchorPhrase || manifestation.title,
      manifestationStatement: manifestation.anchorPhrase || "",
    } as SessionData;
    startReviewSession(basicSessionData);
    setLocation("/session");
  };

  const showNav = !isInSession && location !== "/session";

  return (
    <div className="min-h-screen bg-background">
      <Switch>
        <Route path="/">
          <Home onStartSession={() => handleStartSession()} onRepeatSession={handleRepeatSession} />
        </Route>
        <Route path="/library">
          <Library onPractice={handlePracticeFromLibrary} />
        </Route>
        <Route path="/analytics">
          <Analytics />
        </Route>
        <Route path="/settings">
          <Settings />
        </Route>
        <Route path="/session">
          <Session />
        </Route>
        <Route component={NotFound} />
      </Switch>
      {showNav && <BottomNav />}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <SessionProvider>
          <TooltipProvider>
            <AppContent />
            <Toaster />
          </TooltipProvider>
        </SessionProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
