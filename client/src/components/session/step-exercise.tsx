import { useState, useEffect } from "react";
import { useSession } from "@/lib/session-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, ArrowRight, Volume2, VolumeX, X } from "lucide-react";
import { playChime } from "@/lib/audio";

interface StepExerciseProps {
  onBack: () => void;
  onNext: () => void;
  onExit: () => void;
}

export function StepExercise({ onBack, onNext, onExit }: StepExerciseProps) {
  const { sessionData } = useSession();
  const [currentRepeat, setCurrentRepeat] = useState(0);
  const [phase, setPhase] = useState<"statement" | "anchor">("statement");
  const [isPlaying, setIsPlaying] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const totalRepeats = sessionData.repeatCount || 5;

  const handleAdvance = () => {
    if (phase === "statement") {
      setPhase("anchor");
      if (soundEnabled) playChime(440, 0.5);
    } else {
      if (currentRepeat < totalRepeats - 1) {
        setCurrentRepeat(currentRepeat + 1);
        setPhase("statement");
        if (soundEnabled) playChime(440, 0.5);
      } else {
        if (soundEnabled) playChime(528, 1.0);
        onNext();
      }
    }
  };

  useEffect(() => {
    if (soundEnabled && currentRepeat === 0 && phase === "statement") {
      playChime(528, 0.5);
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg px-4 py-3 border-b border-border/50">
        <div className="max-w-md mx-auto flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            data-testid="button-back-exercise"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="text-center">
            <span className="text-sm text-muted-foreground">
              Repeat {currentRepeat + 1} of {totalRepeats}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSoundEnabled(!soundEnabled)}
              data-testid="button-toggle-sound"
            >
              {soundEnabled ? (
                <Volume2 className="w-5 h-5" />
              ) : (
                <VolumeX className="w-5 h-5" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onExit}
              data-testid="button-exit-exercise"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="max-w-md w-full text-center space-y-8">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground uppercase tracking-wide">
              {phase === "statement" ? "Say your manifestation" : "Anchor it"}
            </p>
          </div>

          <Card className={`border-2 transition-colors duration-300 ${
            phase === "statement" 
              ? "border-primary/50 bg-primary/5" 
              : "border-accent/50 bg-accent/5"
          }`}>
            <CardContent className="p-8">
              <p 
                className="text-2xl md:text-3xl font-semibold leading-relaxed"
                data-testid={phase === "statement" ? "text-manifestation" : "text-anchor"}
              >
                {phase === "statement" ? (
                  <>"{sessionData.manifestationStatement || sessionData.title}"</>
                ) : (
                  <>"{sessionData.anchorPhrase}"</>
                )}
              </p>
            </CardContent>
          </Card>

          <div className="flex justify-center gap-2">
            {Array.from({ length: totalRepeats }).map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-colors ${
                  i < currentRepeat
                    ? "bg-primary"
                    : i === currentRepeat
                    ? "bg-primary/60"
                    : "bg-muted"
                }`}
              />
            ))}
          </div>

          <p className="text-sm text-muted-foreground">
            {phase === "statement" 
              ? "Speak or think this statement clearly, then continue" 
              : "Feel the truth of these words, then continue"}
          </p>
        </div>
      </main>

      <footer className="sticky bottom-0 bg-background/80 backdrop-blur-lg border-t border-border/50 p-4">
        <div className="max-w-md mx-auto">
          <Button 
            className="w-full h-14 text-base font-semibold rounded-2xl" 
            onClick={handleAdvance}
            data-testid="button-continue-exercise"
          >
            {phase === "statement" ? (
              <>
                Continue to Anchor
                <ArrowRight className="w-5 h-5 ml-2" />
              </>
            ) : currentRepeat < totalRepeats - 1 ? (
              <>
                Next Repeat
                <ArrowRight className="w-5 h-5 ml-2" />
              </>
            ) : (
              <>
                Begin Timer
                <ArrowRight className="w-5 h-5 ml-2" />
              </>
            )}
          </Button>
        </div>
      </footer>
    </div>
  );
}
