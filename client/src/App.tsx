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
  const { startSession, loadFromManifestation, loadFromSnapshot, isInSession } = useSession();

  const handleStartSession = (manifestation?: Manifestation) => {
    if (manifestation) {
      loadFromManifestation(manifestation);
    }
    startSession();
    setLocation("/session");
  };

  const handleRepeatSession = (sessionData: SessionData) => {
    loadFromSnapshot(sessionData);
    startSession();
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
          <Library onPractice={handleStartSession} />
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
