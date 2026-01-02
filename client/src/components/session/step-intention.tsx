import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";
import { categories, timeHorizons, type Category, type TimeHorizon } from "@shared/schema";
import { ArrowLeft, Pencil, RefreshCw, DollarSign, Heart, Users, Briefcase, Zap, MoreHorizontal } from "lucide-react";

// All manifestation ideas organized by category
const manifestationIdeas: Record<string, string[]> = {
  "Money/Income": [
    "Financial abundance and wealth",
    "Debt-free life",
    "Multiple streams of passive income",
    "Unexpected financial windfalls",
    "Building generational wealth",
    "Thriving investment portfolio",
    "Lucrative business success",
    "Salary increase or raise",
    "Financial security and freedom",
    "Attracting money effortlessly",
  ],
  "Health": [
    "Perfect health and vitality",
    "Inner peace and calm",
    "Strong and fit body",
    "Healing from past trauma",
    "Freedom from anxiety",
    "Restful and rejuvenating sleep",
    "Physical flexibility and strength",
    "Healing chronic pain",
    "Boundless energy every day",
    "Optimal mental clarity",
  ],
  "Relationships": [
    "Loving and supportive relationship",
    "Deep connection with family",
    "Finding my soulmate",
    "Attracting loyal friendships",
    "Harmonious partnership",
    "Rekindling romance",
    "Healthy boundaries with others",
    "Magnetic social presence",
    "Forgiveness and letting go",
    "Attracting my ideal partner",
  ],
  "Career": [
    "Dream career opportunity",
    "Successful business venture",
    "Promotion to leadership role",
    "Launching my own product",
    "Recognition for my talents",
    "Harmonious work-life balance",
    "Attracting my ideal clients",
    "Perfect mentor appearing",
    "Landing my dream job",
    "Becoming an industry leader",
  ],
  "Skill": [
    "Confident public speaking",
    "Mastering a new language",
    "Creative breakthrough",
    "Magnetic charisma and presence",
    "Completing my creative project",
    "Radiant confidence in social situations",
    "Mastering a musical instrument",
    "Becoming an excellent writer",
    "Athletic performance breakthrough",
    "Technical expertise mastery",
  ],
  "Other": [
    "Beautiful home in my dream location",
    "Travel adventures around the world",
    "Abundance mindset replacing scarcity",
    "Breakthrough in spiritual growth",
    "Living my authentic purpose",
    "Daily joy and fulfillment",
    "Attracting synchronicities",
    "Manifesting miracles",
    "Complete life transformation",
    "Living in alignment with my values",
  ],
};

const categoryIcons: Record<string, typeof DollarSign> = {
  "Money/Income": DollarSign,
  "Health": Heart,
  "Relationships": Users,
  "Career": Briefcase,
  "Skill": Zap,
  "Other": MoreHorizontal,
};

interface StepIntentionProps {
  onNext: () => void;
  onExit: () => void;
}

