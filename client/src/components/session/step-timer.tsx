import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";
import { useTheme } from "@/lib/theme";
import { timerDurations, type TimerDuration } from "@shared/schema";
import { playStartChime, playEndChime } from "@/lib/audio";
import { Play, Pause } from "lucide-react";

interface StepTimerProps {
  onBack: () => void;
  onNext: () => void;
  onExit: () => void;
}

export function StepTimer({ onBack, onNext, onExit }: StepTimerProps) {
  const { sessionData, updateSession } = useSession();
  const { mode } = useTheme();
  const [timeRemaining, setTimeRemaining] = useState<number>(sessionData.timerDuration);
  const [isRunning, setIsRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const isComplete = timeRemaining <= 0;
  const progress = hasStarted 
    ? ((sessionData.timerDuration - timeRemaining) / sessionData.timerDuration) * 100 
    : 0;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    return `${seconds / 60}m`;
  };

  const startTimer = useCallback(() => {
    if (!hasStarted) {
      playStartChime();
      setHasStarted(true);
    }
    setIsRunning(true);
  }, [hasStarted]);

  const pauseTimer = () => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const handleNext = () => {
    pauseTimer();
    onNext();
  };

  useEffect(() => {
    if (isRunning && timeRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            playEndChime();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeRemaining]);

  useEffect(() => {
    setTimeRemaining(sessionData.timerDuration);
    setHasStarted(false);
  }, [sessionData.timerDuration]);

  const circumference = 2 * Math.PI * 88;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <SessionLayout
      currentStep={6}
      totalSteps={7}
      title="Charge & Hold"
      prompt="Hold the feeling of it being done. Let the emotion fill your body."
      onBack={onBack}
      onNext={handleNext}
      onExit={onExit}
      nextDisabled={false}
      nextLabel={isComplete ? "Continue" : "Skip Timer"}
    >
      <div className="space-y-8">
        <div className="flex items-center justify-center py-4">
          <div className="relative w-48 h-48">
            <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 192 192">
              <circle
                cx="96"
                cy="96"
                r="88"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                className="text-muted"
              />
              <circle
                cx="96"
                cy="96"
                r="88"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="text-primary transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold" data-testid="text-timer">
                {formatTime(timeRemaining)}
              </span>
              {!hasStarted && (
                <span className="text-sm text-muted-foreground mt-1">
                  Tap to start
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-center">
          <Button
            variant={isRunning ? "secondary" : "default"}
            size="lg"
            className="h-14 px-8 rounded-2xl gap-2"
            onClick={isRunning ? pauseTimer : startTimer}
            disabled={isComplete}
            data-testid="button-timer-toggle"
          >
            {isRunning ? (
              <>
                <Pause className="w-5 h-5" />
                Pause
              </>
            ) : isComplete ? (
              "Complete"
            ) : (
              <>
                <Play className="w-5 h-5" />
                {hasStarted ? "Resume" : "Start"}
              </>
            )}
          </Button>
        </div>

        {!hasStarted && (
          <div className="space-y-2 pt-4 border-t border-border">
            <Label className="text-sm font-medium">Timer duration</Label>
            <div className="grid grid-cols-4 gap-2 bg-muted rounded-lg p-1">
              {timerDurations.map((duration) => (
                <button
                  key={duration}
                  onClick={() => updateSession({ timerDuration: duration as TimerDuration })}
                  className={`py-2 px-2 rounded-md text-sm font-medium transition-colors ${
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
        )}

        <div className="p-4 border border-border rounded-xl bg-card/50">
          <p className="text-sm text-muted-foreground text-center italic">
            {mode === "Bedtime" 
              ? "Let the feeling gently sink into your subconscious as you prepare for sleep."
              : "Let go of how it will happen. Simply feel the certainty that it is already done."}
          </p>
        </div>
      </div>
    </SessionLayout>
  );
}
