import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";
import { feelingTags, type FeelingTag } from "@shared/schema";
import { Check } from "lucide-react";

interface StepFeelingProps {
  onBack: () => void;
  onNext: () => void;
  onExit: () => void;
}

export function StepFeeling({ onBack, onNext, onExit }: StepFeelingProps) {
  const { sessionData, updateSession } = useSession();

  const toggleFeeling = (tag: FeelingTag) => {
    const current = sessionData.feelingTags;
    if (current.includes(tag)) {
      updateSession({ feelingTags: current.filter((t) => t !== tag) });
    } else if (current.length < 3) {
      updateSession({ feelingTags: [...current, tag] });
    }
  };

  return (
    <SessionLayout
      currentStep={4}
      totalSteps={7}
      title="Feeling"
      prompt="How would you feel if this were true right now? Select 1-3 emotions."
      onBack={onBack}
      onNext={onNext}
      onExit={onExit}
      nextDisabled={sessionData.feelingTags.length === 0}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {feelingTags.map((tag) => {
            const isSelected = sessionData.feelingTags.includes(tag);
            return (
              <button
                key={tag}
                onClick={() => toggleFeeling(tag)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  isSelected
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover-elevate"
                }`}
                data-testid={`button-feeling-${tag.toLowerCase()}`}
              >
                {isSelected && <Check className="w-3 h-3" />}
                {tag}
              </button>
            );
          })}
        </div>

        {sessionData.feelingTags.length === 3 && (
          <p className="text-xs text-muted-foreground text-center">
            Maximum 3 emotions selected
          </p>
        )}

        <div className="space-y-2">
          <Label htmlFor="feeling-note" className="text-sm font-medium">
            Describe the feeling (optional)
          </Label>
          <Textarea
            id="feeling-note"
            placeholder="I feel a deep sense of peace and certainty..."
            value={sessionData.feelingNote}
            onChange={(e) => updateSession({ feelingNote: e.target.value })}
            className="min-h-24 rounded-xl text-base resize-none"
            data-testid="input-feeling-note"
          />
        </div>
      </div>
    </SessionLayout>
  );
}
