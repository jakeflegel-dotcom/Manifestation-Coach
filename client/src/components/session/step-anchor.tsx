import { useState, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";
import { repeatCounts, type RepeatCount } from "@shared/schema";
import { playTapChime, speakPhrase } from "@/lib/audio";
import { Volume2, VolumeX } from "lucide-react";

interface StepAnchorProps {
  onBack: () => void;
  onNext: () => void;
  onExit: () => void;
  voiceEnabled: boolean;
}

export function StepAnchor({ onBack, onNext, onExit, voiceEnabled }: StepAnchorProps) {
  const { sessionData, updateSession } = useSession();
  const [repeatsDone, setRepeatsDone] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [localVoice, setLocalVoice] = useState(voiceEnabled);

  const handleRepeat = useCallback(() => {
    if (repeatsDone >= sessionData.repeatCount) return;

    setIsAnimating(true);
    playTapChime();
    
    if (localVoice) {
      speakPhrase(sessionData.anchorPhrase);
    }

    setTimeout(() => {
      setIsAnimating(false);
      setRepeatsDone((prev) => prev + 1);
    }, 300);
  }, [repeatsDone, sessionData.repeatCount, sessionData.anchorPhrase, localVoice]);

  const isComplete = repeatsDone >= sessionData.repeatCount;

  return (
    <SessionLayout
      currentStep={4}
      totalSteps={6}
      title="Language Anchor"
      prompt="Repeat this phrase to anchor the feeling in your language center."
      onBack={onBack}
      onNext={onNext}
      onExit={onExit}
      nextDisabled={!isComplete}
      nextLabel={isComplete ? "Continue" : `Repeat ${sessionData.repeatCount - repeatsDone} more`}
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
            <p className="text-4xl font-bold text-primary" data-testid="text-repeat-count">
              {repeatsDone}
            </p>
            <p className="text-sm text-muted-foreground">
              of {sessionData.repeatCount}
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
            Tap the phrase to repeat
          </p>
        )}

        <div className="space-y-4 pt-4 border-t border-border">
          <div className="space-y-2">
            <Label htmlFor="custom-phrase" className="text-sm font-medium">
              Customize phrase
            </Label>
            <Input
              id="custom-phrase"
              value={sessionData.anchorPhrase}
              onChange={(e) => updateSession({ anchorPhrase: e.target.value })}
              className="h-12 rounded-xl text-base"
              data-testid="input-custom-phrase"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Repeat count</Label>
            <div className="grid grid-cols-3 gap-2 bg-muted rounded-lg p-1">
              {repeatCounts.map((count) => (
                <button
                  key={count}
                  onClick={() => {
                    updateSession({ repeatCount: count as RepeatCount });
                    setRepeatsDone(0);
                  }}
                  className={`py-2 px-3 rounded-md text-sm font-medium transition-colors ${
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
        </div>
      </div>
    </SessionLayout>
  );
}
