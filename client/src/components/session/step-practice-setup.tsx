import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useSession } from "@/lib/session-context";
import { timerDurations, repeatCounts, type TimerDuration, type RepeatCount } from "@shared/schema";
import { ArrowRight, X, Clock, Repeat } from "lucide-react";

interface StepPracticeSetupProps {
  onBack: () => void;
  onNext: () => void;
  onExit: () => void;
}

export function StepPracticeSetup({ onBack, onNext, onExit }: StepPracticeSetupProps) {
  const { sessionData, updateSession } = useSession();

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    return `${seconds / 60}m`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={onExit}
              data-testid="button-exit-session"
            >
              <X className="w-5 h-5" />
            </Button>
            <div>
              <p className="text-sm text-muted-foreground">Step 2 of 5</p>
              <h1 className="text-lg font-semibold">Practice Setup</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col px-4 py-6">
        <div className="max-w-md mx-auto w-full space-y-6">
          <div className="space-y-4">
            <div className="text-center space-y-2">
              <p className="text-sm text-muted-foreground uppercase tracking-wide">
                Your manifestation
              </p>
              <Card className="border-2 border-primary/30 bg-primary/5">
                <CardContent className="p-5">
                  <p 
                    className="text-lg md:text-xl font-semibold leading-relaxed"
                    data-testid="text-manifestation-preview"
                  >
                    "{sessionData.manifestationStatement || sessionData.title}"
                  </p>
                </CardContent>
              </Card>
            </div>

            {sessionData.anchorPhrase && (
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground uppercase tracking-wide">
                  I am this now
                </p>
                <Card className="border-2 border-accent/30 bg-accent/5">
                  <CardContent className="p-5">
                    <p 
                      className="text-lg md:text-xl font-semibold leading-relaxed"
                      data-testid="text-anchor-preview"
                    >
                      "{sessionData.anchorPhrase}"
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>

          <div className="space-y-4 pt-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Repeat className="w-4 h-4 text-muted-foreground" />
                <Label className="text-sm font-medium">How many rounds?</Label>
              </div>
              <p className="text-sm text-muted-foreground">
                Each round you'll speak your statement and anchor phrase
              </p>
              <div className="grid grid-cols-3 gap-2 bg-muted rounded-lg p-1">
                {repeatCounts.map((count) => (
                  <button
                    key={count}
                    onClick={() => updateSession({ repeatCount: count as RepeatCount })}
                    className={`py-3 px-2 rounded-md text-sm font-medium transition-colors ${
                      sessionData.repeatCount === count
                        ? "bg-background shadow-sm text-foreground"
                        : "text-muted-foreground"
                    }`}
                    data-testid={`button-repeat-${count}`}
                  >
                    {count}x
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <Label className="text-sm font-medium">Visualization timer</Label>
              </div>
              <p className="text-sm text-muted-foreground">
                Hold the feeling of your manifestation being real
              </p>
              <div className="grid grid-cols-4 gap-2 bg-muted rounded-lg p-1">
                {timerDurations.map((duration) => (
                  <button
                    key={duration}
                    onClick={() => updateSession({ timerDuration: duration as TimerDuration })}
                    className={`py-3 px-2 rounded-md text-sm font-medium transition-colors ${
                      sessionData.timerDuration === duration
                        ? "bg-background shadow-sm text-foreground"
                        : "text-muted-foreground"
                    }`}
                    data-testid={`button-duration-${duration}`}
                  >
                    {formatDuration(duration)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-4 border border-border rounded-xl bg-card/50">
            <p className="text-sm text-muted-foreground text-center">
              You'll repeat your statement <strong>{sessionData.repeatCount} times</strong>, 
              then visualize for <strong>{formatDuration(sessionData.timerDuration)}</strong>
            </p>
          </div>
        </div>
      </main>

      <footer className="sticky bottom-0 bg-background/80 backdrop-blur-lg border-t border-border/50 p-4">
        <div className="max-w-md mx-auto flex gap-3">
          <Button 
            variant="outline" 
            className="flex-1 h-14 text-base rounded-2xl"
            onClick={onBack}
            data-testid="button-back"
          >
            Back
          </Button>
          <Button 
            className="flex-1 h-14 text-base font-semibold rounded-2xl" 
            onClick={onNext}
            data-testid="button-begin-practice"
          >
            Begin Practice
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
