import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTheme } from "@/lib/theme";
import { type SessionLog, type StreakData, type SessionData, type Manifestation } from "@shared/schema";
import { Flame, Sparkles, Moon, Sun, Play, BookMarked, Zap, Target, TrendingUp, ArrowRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface HomeProps {
  onStartSession: () => void;
  onRepeatSession: (sessionData: SessionData) => void;
}

const inspiringQuotes = [
  "What you think, you become.",
  "Your thoughts shape your reality.",
  "Feel it real, and it is.",
  "The universe responds to certainty.",
  "You are the creator of your experience.",
];

export default function Home({ onStartSession, onRepeatSession }: HomeProps) {
  const { mode, setMode, theme, toggleTheme } = useTheme();

  const { data: streak, isLoading: streakLoading } = useQuery<StreakData>({
    queryKey: ["/api/streak"],
  });

  const { data: manifestations, isLoading: libraryLoading } = useQuery<Manifestation[]>({
    queryKey: ["/api/manifestations"],
  });

  const { data: sessionHistory, isLoading: historyLoading } = useQuery<SessionLog[]>({
    queryKey: ["/api/session-history"],
  });

  const handlePracticeManifestation = (manifestation: Manifestation) => {
    if (manifestation.sessionSnapshot) {
      try {
        const snapshot = JSON.parse(manifestation.sessionSnapshot) as SessionData;
        snapshot.manifestationId = manifestation.id;
        onRepeatSession(snapshot);
      } catch {
        onStartSession();
      }
    } else {
      onStartSession();
    }
  };

  const savedManifestations = manifestations?.filter(m => m.sessionSnapshot) || [];
  const todayQuote = inspiringQuotes[new Date().getDate() % inspiringQuotes.length];

  return (
    <div className="min-h-screen pb-8 bg-background">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg px-4 py-3 border-b border-border/50">
        <div className="max-w-md mx-auto flex items-center justify-between gap-2">
          <h1 className="text-xl font-semibold">Manifestation Coach</h1>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMode(mode === "Morning" ? "Bedtime" : "Morning")}
              data-testid="button-toggle-mode"
            >
              {mode === "Bedtime" ? (
                <Moon className="w-5 h-5" />
              ) : (
                <Sun className="w-5 h-5" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              data-testid="button-toggle-theme"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="px-4 py-6">
        <div className="max-w-md mx-auto space-y-6">
          <div className={`relative overflow-hidden rounded-3xl ${
            mode === "Bedtime" 
              ? "bg-gradient-to-br from-slate-800 to-slate-900" 
              : "bg-gradient-to-br from-primary to-primary/80"
          }`}>
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-4 right-4 w-32 h-32 rounded-full bg-white/20 blur-2xl" />
              <div className="absolute bottom-4 left-4 w-24 h-24 rounded-full bg-white/10 blur-xl" />
            </div>
            
            <div className="relative p-6 text-white">
              <div className="flex items-center gap-2 mb-4">
                {mode === "Bedtime" ? (
                  <Moon className="w-5 h-5 opacity-80" />
                ) : (
                  <Sparkles className="w-5 h-5 opacity-80" />
                )}
                <span className="text-sm opacity-80 uppercase tracking-wide font-medium">
                  {mode === "Bedtime" ? "Evening Practice" : "Daily Practice"}
                </span>
              </div>

              <p className="font-serif text-xl italic leading-relaxed mb-6 opacity-95" data-testid="text-quote">
                "{todayQuote}"
              </p>

              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <div className="flex items-baseline gap-2">
                    <Flame className="w-6 h-6 text-amber-300" />
                    {streakLoading ? (
                      <Skeleton className="h-12 w-16 bg-white/20" />
                    ) : (
                      <span className="text-5xl font-bold" data-testid="text-streak">
                        {streak?.currentStreak || 0}
                      </span>
                    )}
                  </div>
                  <p className="text-sm opacity-80 mt-1">Day Streak</p>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-2xl font-bold" data-testid="text-total-sessions">
                      {streak?.totalSessions || 0}
                    </p>
                    <p className="text-xs opacity-70">Sessions</p>
                  </div>
                  <div className="w-px h-10 bg-white/20" />
                  <div className="text-right">
                    <p className="text-2xl font-bold" data-testid="text-longest-streak">
                      {streak?.longestStreak || 0}
                    </p>
                    <p className="text-xs opacity-70">Best</p>
                  </div>
                </div>
              </div>

              <Button
                className="w-full h-14 text-base font-semibold rounded-2xl bg-white text-primary hover:bg-white/90"
                onClick={() => onStartSession()}
                data-testid="button-start-session"
              >
                {mode === "Bedtime" ? (
                  <>
                    <Moon className="w-5 h-5 mr-2" />
                    Begin Evening Practice
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Start New Session
                  </>
                )}
              </Button>
            </div>
          </div>

          {savedManifestations.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookMarked className="w-5 h-5 text-primary" />
                  <h2 className="text-lg font-semibold">My Library</h2>
                </div>
                <span className="text-sm text-muted-foreground">
                  {savedManifestations.length} saved
                </span>
              </div>

              <div className="space-y-3">
                {savedManifestations.slice(0, 4).map((manifestation, index) => (
                  <Card 
                    key={manifestation.id} 
                    className={`hover-elevate cursor-pointer overflow-visible transition-all ${
                      index === 0 ? "border-primary/30 bg-primary/5" : ""
                    }`}
                    onClick={() => handlePracticeManifestation(manifestation)}
                    data-testid={`card-manifestation-${manifestation.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          index === 0 
                            ? "bg-primary text-primary-foreground" 
                            : "bg-muted text-muted-foreground"
                        }`}>
                          {index === 0 ? (
                            <Target className="w-5 h-5" />
                          ) : (
                            <Zap className="w-5 h-5" />
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate" data-testid={`text-manifestation-title-${manifestation.id}`}>
                            {manifestation.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-muted-foreground">
                              {manifestation.category}
                            </span>
                            {(manifestation.practiceCount ?? 0) > 0 && (
                              <>
                                <span className="text-muted-foreground">·</span>
                                <span className="text-xs text-primary font-medium flex items-center gap-1">
                                  <TrendingUp className="w-3 h-3" />
                                  {manifestation.practiceCount}x
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        
                        <Button 
                          size="icon" 
                          variant="ghost"
                          className="flex-shrink-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePracticeManifestation(manifestation);
                          }}
                          data-testid={`button-practice-${manifestation.id}`}
                        >
                          <Play className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {savedManifestations.length > 4 && (
                <Button variant="ghost" className="w-full text-muted-foreground">
                  View all {savedManifestations.length} manifestations
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          )}

          {savedManifestations.length === 0 && !libraryLoading && (
            <Card className="border-dashed border-2">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
                  <BookMarked className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Build Your Library</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Complete your first session and save it for repeated practice.
                </p>
                <Button onClick={() => onStartSession()} data-testid="button-create-first">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Start First Session
                </Button>
              </CardContent>
            </Card>
          )}

          {sessionHistory && sessionHistory.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Recent Activity
              </h3>
              <div className="space-y-2">
                {sessionHistory.slice(0, 3).map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-muted/50"
                    data-testid={`item-session-${session.id}`}
                  >
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {session.manifestationTitle || "Practice Session"}
                      </p>
                    </div>
                    {session.dateTime && (
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(session.dateTime), { addSuffix: true })}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {mode === "Bedtime" && (
            <div className="p-4 bg-slate-500/10 dark:bg-slate-800/30 rounded-xl border border-slate-500/20">
              <div className="flex items-center gap-2 mb-1">
                <Moon className="w-4 h-4 text-slate-400" />
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Bedtime Mode</p>
              </div>
              <p className="text-xs text-muted-foreground">
                Slower transitions and a gentler experience for evening practice.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
