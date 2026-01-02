import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";
import { CheckCircle2, BookmarkPlus } from "lucide-react";

interface StepReleaseProps {
  onBack: () => void;
  onComplete: (saveToLibrary: boolean) => void;
  onExit: () => void;
  isSubmitting: boolean;
}

export function StepRelease({ onBack, onComplete, onExit, isSubmitting }: StepReleaseProps) {
  const { sessionData, updateSession, sessionMode } = useSession();
  const [saveToLibrary, setSaveToLibrary] = useState(true);

  const handleComplete = () => {
    onComplete(saveToLibrary);
  };

  return (
    <SessionLayout
      currentStep={sessionMode === 'review' ? 4 : 7}
      totalSteps={sessionMode === 'review' ? 4 : 7}
      title="Let It Be"
      prompt="Mark it as done and release it. Trust that it's on its way."
      onBack={onBack}
      onNext={handleComplete}
      onExit={onExit}
      nextLabel={isSubmitting ? "Saving..." : "Done"}
      nextDisabled={isSubmitting}
    >
      <div className="space-y-8">
        <div className="flex flex-col items-center py-8">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <CheckCircle2 className="w-10 h-10 text-primary" />
          </div>
          <p className="text-lg font-medium text-center">
            "{sessionData.title}"
          </p>
          <p className="text-sm text-muted-foreground text-center mt-1">
            is already manifesting
          </p>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="body-cues" className="text-sm font-medium">
              Any body cues or shifts? (optional)
            </Label>
            <Textarea
              id="body-cues"
              placeholder="E.g., warmth in chest, tingling, relaxation..."
              value={sessionData.bodyCuesNote}
              onChange={(e) => updateSession({ bodyCuesNote: e.target.value })}
              className="min-h-24 rounded-xl text-base resize-none"
              data-testid="input-body-cues"
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">
                Confidence level
              </Label>
              <span className="text-2xl font-bold text-primary" data-testid="text-confidence">
                {sessionData.confidenceScore}
              </span>
            </div>
            <Slider
              value={[sessionData.confidenceScore]}
              onValueChange={(value) => updateSession({ confidenceScore: value[0] })}
              min={1}
              max={10}
              step={1}
              className="py-2"
              data-testid="slider-confidence"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Uncertain</span>
              <span>Very confident</span>
            </div>
          </div>
        </div>

        {sessionMode === 'create' && (
          <div className="flex items-center justify-between p-4 border border-border rounded-xl bg-card/50">
            <div className="flex items-center gap-3">
              <BookmarkPlus className="w-5 h-5 text-primary" />
              <div>
                <p className="text-sm font-medium">Save to Library</p>
                <p className="text-xs text-muted-foreground">Practice this manifestation again</p>
              </div>
            </div>
            <Switch
              checked={saveToLibrary}
              onCheckedChange={setSaveToLibrary}
              data-testid="switch-save-library"
            />
          </div>
        )}

        <div className="p-4 border border-border rounded-xl bg-card/50">
          <p className="text-sm text-muted-foreground text-center italic">
            Release attachment to the outcome. Know that it is done. Live as if.
          </p>
        </div>
      </div>
    </SessionLayout>
  );
}