export function StepIntention({ onNext, onExit }: StepIntentionProps) {
  const { sessionData, updateSession } = useSession();
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [displayedIdeas, setDisplayedIdeas] = useState<string[]>([]);

  const isValid = sessionData.title.trim().length > 0;

  const handleCategorySelect = (cat: Category) => {
    setSelectedCategory(cat);
    setIsCustomMode(false);
    updateSession({ category: cat });
    setDisplayedIdeas(manifestationIdeas[cat] || []);
  };

  const handleCustomMode = () => {
    setSelectedCategory(null);
    setIsCustomMode(true);
    updateSession({ title: "", category: "Other" });
  };

  const handleBack = () => {
    setSelectedCategory(null);
    setIsCustomMode(false);
  };

  const selectIdea = (idea: string) => {
    updateSession({ title: idea });
  };

  const generateNewIdeas = () => {
    if (selectedCategory) {
      const allIdeas = manifestationIdeas[selectedCategory];
      const shuffled = [...allIdeas].sort(() => Math.random() - 0.5);
      setDisplayedIdeas(shuffled);
    }
  };

  // Category selection view
  if (!selectedCategory && !isCustomMode) {
    return (
      <SessionLayout
        currentStep={1}
        totalSteps={6}
        title="Intention"
        prompt="What area of your life do you want to transform?"
        onNext={onNext}
        onExit={onExit}
        nextDisabled={true}
      >
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground text-center mb-2">
            Choose a category to see powerful manifestation ideas
          </p>
          
          <div className="grid grid-cols-2 gap-3">
            {categories.map((cat) => {
              const Icon = categoryIcons[cat] || MoreHorizontal;
              return (
                <button
                  key={cat}
                  onClick={() => handleCategorySelect(cat as Category)}
                  className="flex flex-col items-center gap-2 p-5 rounded-xl bg-muted/50 border border-border/50 hover-elevate transition-all"
                  data-testid={`button-category-${cat.toLowerCase().replace(/\//g, "-")}`}
                >
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-sm font-medium">{cat}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-2">
            <button
              onClick={handleCustomMode}
              className="w-full flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-border hover-elevate transition-all"
              data-testid="button-custom-manifestation"
            >
              <Pencil className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">
                Write my own custom manifestation
              </span>
            </button>
          </div>
        </div>
      </SessionLayout>
    );
  }

  // Custom mode view
  if (isCustomMode) {
    return (
      <SessionLayout
        currentStep={1}
        totalSteps={6}
        title="Intention"
        prompt="Describe what you want to manifest"
        onNext={onNext}
        onExit={onExit}
        nextDisabled={!isValid}
      >
        <div className="space-y-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="gap-1 -ml-2"
            data-testid="button-back-categories"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to categories
          </Button>

          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-medium">
              Your manifestation
            </Label>
            <Input
              id="title"
              placeholder="E.g., Financial freedom, Perfect health..."
              value={sessionData.title}
              onChange={(e) => updateSession({ title: e.target.value })}
              className="h-14 rounded-xl text-base"
              autoFocus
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
                  data-testid={`button-cat-${cat.toLowerCase().replace(/\//g, "-")}`}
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

  // Category ideas view
  return (
    <SessionLayout
      currentStep={1}
      totalSteps={6}
      title="Intention"
      prompt={`Choose a ${selectedCategory} manifestation`}
      onNext={onNext}
      onExit={onExit}
      nextDisabled={!isValid}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            className="gap-1 -ml-2"
            data-testid="button-back-categories"
          >
            <ArrowLeft className="w-4 h-4" />
            Categories
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={generateNewIdeas}
            className="gap-1"
            data-testid="button-generate-ideas"
          >
            <RefreshCw className="w-3 h-3" />
            New Ideas
          </Button>
        </div>

        <div className="grid gap-2">
          {displayedIdeas.map((idea, i) => {
            const isSelected = sessionData.title === idea;
            return (
              <button
                key={i}
                onClick={() => selectIdea(idea)}
                className={`text-left p-4 rounded-xl transition-all ${
                  isSelected
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/50 border border-border/50 hover-elevate"
                }`}
                data-testid={`button-idea-${i}`}
              >
                <p className={`text-sm font-medium ${isSelected ? "" : ""}`}>{idea}</p>
              </button>
            );
          })}
        </div>

        <button
          onClick={handleCustomMode}
          className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-border hover-elevate"
          data-testid="button-write-custom"
        >
          <Pencil className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Write my own instead</span>
        </button>

        {sessionData.title && (
          <div className="pt-2 space-y-4">
            <div className="flex items-center justify-between py-3 border-t border-border">
              <Label htmlFor="need-want-list" className="text-sm font-medium">
                This is a need (not just a want)
              </Label>
              <Switch
                id="need-want-list"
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
        )}
      </div>
    </SessionLayout>
  );
}
