import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";
import { categories, timeHorizons, type Category, type TimeHorizon } from "@shared/schema";
import { Lightbulb, RefreshCw } from "lucide-react";

// 10 common manifestation examples
const commonExamples = [
  { title: "Financial abundance and wealth", category: "Money/Income" },
  { title: "Perfect health and vitality", category: "Health" },
  { title: "Loving and supportive relationship", category: "Relationships" },
  { title: "Dream career opportunity", category: "Career" },
  { title: "Debt-free life", category: "Money/Income" },
  { title: "Confident public speaking", category: "Skill" },
  { title: "Inner peace and calm", category: "Health" },
  { title: "Successful business venture", category: "Career" },
  { title: "Strong and fit body", category: "Health" },
  { title: "Deep connection with family", category: "Relationships" },
];

// Additional ideas that can be randomly selected
const additionalIdeas = [
  { title: "Multiple streams of passive income", category: "Money/Income" },
  { title: "Healing from past trauma", category: "Health" },
  { title: "Finding my soulmate", category: "Relationships" },
  { title: "Promotion to leadership role", category: "Career" },
  { title: "Mastering a new language", category: "Skill" },
  { title: "Beautiful home in my dream location", category: "Other" },
  { title: "Creative breakthrough and inspiration", category: "Skill" },
  { title: "Freedom from anxiety", category: "Health" },
  { title: "Attracting loyal friendships", category: "Relationships" },
  { title: "Launching my own product", category: "Career" },
  { title: "Restful and rejuvenating sleep", category: "Health" },
  { title: "Travel adventures around the world", category: "Other" },
  { title: "Abundance mindset replacing scarcity", category: "Other" },
  { title: "Recognition for my talents", category: "Career" },
  { title: "Physical flexibility and strength", category: "Health" },
  { title: "Harmonious work-life balance", category: "Career" },
  { title: "Unexpected financial windfalls", category: "Money/Income" },
  { title: "Magnetic charisma and presence", category: "Skill" },
  { title: "Healing chronic pain", category: "Health" },
  { title: "Building generational wealth", category: "Money/Income" },
  { title: "Completing my creative project", category: "Skill" },
  { title: "Attracting my ideal clients", category: "Career" },
  { title: "Radiant confidence in social situations", category: "Skill" },
  { title: "Perfect mentor appearing in my life", category: "Career" },
  { title: "Breakthrough in my spiritual growth", category: "Other" },
];

interface StepIntentionProps {
  onNext: () => void;
  onExit: () => void;
}

export function StepIntention({ onNext, onExit }: StepIntentionProps) {
  const { sessionData, updateSession } = useSession();
  const [showExamples, setShowExamples] = useState(false);
  const [displayedIdeas, setDisplayedIdeas] = useState(commonExamples);

  const isValid = sessionData.title.trim().length > 0;

  const selectExample = (example: { title: string; category: string }) => {
    updateSession({ 
      title: example.title, 
      category: example.category as Category 
    });
    setShowExamples(false);
  };

  const generateNewIdeas = () => {
    const shuffled = [...additionalIdeas].sort(() => Math.random() - 0.5);
    setDisplayedIdeas(shuffled.slice(0, 10));
  };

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
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="title" className="text-sm font-medium">
              Title
            </Label>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowExamples(!showExamples)}
              className="text-xs gap-1"
              data-testid="button-show-examples"
            >
              <Lightbulb className="w-3 h-3" />
              {showExamples ? "Hide ideas" : "Need ideas?"}
            </Button>
          </div>
          <Input
            id="title"
            placeholder="E.g., Financial abundance, Perfect health..."
            value={sessionData.title}
            onChange={(e) => updateSession({ title: e.target.value })}
            className="h-14 rounded-xl text-base"
            data-testid="input-title"
          />
        </div>

        {showExamples && (
          <div className="space-y-3 p-4 bg-muted/50 rounded-xl">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium">Popular manifestations</p>
              <Button
                variant="outline"
                size="sm"
                onClick={generateNewIdeas}
                className="text-xs gap-1"
                data-testid="button-generate-ideas"
              >
                <RefreshCw className="w-3 h-3" />
                New ideas
              </Button>
            </div>
            <div className="grid gap-2">
              {displayedIdeas.map((example, i) => (
                <button
                  key={i}
                  onClick={() => selectExample(example)}
                  className="text-left p-3 rounded-lg bg-background border border-border/50 hover-elevate transition-colors"
                  data-testid={`button-example-${i}`}
                >
                  <p className="text-sm font-medium">{example.title}</p>
                  <p className="text-xs text-muted-foreground">{example.category}</p>
                </button>
              ))}
            </div>
          </div>
        )}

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
