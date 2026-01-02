import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";
import { categories, timeHorizons, type Category, type TimeHorizon } from "@shared/schema";
import { ArrowLeft, Pencil, RefreshCw, DollarSign, Heart, Users, Briefcase, Shield, Leaf, Target, Palette, Sparkles, Bird, Check } from "lucide-react";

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
    "Abundance consciousness",
    "Wealthy mindset and habits",
    "Prosperity in all areas",
    "Money flowing to me easily",
    "Financial independence",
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
    "Radiant physical wellness",
    "Deep restorative rest",
    "Vibrant immune system",
    "Body in perfect harmony",
    "Natural healing activation",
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
    "Deeper intimacy and trust",
    "Attracting like-minded people",
    "Healing family relationships",
    "Building a supportive community",
    "Unconditional love in my life",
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
    "Creative freedom in my work",
    "Meaningful work that fulfills me",
    "Building my personal brand",
    "Collaborating with inspiring people",
    "Creating lasting impact through work",
  ],
  "Confidence": [
    "Unshakeable self-confidence",
    "Fearless authentic expression",
    "Speaking my truth with ease",
    "Comfortable in my own skin",
    "Radiant self-assurance",
    "Boldly pursuing my dreams",
    "Standing tall in any situation",
    "Trusting myself completely",
    "Embracing my unique gifts",
    "Confident decision making",
    "Social ease and comfort",
    "Magnetic personal presence",
    "Overcoming self-doubt",
    "Powerful sense of self-worth",
    "Fearless in the face of challenge",
  ],
  "Inner Peace": [
    "Deep inner calm always",
    "Peace that transcends circumstances",
    "Release of all worry",
    "Living in the present moment",
    "Serenity in daily life",
    "Freedom from negative thoughts",
    "Emotional balance and stability",
    "Acceptance of what is",
    "Letting go of control",
    "Trusting the flow of life",
    "Quiet confident stillness",
    "Mental clarity and focus",
    "Freedom from comparison",
    "Inner sanctuary of peace",
    "Contentment in every moment",
  ],
  "Purpose": [
    "Living my authentic purpose",
    "Clarity on my life mission",
    "Aligning with my true calling",
    "Making a meaningful difference",
    "Discovering my unique gifts",
    "Living with intention daily",
    "Fulfilling my soul's purpose",
    "Creating a legacy that matters",
    "Serving others joyfully",
    "Expressing my highest potential",
    "Contributing to something greater",
    "Finding meaning in everything",
    "Waking up excited for life",
    "Doing what I was born to do",
    "Living in alignment with values",
  ],
  "Creativity": [
    "Unlimited creative flow",
    "Breakthrough artistic expression",
    "Completing my creative project",
    "Ideas flowing abundantly",
    "Overcoming creative blocks",
    "Mastering my craft",
    "Sharing my art with the world",
    "Creative confidence blossoming",
    "Innovative thinking daily",
    "Expressing my unique vision",
    "Artistic recognition and success",
    "Creating from joy not fear",
    "Building something beautiful",
    "Inspired action every day",
    "Creative genius unleashed",
  ],
  "Abundance": [
    "Abundance in all areas of life",
    "Receiving with open arms",
    "Gratitude consciousness",
    "More than enough always",
    "Generous and receiving generously",
    "Life supporting me fully",
    "Opportunities flowing to me",
    "Everything working out perfectly",
    "Universe conspiring in my favor",
    "Blessings multiplying daily",
    "Open to infinite possibilities",
    "Attracting good fortune",
    "Living an expansive life",
    "Welcoming all good things",
    "Prosperity consciousness",
  ],
  "Freedom": [
    "Complete personal freedom",
    "Financial independence",
    "Freedom from limiting beliefs",
    "Living life on my terms",
    "Breaking free from the past",
    "Location independence",
    "Emotional freedom",
    "Freedom to be myself",
    "Liberation from fear",
    "Sovereign and empowered",
    "Free from others' expectations",
    "Time freedom and flexibility",
    "Freedom to create my reality",
    "Unchained from old patterns",
    "Living an unrestricted life",
  ],
};

const categoryIcons: Record<string, typeof DollarSign> = {
  "Money/Income": DollarSign,
  "Health": Heart,
  "Relationships": Users,
  "Career": Briefcase,
  "Confidence": Shield,
  "Inner Peace": Leaf,
  "Purpose": Target,
  "Creativity": Palette,
  "Abundance": Sparkles,
  "Freedom": Bird,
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
    updateSession({ title: "", category: "Abundance" });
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
        totalSteps={8}
        title="Intention"
        prompt="What area of your life do you want to transform?"
        onNext={onNext}
        onExit={onExit}
        hideNext={true}
      >
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground text-center mb-2">
            Choose a category to see powerful manifestation ideas
          </p>
          
          <div className="grid grid-cols-2 gap-3">
            {categories.map((cat) => {
              const Icon = categoryIcons[cat] || Sparkles;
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
        totalSteps={8}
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

          <div className="p-4 bg-primary/10 rounded-xl border border-primary/20 space-y-3">
            <p className="text-lg font-semibold text-center">
              This is a NEED, not just a want
            </p>
            <p className="text-sm text-muted-foreground text-center">
              Wants are nice to have. Needs activate your nervous system.
            </p>
            <Button
              variant={sessionData.needWant === "need" ? "default" : "outline"}
              className="w-full h-12 text-base gap-2"
              onClick={() => updateSession({ needWant: sessionData.needWant === "need" ? "want" : "need" })}
              data-testid="button-confirm-need"
            >
              {sessionData.needWant === "need" ? (
                <>
                  <Check className="w-5 h-5" />
                  Yes, I NEED this
                </>
              ) : (
                "Tap to confirm: I NEED this"
              )}
            </Button>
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
      totalSteps={8}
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

        <button
          onClick={handleCustomMode}
          className="w-full p-4 border-2 border-primary/50 rounded-xl bg-primary/5 flex items-center gap-3 transition-all hover-elevate"
          data-testid="button-write-custom"
        >
          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
            <Pencil className="w-5 h-5 text-primary" />
          </div>
          <div className="text-left">
            <p className="font-medium text-foreground">Write Your Own</p>
            <p className="text-sm text-muted-foreground">Your words carry the most power</p>
          </div>
        </button>

        <div className="relative my-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-background px-3 text-muted-foreground">or choose from these</span>
          </div>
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

        {sessionData.title && (
          <div className="pt-2 space-y-4">
            <div className="p-4 bg-primary/10 rounded-xl border border-primary/20 space-y-3">
              <p className="text-lg font-semibold text-center">
                This is a NEED, not just a want
              </p>
              <p className="text-sm text-muted-foreground text-center">
                Wants are nice to have. Needs activate your nervous system.
              </p>
              <Button
                variant={sessionData.needWant === "need" ? "default" : "outline"}
                className="w-full h-12 text-base gap-2"
                onClick={() => updateSession({ needWant: sessionData.needWant === "need" ? "want" : "need" })}
                data-testid="button-confirm-need-list"
              >
                {sessionData.needWant === "need" ? (
                  <>
                    <Check className="w-5 h-5" />
                    Yes, I NEED this
                  </>
                ) : (
                  "Tap to confirm: I NEED this"
                )}
              </Button>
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
