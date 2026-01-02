import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";
import { categories, timeHorizons, type Category, type TimeHorizon } from "@shared/schema";

interface StepIntentionProps {
  onNext: () => void;
  onExit: () => void;
}

export function StepIntention({ onNext, onExit }: StepIntentionProps) {
  const { sessionData, updateSession } = useSession();

  const isValid = sessionData.title.trim().length > 0;

  return (
    <SessionLayout
      currentStep={1}
      totalSteps={6}
      title="Intention"
      prompt="What are you manifesting?"
      onNext={onNext}
      onExit={onExit}
      nextDisabled={!isValid}
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="title" className="text-sm font-medium">
            Title
          </Label>
          <Input
            id="title"
            placeholder="E.g., Financial abundance, Perfect health..."
            value={sessionData.title}
            onChange={(e) => updateSession({ title: e.target.value })}
            className="h-14 rounded-xl text-base"
            data-testid="input-title"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Category</Label>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => updateSession({ category: cat as Category })}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  sessionData.category === cat
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover-elevate"
                }`}
                data-testid={`button-category-${cat.toLowerCase().replace(/\//g, "-")}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between py-3">
          <Label htmlFor="need-want" className="text-sm font-medium">
            This is a need (not just a want)
          </Label>
          <Switch
            id="need-want"
            checked={sessionData.needWant === "need"}
            onCheckedChange={(checked) =>
              updateSession({ needWant: checked ? "need" : "want" })
            }
            data-testid="switch-need-want"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium">Time Horizon</Label>
          <div className="grid grid-cols-4 gap-2 bg-muted rounded-lg p-1">
            {timeHorizons.map((horizon) => (
              <button
                key={horizon}
                onClick={() => updateSession({ timeHorizon: horizon as TimeHorizon })}
                className={`py-2 px-2 rounded-md text-xs font-medium transition-colors ${
                  sessionData.timeHorizon === horizon
                    ? "bg-background shadow-sm text-foreground"
                    : "text-muted-foreground"
                }`}
                data-testid={`button-horizon-${horizon.toLowerCase()}`}
              >
                {horizon}
              </button>
            ))}
          </div>
        </div>
      </div>
    </SessionLayout>
  );
}
