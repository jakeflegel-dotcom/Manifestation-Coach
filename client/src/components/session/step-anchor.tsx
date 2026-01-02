import { useState, useEffect, useCallback, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";
import { repeatCounts, type RepeatCount } from "@shared/schema";
import { playTapChime, playStartChime, playEndChime, speakPhrase } from "@/lib/audio";
import { Volume2, VolumeX, Play, Eye, Sparkles, ChevronUp } from "lucide-react";

// Visualization durations in seconds
const visualizationDurations = [15, 30, 60, 90] as const;

interface StepAnchorProps {
  onBack: () => void;
  onNext: () => void;
  onExit: () => void;
  voiceEnabled: boolean;
}

type Phase = "setup" | "visualizing" | "ready" | "repeating" | "complete";

export function StepAnchor({ onBack, onNext, onExit, voiceEnabled }: StepAnchorProps) {
  const { sessionData, updateSession } = useSession();
  const [phase, setPhase] = useState<Phase>("setup");
  const [visualizeDuration, setVisualizeDuration] = useState(30);
  const [timeRemaining, setTimeRemaining] = useState(30);
  const [repeatsDone, setRepeatsDone] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [localVoice, setLocalVoice] = useState(voiceEnabled);
  const [pulseActive, setPulseActive] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Start visualization phase
  const startVisualization = useCallback(() => {
    setTimeRemaining(visualizeDuration);
    setPhase("visualizing");
    playStartChime();
  }, [visualizeDuration]);

  // Timer effect for visualization
  useEffect(() => {
    if (phase === "visualizing" && timeRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            // Transition to ready phase with calming chime
            playEndChime();
            setPhase("ready");
            setPulseActive(true);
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
  }, [phase, timeRemaining]);

  // Handle phrase repeat
  const handleRepeat = useCallback(() => {
    if (repeatsDone >= sessionData.repeatCount) return;

    setIsAnimating(true);
    playTapChime();
    
    if (localVoice) {
      speakPhrase(sessionData.anchorPhrase);
    }

    setTimeout(() => {
      setIsAnimating(false);
      const newCount = repeatsDone + 1;
      setRepeatsDone(newCount);
      
      if (newCount >= sessionData.repeatCount) {
        setPhase("complete");
        playEndChime();
      }
    }, 300);
  }, [repeatsDone, sessionData.repeatCount, sessionData.anchorPhrase, localVoice]);

  // Start repeating phase
  const startRepeating = () => {
    setPhase("repeating");
    setPulseActive(false);
  };

  const isComplete = phase === "complete";

  // SETUP PHASE - Choose visualization time and rounds
  if (phase === "setup") {
    return (
      <SessionLayout
        currentStep={4}
        totalSteps={6}
        title="Anchor Your Vision"
        prompt="First, visualize your manifestation with all your senses. Then anchor it with your power phrase."
        onBack={onBack}
        onNext={onNext}
        onExit={onExit}
        nextDisabled={true}
      >
        <div className="space-y-6">
          <div className="p-4 bg-primary/10 rounded-xl border border-primary/20">
            <div className="flex items-center gap-2 mb-2">
              <Eye className="w-4 h-4 text-primary" />
              <p className="text-sm font-medium">Visualization First</p>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Close your eyes and deeply visualize your manifestation as already real. See it, feel it, experience it. Then return to anchor the feeling with your phrase.
            </p>
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-medium">Visualization time</Label>
            <div className="grid grid-cols-4 gap-2 bg-muted rounded-lg p-1">
              {visualizationDurations.map((duration) => (
                <button
                  key={duration}
                  onClick={() => setVisualizeDuration(duration)}
                  className={`py-3 px-2 rounded-md text-sm font-medium transition-colors ${
                    visualizeDuration === duration
                      ? "bg-background shadow-sm text-foreground"
                      : "text-muted-foreground"
                  }`}
                  data-testid={`button-viz-${duration}`}
                >
                  {duration < 60 ? `${duration}s` : `${duration / 60}m`}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Phrase repetitions</Label>
              <span className="text-xs text-muted-foreground">More = stronger anchor</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {repeatCounts.map((count) => (
                <button
                  key={count}
                  onClick={() => updateSession({ repeatCount: count as RepeatCount })}
                  className={`relative py-4 px-3 rounded-xl text-center font-medium transition-all ${
                    sessionData.repeatCount === count
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover-elevate"
                  }`}
                  data-testid={`button-repeat-${count}`}
                >
                  <span className="text-2xl">{count}</span>
                  <span className="block text-xs mt-1 opacity-80">rounds</span>
                  {count === 10 && (
                    <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs px-2 py-0.5 rounded-full flex items-center gap-1">
                      <ChevronUp className="w-3 h-3" />
                      Best
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="custom-phrase" className="text-sm font-medium">
              Your anchor phrase
            </Label>
            <Input
              id="custom-phrase"
              value={sessionData.anchorPhrase}
              onChange={(e) => updateSession({ anchorPhrase: e.target.value })}
              className="h-12 rounded-xl text-base text-center font-medium"
              data-testid="input-custom-phrase"
            />
          </div>

          <Button
            className="w-full h-14 rounded-2xl text-lg gap-2"
            onClick={startVisualization}
            data-testid="button-start-visualization"
          >
            <Eye className="w-5 h-5" />
            Begin Visualization
          </Button>
        </div>
      </SessionLayout>
    );
  }

  // VISUALIZING PHASE - Eyes closed, timer running
  if (phase === "visualizing") {
    const progress = ((visualizeDuration - timeRemaining) / visualizeDuration) * 100;
    const circumference = 2 * Math.PI * 88;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
      <SessionLayout
        currentStep={4}
        totalSteps={6}
        title="Visualizing..."
        prompt="Close your eyes. See yourself living your manifestation right now."
        onBack={onBack}
        onNext={onNext}
        onExit={onExit}
        nextDisabled={true}
      >
        <div className="space-y-8 py-4">
          <div className="flex items-center justify-center">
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
                <Eye className="w-8 h-8 text-primary mb-2 opacity-50" />
                <span className="text-4xl font-bold" data-testid="text-viz-timer">
                  {formatTime(timeRemaining)}
                </span>
              </div>
            </div>
          </div>

          <div className="text-center space-y-3">
            <p className="text-lg font-medium">Eyes closed...</p>
            <p className="text-sm text-muted-foreground">
              See it. Feel it. Experience it as if it's already yours.
            </p>
          </div>

          <div className="p-4 border border-border rounded-xl bg-card/50">
            <p className="text-sm text-muted-foreground text-center italic">
              Engage all your senses. What do you see, hear, smell, and feel in this moment of having your manifestation?
            </p>
          </div>
        </div>
      </SessionLayout>
    );
  }

  // READY PHASE - Calming transition, time to open eyes
  if (phase === "ready") {
    return (
      <SessionLayout
        currentStep={4}
        totalSteps={6}
        title="Open Your Eyes"
        prompt="Gently return. Hold onto that feeling as you anchor it with your phrase."
        onBack={onBack}
        onNext={onNext}
        onExit={onExit}
        nextDisabled={true}
      >
        <div className="space-y-8 py-4">
          <div className={`flex items-center justify-center ${pulseActive ? "animate-pulse" : ""}`}>
            <div className="w-48 h-48 rounded-full bg-primary/10 border-4 border-primary/30 flex items-center justify-center">
              <Sparkles className="w-16 h-16 text-primary" />
            </div>
          </div>

          <div className="text-center space-y-4">
            <p className="text-xl font-medium">Visualization Complete</p>
            <p className="text-muted-foreground">
              Now anchor that powerful feeling with your phrase.
            </p>
          </div>

          <div className="p-6 bg-card border border-border rounded-2xl">
            <p className="font-serif text-2xl text-center leading-relaxed">
              "{sessionData.anchorPhrase}"
            </p>
          </div>

          <Button
            className="w-full h-14 rounded-2xl text-lg gap-2"
            onClick={startRepeating}
            data-testid="button-start-repeating"
          >
            <Play className="w-5 h-5" />
            Begin {sessionData.repeatCount} Rounds
          </Button>
        </div>
      </SessionLayout>
    );
  }

  // REPEATING PHASE - Tap to repeat phrase
  return (
    <SessionLayout
      currentStep={5}
      totalSteps={7}
      title="Language Anchor"
      prompt="Tap to repeat your phrase. Feel the truth of it each time."
      onBack={onBack}
      onNext={onNext}
      onExit={onExit}
      nextDisabled={!isComplete}
      nextLabel={isComplete ? "Continue" : `${sessionData.repeatCount - repeatsDone} left`}
    >
      <div className="space-y-8">
        <button
          onClick={handleRepeat}
          disabled={isComplete}
          className={`w-full p-8 rounded-2xl bg-card border border-border transition-all ${
            isComplete ? "opacity-50" : "active-elevate-2"
          } ${isAnimating ? "scale-105" : "scale-100"}`}
          data-testid="button-repeat-phrase"
        >
          <p
            className={`font-serif text-3xl font-light text-center leading-relaxed transition-transform duration-150 ${
              isAnimating ? "scale-105" : ""
            }`}
          >
            {sessionData.anchorPhrase}
          </p>
        </button>

        <div className="flex items-center justify-center gap-6">
          <div className="text-center">
            <p className="text-5xl font-bold text-primary" data-testid="text-repeat-count">
              {repeatsDone}
            </p>
            <p className="text-sm text-muted-foreground">
              of {sessionData.repeatCount} rounds
            </p>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocalVoice(!localVoice)}
            data-testid="button-toggle-voice"
          >
            {localVoice ? (
              <Volume2 className="w-5 h-5" />
            ) : (
              <VolumeX className="w-5 h-5" />
            )}
          </Button>
        </div>

        {!isComplete && (
          <p className="text-center text-sm text-muted-foreground">
            Tap the phrase to repeat. Say it out loud with conviction.
          </p>
        )}

        {isComplete && (
          <div className="p-4 bg-primary/10 rounded-xl border border-primary/20 text-center">
            <Sparkles className="w-6 h-6 mx-auto mb-2 text-primary" />
            <p className="text-sm font-medium">Anchoring Complete</p>
            <p className="text-xs text-muted-foreground mt-1">
              Your manifestation is now anchored in your language center.
            </p>
          </div>
        )}
      </div>
    </SessionLayout>
  );
}
