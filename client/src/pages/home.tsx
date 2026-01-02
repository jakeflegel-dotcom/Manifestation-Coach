import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTheme } from "@/lib/theme";
import { type SessionLog, type StreakData, type SessionData, type Manifestation } from "@shared/schema";
import { Flame, Sparkles, Moon, Sun, Plus, BookMarked, Calendar, Play, History } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface HomeProps {
  onStartSession: () => void;
  onRepeatSession: (sessionData: SessionData) => void;
}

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

  const handleRepeat = (session: SessionLog) => {
    if (session.sessionSnapshot) {
      try {
        const snapshot = JSON.parse(session.sessionSnapshot) as SessionData;
        onRepeatSession(snapshot);
      } catch {
        onStartSession();
      }
    } else {
      onStartSession();
    }
  };

  const savedManifestations = manifestations?.filter(m => m.sessionSnapshot) || [];

  return (
    <div className="min-h-screen pb-20 bg-background">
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
          <Card className={`border-primary/20 ${mode === "Bedtime" ? "bg-gradient-to-br from-slate-500/10 to-slate-600/10 dark:from-slate-800/30 dark:to-slate-900/30" : "bg-gradient-to-br from-primary/10 to-primary/5"}`}>
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground mb-2" data-testid="text-mode-greeting">
                {mode === "Bedtime" 
                  ? "Wind down with a gentle evening practice" 
                  : "Energize your day with intention"}
              </p>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Flame className="w-6 h-6 text-primary" />
                  {streakLoading ? (
                    <Skeleton className="h-8 w-12" />
                  ) : (
                    <span className="text-3xl font-bold text-primary" data-testid="text-streak">
                      {streak?.currentStreak || 0}
                    </span>
                  )}
                  <span className="text-sm text-muted-foreground">day streak</span>
                </div>
                {mode === "Bedtime" ? (
                  <Moon className="w-8 h-8 text-primary/50" />
                ) : (
                  <Sparkles className="w-8 h-8 text-primary/50" />
                )}
              </div>
              <Button
                className="w-full h-14 text-base font-semibold rounded-2xl"
                onClick={() => onStartSession()}
                data-testid="button-start-session"
              >
                {mode === "Bedtime" ? (
                  <Moon className="w-5 h-5 mr-2" />
                ) : (
                  <Sparkles className="w-5 h-5 mr-2" />
                )}
                {mode === "Bedtime" ? "Begin Evening Practice" : "Start Daily Session"}
              </Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                {streakLoading ? (
                  <Skeleton className="h-10 w-16 mx-auto mb-1" />
                ) : (
                  <p className="text-3xl font-bold" data-testid="text-total-sessions">
                    {streak?.totalSessions || 0}
                  </p>
                )}
                <p className="text-sm text-muted-foreground">Total Sessions</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                {streakLoading ? (
                  <Skeleton className="h-10 w-16 mx-auto mb-1" />
                ) : (
                  <p className="text-3xl font-bold" data-testid="text-longest-streak">
                    {streak?.longestStreak || 0}
                  </p>
                )}
                <p className="text-sm text-muted-foreground">Longest Streak</p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <BookMarked className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-medium">My Library</h2>
            </div>

            {libraryLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-20 w-full rounded-xl" />
              </div>
            ) : savedManifestations.length > 0 ? (
              <div className="space-y-2">
                {savedManifestations.slice(0, 5).map((manifestation) => (
                  <Card 
                    key={manifestation.id} 
                    className="hover-elevate cursor-pointer"
                    onClick={() => handlePracticeManifestation(manifestation)}
                    data-testid={`card-manifestation-${manifestation.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate" data-testid={`text-manifestation-title-${manifestation.id}`}>
                            {manifestation.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className="text-xs text-muted-foreground">
                              {manifestation.category}
                            </span>
                            {(manifestation.practiceCount ?? 0) > 0 && (
                              <span className="text-xs text-primary font-medium">
                                {manifestation.practiceCount} practices
                              </span>
                            )}
                          </div>
                        </div>
                        <Button 
                          size="icon" 
                          variant="ghost"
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
            ) : (
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-muted flex items-center justify-center">
                    <BookMarked className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Complete a session and save it to build your library
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-lg font-medium">Recent Practice</h2>
            </div>

            {historyLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-16 w-full rounded-xl" />
              </div>
            ) : sessionHistory && sessionHistory.length > 0 ? (
              <div className="space-y-2">
                {sessionHistory.slice(0, 3).map((session) => (
                  <Card 
                    key={session.id} 
                    className="hover-elevate cursor-pointer"
                    onClick={() => handleRepeat(session)}
                    data-testid={`card-session-${session.id}`}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {session.manifestationTitle || "Untitled Session"}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            {session.dateTime && (
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {formatDistanceToNow(new Date(session.dateTime), { addSuffix: true })}
                              </span>
                            )}
                          </div>
                        </div>
                        {session.confidenceScore && (
                          <span className="text-xs text-primary font-medium">
                            {session.confidenceScore}/10
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-muted flex items-center justify-center">
                    <Plus className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    No practice history yet
                  </p>
                  <Button onClick={() => onStartSession()} size="sm" data-testid="button-create-first">
                    Start Your First Session
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {mode === "Bedtime" && (
            <div className="p-4 bg-primary/5 rounded-xl border border-primary/10">
              <p className="text-sm text-muted-foreground text-center">
                Bedtime mode active - slower transitions, gentler experience
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
