import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";
import { Eye, Sparkles } from "lucide-react";

interface StepSceneProps {
  onBack: () => void;
  onNext: () => void;
  onExit: () => void;
}

export function StepScene({ onBack, onNext, onExit }: StepSceneProps) {
  const { sessionData, updateSession } = useSession();

  return (
    <SessionLayout
      currentStep={3}
      totalSteps={7}
      title="Visualize"
      prompt="Close your eyes. See yourself already living this reality. Describe what you see in vivid detail."
      onBack={onBack}
      onNext={onNext}
      onExit={onExit}
    >
      <div className="space-y-6">
        <div className="p-4 bg-primary/10 rounded-xl border border-primary/20">
          <div className="flex items-center gap-2 mb-2">
            <Eye className="w-4 h-4 text-primary" />
            <p className="text-sm font-medium">Visualization Power</p>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            The more vividly you can see, hear, smell, and touch your vision, the more powerful your manifestation becomes. Engage all your senses.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="scene" className="text-sm font-medium">
            Describe your vision (1-3 sentences)
          </Label>
          <Textarea
            id="scene"
            placeholder="I see myself walking through my beautiful home, sunlight streaming through large windows. I can smell fresh coffee, hear peaceful music, and feel deep contentment as I look at my thriving life..."
            value={sessionData.sceneText}
            onChange={(e) => updateSession({ sceneText: e.target.value })}
            className="min-h-36 rounded-xl text-base resize-none"
            data-testid="input-scene"
          />
        </div>

        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="p-3 bg-muted/50 rounded-lg">
            <Sparkles className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">What do you <strong>see</strong>?</p>
          </div>
          <div className="p-3 bg-muted/50 rounded-lg">
            <Sparkles className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">What do you <strong>hear</strong>?</p>
          </div>
          <div className="p-3 bg-muted/50 rounded-lg">
            <Sparkles className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">What do you <strong>feel</strong>?</p>
          </div>
          <div className="p-3 bg-muted/50 rounded-lg">
            <Sparkles className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">What do you <strong>smell</strong>?</p>
          </div>
        </div>

        <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-xl">
          <Checkbox
            id="avoid-how"
            checked={sessionData.avoidHow}
            onCheckedChange={(checked) =>
              updateSession({ avoidHow: checked === true })
            }
            className="mt-0.5"
            data-testid="checkbox-avoid-how"
          />
          <div className="space-y-1">
            <Label htmlFor="avoid-how" className="text-sm font-medium cursor-pointer">
              Focus on the end state, not the journey
            </Label>
            <p className="text-xs text-muted-foreground">
              Visualize already having it. Skip the "how" - your subconscious will find the way.
            </p>
          </div>
        </div>

        <div className="p-4 border border-border rounded-xl bg-card/50">
          <p className="text-xs text-muted-foreground italic">
            Pro tip: Use present tense. "I am sitting..." not "I will be sitting..." Make it real NOW.
          </p>
        </div>
      </div>
    </SessionLayout>
  );
}
