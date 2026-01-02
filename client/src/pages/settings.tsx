import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTheme } from "@/lib/theme";
import { type Settings, timerDurations, repeatCounts } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Volume2, Clock, RotateCcw, MessageCircle, Moon, Sun, Sparkles } from "lucide-react";

export default function SettingsPage() {
  const { theme, toggleTheme, mode, setMode } = useTheme();

  const { data: settings, isLoading } = useQuery<Settings>({
    queryKey: ["/api/settings"],
  });

  const updateMutation = useMutation({
    mutationFn: async (updates: Partial<Settings>) => {
      return apiRequest("PATCH", "/api/settings", updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
    },
  });

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds} seconds`;
    return `${seconds / 60} minute${seconds > 60 ? "s" : ""}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pb-20 bg-background">
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg px-4 py-3 border-b border-border/50">
          <div className="max-w-md mx-auto">
            <h1 className="text-xl font-semibold">Settings</h1>
          </div>
        </header>
        <main className="px-4 py-6">
          <div className="max-w-md mx-auto space-y-4">
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 bg-background">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg px-4 py-3 border-b border-border/50">
        <div className="max-w-md mx-auto">
          <h1 className="text-xl font-semibold">Settings</h1>
        </div>
      </header>

      <main className="px-4 py-6">
        <div className="max-w-md mx-auto space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Appearance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {theme === "dark" ? (
                    <Moon className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <Sun className="w-5 h-5 text-muted-foreground" />
                  )}
                  <div>
                    <Label className="text-sm font-medium">Dark Mode</Label>
                    <p className="text-xs text-muted-foreground">
                      Toggle dark/light theme
                    </p>
                  </div>
                </div>
                <Switch
                  checked={theme === "dark"}
                  onCheckedChange={toggleTheme}
                  data-testid="switch-dark-mode"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <Label className="text-sm font-medium">Session Mode</Label>
                    <p className="text-xs text-muted-foreground">
                      {mode === "Morning" ? "Brisk, energizing" : "Slower, calmer"}
                    </p>
                  </div>
                </div>
                <Select
                  value={mode}
                  onValueChange={(value) => setMode(value as "Morning" | "Bedtime")}
                >
                  <SelectTrigger className="w-28" data-testid="select-mode">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Morning">Morning</SelectItem>
                    <SelectItem value="Bedtime">Bedtime</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Session Defaults</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Volume2 className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <Label className="text-sm font-medium">Voice Narration</Label>
                    <p className="text-xs text-muted-foreground">
                      Speak phrases aloud
                    </p>
                  </div>
                </div>
                <Switch
                  checked={settings?.voiceEnabled ?? true}
                  onCheckedChange={(checked) =>
                    updateMutation.mutate({ voiceEnabled: checked })
                  }
                  data-testid="switch-voice"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <Label className="text-sm font-medium">Timer Duration</Label>
                    <p className="text-xs text-muted-foreground">
                      Default hold time
                    </p>
                  </div>
                </div>
                <Select
                  value={String(settings?.defaultTimerDuration ?? 120)}
                  onValueChange={(value) =>
                    updateMutation.mutate({ defaultTimerDuration: Number(value) })
                  }
                >
                  <SelectTrigger className="w-28" data-testid="select-timer">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timerDurations.map((duration) => (
                      <SelectItem key={duration} value={String(duration)}>
                        {formatDuration(duration)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <RotateCcw className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <Label className="text-sm font-medium">Repeat Count</Label>
                    <p className="text-xs text-muted-foreground">
                      Phrase repetitions
                    </p>
                  </div>
                </div>
                <Select
                  value={String(settings?.defaultRepeatCount ?? 5)}
                  onValueChange={(value) =>
                    updateMutation.mutate({ defaultRepeatCount: Number(value) })
                  }
                >
                  <SelectTrigger className="w-28" data-testid="select-repeat">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {repeatCounts.map((count) => (
                      <SelectItem key={count} value={String(count)}>
                        {count} times
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                Default Anchor Phrase
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Input
                value={settings?.defaultAnchorPhrase ?? "I am now this."}
                onChange={(e) =>
                  updateMutation.mutate({ defaultAnchorPhrase: e.target.value })
                }
                className="h-12 rounded-xl text-base"
                placeholder="Enter your default phrase..."
                data-testid="input-default-phrase"
              />
              <p className="text-xs text-muted-foreground mt-2">
                This phrase will be used as the default in new sessions
              </p>
            </CardContent>
          </Card>

          <div className="pt-4 text-center">
            <p className="text-xs text-muted-foreground">
              Manifestation Coach v1.0
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              A guided mindset and visualization practice
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
