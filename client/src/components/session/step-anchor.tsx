import { useState, useEffect, useCallback, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";
import { repeatCounts, type RepeatCount } from "@shared/schema";
import { playStartChime, playEndChime, speakSequence } from "@/lib/audio";
import { Volume2, VolumeX, Eye, Sparkles, ChevronUp, ArrowRight, Mic } from "lucide-react";

const visualizationDurations = [15, 30, 60, 90] as const;

interface StepAnchorProps {
  onBack: () => void;
  onNext: () => void;
  onExit: () => void;
  voiceEnabled: boolean;
}

type Phase = "setup" | "phrase" | "visualize" | "affirm" | "complete";

export function StepAnchor({ onBack, onNext, onExit, voiceEnabled }: StepAnchorProps) {
  const { sessionData, updateSession } = useSession();
  const [phase, setPhase] = useState<Phase>("setup");
  const [visualizeDuration, setVisualizeDuration] = useState(30);
  const [timeRemaining, setTimeRemaining] = useState(30);
  const [currentRound, setCurrentRound] = useState(1);
  const [localVoice, setLocalVoice] = useState(voiceEnabled);
  const [hasSaidPhrase, setHasSaidPhrase] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const hasSpokenRef = useRef(false);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const startVisualization = useCallback(() => {
    setTimeRemaining(visualizeDuration);
    setPhase("visualize");
    playStartChime();
    hasSpokenRef.current = false;
  }, [visualizeDuration]);

  useEffect(() => {
    if (phase === "visualize" && timeRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            playEndChime();
            setPhase("affirm");
            setHasSaidPhrase(false);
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

  useEffect(() => {
    if (phase === "affirm" && localVoice && !hasSpokenRef.current) {
      hasSpokenRef.current = true;
      setTimeout(() => {
        // Speak anchor phrase first, then "I am this now"
        speakSequence([sessionData.anchorPhrase, "I am this now."], 1000);
      }, 500);
    }
  }, [phase, localVoice, sessionData.anchorPhrase]);

  const handleConfirmSaid = () => {
    setHasSaidPhrase(true);
    
    if (currentRound < sessionData.repeatCount) {
      setTimeout(() => {
        setCurrentRound(currentRound + 1);
        setPhase("phrase");
        hasSpokenRef.current = false;
      }, 300);
    } else {
      setPhase("complete");
      playEndChime();
    }
  };

  const speakAffirmation = () => {
    // Speak anchor phrase first, then "I am this now"
    speakSequence([sessionData.anchorPhrase, "I am this now."], 1000);
  };

  // SETUP PHASE - Choose visualization time and rounds
  if (phase === "setup") {
    return (
      <SessionLayout
        currentStep={5}
        totalSteps={7}
        title="Language Anchor"
        prompt="Lock your manifestation into your nervous system through repetition."
        onBack={onBack}
        onNext={onNext}
        onExit={onExit}
        nextDisabled={true}
      >
        <div className="space-y-6">
          <div className="p-4 bg-primary/10 rounded-xl border border-primary/20">
            <div className="flex items-center gap-2 mb-2">
              <Eye className="w-4 h-4 text-primary" />
              <p className="text-sm font-medium">The Anchor Sequence</p>
            </div>
            <ol className="text-xs text-muted-foreground leading-relaxed space-y-1 list-decimal list-inside">
              <li>Read your anchor phrase</li>
              <li>Close your eyes and visualize</li>
              <li>Open eyes and say "I am this now" out loud</li>
              <li>Repeat for each round</li>
            </ol>
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-medium">Visualization time per round</Label>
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
              <Label className="text-sm font-medium">Number of rounds</Label>
              <span className="text-xs text-muted-foreground">More = deeper anchor</span>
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

          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-xl">
            <div className="flex items-center gap-2">
              {localVoice ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="text-sm">Voice guidance</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocalVoice(!localVoice)}
              data-testid="button-toggle-voice"
            >
              {localVoice ? "On" : "Off"}
            </Button>
          </div>

          <Button
            className="w-full h-14 rounded-2xl text-lg gap-2"
            onClick={() => setPhase("phrase")}
            data-testid="button-start-anchor"
          >
            Begin Anchoring
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </SessionLayout>
    );
  }

  // PHRASE PHASE - Show anchor phrase before visualization
  if (phase === "phrase") {
    return (
      <SessionLayout
        currentStep={5}
        totalSteps={7}
        title={`Round ${currentRound} of ${sessionData.repeatCount}`}
        prompt="Read your anchor phrase. Let it sink in deeply."
        onBack={() => currentRound === 1 ? setPhase("setup") : null}
        onNext={onNext}
        onExit={onExit}
        nextDisabled={true}
      >
        <div className="space-y-8 py-4">
          <div className="p-8 bg-card border border-border rounded-2xl">
            <p className="font-serif text-2xl text-center leading-relaxed" data-testid="text-anchor-phrase">
              "{sessionData.anchorPhrase}"
            </p>
          </div>

          <div className="text-center space-y-2">
            <p className="text-lg font-medium">Read this phrase</p>
            <p className="text-sm text-muted-foreground">
              Let the words resonate. Feel what it means to you.
            </p>
          </div>

          <div className="p-4 border border-border rounded-xl bg-muted/30">
            <p className="text-sm text-center text-muted-foreground">
              When ready, you'll close your eyes for <span className="text-foreground font-medium">{visualizeDuration < 60 ? `${visualizeDuration} seconds` : `${visualizeDuration / 60} minute${visualizeDuration > 60 ? "s" : ""}`}</span> of visualization.
            </p>
          </div>

          <Button
            className="w-full h-14 rounded-2xl text-lg gap-2"
            onClick={startVisualization}
            data-testid="button-begin-viz"
          >
            <Eye className="w-5 h-5" />
            Close Eyes & Visualize
          </Button>
        </div>
      </SessionLayout>
    );
  }

  // VISUALIZE PHASE - Eyes closed timer
  if (phase === "visualize") {
    const progress = ((visualizeDuration - timeRemaining) / visualizeDuration) * 100;
    const circumference = 2 * Math.PI * 88;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
      <SessionLayout
        currentStep={5}
        totalSteps={7}
        title={`Round ${currentRound} - Visualizing`}
        prompt="Eyes closed. See your manifestation as already real."
        onBack={() => setPhase("phrase")}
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
              See it. Feel it. Live it. It is already yours.
            </p>
          </div>

          <div className="p-4 border border-border rounded-xl bg-card/50">
            <p className="text-sm text-muted-foreground text-center italic">
              Engage all your senses. What does this reality look, sound, smell, and feel like?
            </p>
          </div>
        </div>
      </SessionLayout>
    );
  }

  // AFFIRM PHASE - Show "I am this now" + speak it
  if (phase === "affirm") {
    return (
      <SessionLayout
        currentStep={5}
        totalSteps={7}
        title="I Am This Now"
        prompt="Open your eyes. Say this out loud with conviction."
        onBack={() => setPhase("visualize")}
        onNext={onNext}
        onExit={onExit}
        nextDisabled={true}
      >
        <div className="space-y-6 py-4">
          <div className="p-6 bg-card border border-border rounded-2xl">
            <p className="font-serif text-xl text-center leading-relaxed" data-testid="text-affirm-phrase">
              "{sessionData.anchorPhrase}"
            </p>
          </div>

          <div className="p-8 bg-primary/10 border-2 border-primary/30 rounded-2xl animate-pulse">
            <p className="font-serif text-3xl text-center leading-relaxed font-medium text-primary" data-testid="text-affirm-statement">
              "I am this now."
            </p>
          </div>

          <div className="flex items-center justify-center gap-4">
            <div className="flex items-center gap-2 text-accent-foreground">
              <Mic className="w-5 h-5" />
              <span className="text-sm font-medium">Say it out loud</span>
            </div>
            {localVoice && (
              <Button
                variant="outline"
                size="sm"
                onClick={speakAffirmation}
                className="gap-2"
                data-testid="button-hear-again"
              >
                <Volume2 className="w-4 h-4" />
                Hear Again
              </Button>
            )}
          </div>

          <div className="p-4 border border-border rounded-xl bg-muted/30 text-center">
            <p className="text-sm text-muted-foreground">
              Speaking out loud engages your body and makes the anchor <span className="text-foreground font-medium">3x more powerful</span>.
            </p>
          </div>

          <div className="text-center text-sm text-muted-foreground">
            Round {currentRound} of {sessionData.repeatCount}
            {currentRound < sessionData.repeatCount && (
              <span className="block text-xs mt-1">
                {sessionData.repeatCount - currentRound} more {sessionData.repeatCount - currentRound === 1 ? "round" : "rounds"} to go
              </span>
            )}
          </div>

          <Button
            className="w-full h-14 rounded-2xl text-lg gap-2"
            onClick={handleConfirmSaid}
            data-testid="button-confirm-said"
          >
            {currentRound < sessionData.repeatCount ? (
              <>
                I Said It - Next Round
                <ArrowRight className="w-5 h-5" />
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Complete Anchoring
              </>
            )}
          </Button>
        </div>
      </SessionLayout>
    );
  }

  // COMPLETE PHASE
  return (
    <SessionLayout
      currentStep={5}
      totalSteps={7}
      title="Anchoring Complete"
      prompt="Your manifestation is now locked into your nervous system."
      onBack={() => setPhase("affirm")}
      onNext={onNext}
      onExit={onExit}
      nextDisabled={false}
      nextLabel="Continue"
    >
      <div className="space-y-8 py-4">
        <div className="flex items-center justify-center">
          <div className="w-32 h-32 rounded-full bg-primary/20 border-4 border-primary/40 flex items-center justify-center">
            <Sparkles className="w-12 h-12 text-primary" />
          </div>
        </div>

        <div className="text-center space-y-2">
          <p className="text-2xl font-bold text-primary" data-testid="text-rounds-complete">
            {sessionData.repeatCount} Rounds Complete
          </p>
          <p className="text-muted-foreground">
            You've anchored this truth into your being.
          </p>
        </div>

        <div className="p-6 bg-card border border-border rounded-2xl">
          <p className="font-serif text-xl text-center leading-relaxed">
            "{sessionData.anchorPhrase}"
          </p>
        </div>

        <div className="p-4 bg-primary/10 rounded-xl border border-primary/20">
          <p className="text-sm text-center">
            Your body now recognizes this as <span className="font-medium">truth</span>, not just a wish.
          </p>
        </div>
      </div>
    </SessionLayout>
  );
}
