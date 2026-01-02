import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";

interface StepSceneProps {
  onBack: () => void;
  onNext: () => void;
  onExit: () => void;
}

export function StepScene({ onBack, onNext, onExit }: StepSceneProps) {
  const { sessionData, updateSession } = useSession();

  return (
    <SessionLayout
      currentStep={2}
      totalSteps={6}
      title="Scene"
      prompt="Describe the scene as if it's already true. Focus on the end state, not how it happens."
      onBack={onBack}
      onNext={onNext}
      onExit={onExit}
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="scene" className="text-sm font-medium">
            Your scene (1-3 sentences)
          </Label>
          <Textarea
            id="scene"
            placeholder="I am sitting in my beautiful home, looking at my bank statement showing abundance. I feel deeply grateful for everything I have..."
            value={sessionData.sceneText}
            onChange={(e) => updateSession({ sceneText: e.target.value })}
            className="min-h-32 rounded-xl text-base resize-none"
            data-testid="input-scene"
          />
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
              Avoid describing how it will happen
            </Label>
            <p className="text-xs text-muted-foreground">
              Focus on the feeling of already having it, not the path to get there.
            </p>
          </div>
        </div>

        <div className="p-4 border border-border rounded-xl bg-card/50">
          <p className="text-xs text-muted-foreground italic">
            Tip: Use present tense. "I am" instead of "I will be". Feel it as if it's happening right now.
          </p>
        </div>
      </div>
    </SessionLayout>
  );
}
