import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ManifestationCard } from "@/components/manifestation-card";
import { useTheme } from "@/lib/theme";
import { type Manifestation, type StreakData } from "@shared/schema";
import { Flame, Sparkles, Moon, Sun, Plus } from "lucide-react";

interface HomeProps {
  onStartSession: (manifestation?: Manifestation) => void;
}

export default function Home({ onStartSession }: HomeProps) {
  const { mode, setMode, theme, toggleTheme } = useTheme();

  const { data: streak, isLoading: streakLoading } = useQuery<StreakData>({
    queryKey: ["/api/streak"],
  });

  const { data: manifestations, isLoading: manifestationsLoading } = useQuery<Manifestation[]>({
    queryKey: ["/api/manifestations"],
  });

  const activeManifestations = manifestations?.filter((m) => m.status === "Active") || [];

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
          <Card className={`border-primary/20 ${mode === "Bedtime" ? "bg-gradient-to-br from-indigo-500/10 to-purple-500/10 dark:from-indigo-900/20 dark:to-purple-900/20" : "bg-gradient-to-br from-primary/10 to-primary/5"}`}>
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
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium">Quick Pick</h2>
              <Link href="/library">
                <Button variant="ghost" size="sm" data-testid="link-view-all">
                  View all
                </Button>
              </Link>
            </div>

            {manifestationsLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-16 w-full rounded-xl" />
                <Skeleton className="h-16 w-full rounded-xl" />
              </div>
            ) : activeManifestations.length > 0 ? (
              <div className="space-y-2">
                {activeManifestations.slice(0, 3).map((m) => (
                  <ManifestationCard
                    key={m.id}
                    manifestation={m}
                    onClick={() => onStartSession(m)}
                  />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                    <Plus className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-lg font-medium mb-2">No manifestations yet</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Start your first session to create one
                  </p>
                  <Button onClick={() => onStartSession()} data-testid="button-create-first">
                    Create Your First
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
