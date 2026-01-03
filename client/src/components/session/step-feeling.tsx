import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";
import { feelingTags, type FeelingTag } from "@shared/schema";
import { Check, PenLine, Plus, X } from "lucide-react";

interface StepFeelingProps {
  onBack: () => void;
  onNext: () => void;
  onExit: () => void;
}

export function StepFeeling({ onBack, onNext, onExit }: StepFeelingProps) {
  const { sessionData, updateSession } = useSession();
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customFeeling, setCustomFeeling] = useState("");
  const [customFeelings, setCustomFeelings] = useState<string[]>([]);

  const toggleFeeling = (tag: string) => {
    const current = sessionData.feelingTags;
    if (current.includes(tag as FeelingTag)) {
      updateSession({ feelingTags: current.filter((t) => t !== tag) });
    } else if (current.length < 3) {
      updateSession({ feelingTags: [...current, tag as FeelingTag] });
    }
  };

  const addCustomFeeling = () => {
    if (customFeeling.trim() && sessionData.feelingTags.length < 3) {
      const feeling = customFeeling.trim();
      setCustomFeelings([...customFeelings, feeling]);
      updateSession({ feelingTags: [...sessionData.feelingTags, feeling as FeelingTag] });
      setCustomFeeling("");
      setShowCustomInput(false);
    }
  };

  const removeCustomFeeling = (feeling: string) => {
    setCustomFeelings(customFeelings.filter(f => f !== feeling));
    updateSession({ feelingTags: sessionData.feelingTags.filter(t => t !== feeling) });
  };

  return (
    <SessionLayout
      currentStep={4}
      totalSteps={8}
      title="Feeling"
      prompt="How would you feel if this were true right now? Select 1-3 emotions."
      onBack={onBack}
      onNext={onNext}
      onExit={onExit}
      nextDisabled={sessionData.feelingTags.length === 0}
    >
      <div className="space-y-6">
        {showCustomInput ? (
          <div className="p-4 border-2 border-primary/50 rounded-xl bg-primary/5 space-y-3">
            <div className="flex items-center gap-2">
              <PenLine className="w-4 h-4 text-primary" />
              <span className="font-medium text-sm">Add Your Own Feeling</span>
            </div>
            <div className="flex gap-2">
              <Input
                value={customFeeling}
                onChange={(e) => setCustomFeeling(e.target.value)}
                placeholder="e.g., Triumphant, Liberated..."
                className="text-base flex-1"
                data-testid="input-custom-feeling"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomFeeling();
                  }
                }}
              />
              <Button 
                onClick={addCustomFeeling} 
                disabled={!customFeeling.trim()}
                data-testid="button-add-custom-feeling"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>
            <Button 
              onClick={() => setShowCustomInput(false)} 
              variant="ghost" 
              size="sm"
              className="w-full"
            >
              Cancel
            </Button>
          </div>
        ) : (
          <button
            onClick={() => setShowCustomInput(true)}
            disabled={sessionData.feelingTags.length >= 3}
            className={`w-full p-4 border-2 border-primary/50 rounded-xl bg-primary/5 flex items-center gap-3 transition-all ${
              sessionData.feelingTags.length >= 3 ? "opacity-50 cursor-not-allowed" : "hover-elevate cursor-pointer"
            }`}
            data-testid="button-add-own-feeling"
          >
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <PenLine className="w-5 h-5 text-primary" />
            </div>
            <div className="text-left">
              <p className="font-medium text-foreground">Add Your Own</p>
              <p className="text-sm text-muted-foreground">Your words carry the most power</p>
            </div>
          </button>
        )}

        {customFeelings.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {customFeelings.map((feeling) => (
              <button
                key={feeling}
                onClick={() => removeCustomFeeling(feeling)}
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-primary text-primary-foreground"
                data-testid={`button-custom-feeling-${feeling.toLowerCase()}`}
              >
                <Check className="w-3 h-3" />
                {feeling}
                <X className="w-3 h-3 ml-1" />
              </button>
            ))}
          </div>
        )}

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-background px-3 text-muted-foreground">or choose from these</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {feelingTags.map((tag) => {
            const isSelected = sessionData.feelingTags.includes(tag);
            const isDisabled = !isSelected && sessionData.feelingTags.length >= 3;
            return (
              <button
                key={tag}
                onClick={() => !isDisabled && toggleFeeling(tag)}
                disabled={isDisabled}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  isSelected
                    ? "bg-primary text-primary-foreground"
                    : isDisabled
                    ? "bg-muted text-muted-foreground opacity-50 cursor-not-allowed"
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
