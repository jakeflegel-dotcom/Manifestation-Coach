import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";
import { categories, timeHorizons, type Category, type TimeHorizon } from "@shared/schema";
import { ArrowLeft, Pencil, RefreshCw, DollarSign, Heart, Users, Briefcase, Shield, Leaf, Target, Palette, Sparkles, Bird, Check } from "lucide-react";

// All manifestation ideas organized by category - NLP-style present tense
const manifestationIdeas: Record<string, string[]> = {
  "Money/Income": [
    "I naturally attract wealth and abundance",
    "Money flows to me easily and consistently",
    "I am building lasting financial wealth",
    "I receive unexpected income regularly",
    "I am creating generational prosperity",
    "My investments grow and multiply",
    "My business thrives and expands",
    "I am paid abundantly for my value",
    "I enjoy complete financial security",
    "Wealth comes to me effortlessly",
    "I think and act like a wealthy person",
    "Prosperity is my natural state",
    "I always have more than enough",
    "Opportunities for income find me easily",
    "I am financially sovereign and secure",
  ],
  "Health": [
    "My body radiates perfect health",
    "I feel calm and centered always",
    "My body is strong and capable",
    "I am whole and healed completely",
    "I feel peaceful and at ease",
    "I sleep deeply and wake refreshed",
    "My body moves with ease and grace",
    "My body feels comfortable and relaxed",
    "I have abundant energy every day",
    "My mind is clear and focused",
    "I glow with vibrant wellness",
    "I rest deeply and recover fully",
    "My immune system is powerful",
    "My body functions in perfect harmony",
    "I heal quickly and completely",
  ],
  "Relationships": [
    "I am deeply loved and supported",
    "My family connections grow stronger",
    "My perfect partner is finding me now",
    "I attract loyal, caring friends",
    "My partnership is harmonious and joyful",
    "Love and passion fill my relationship",
    "I communicate my needs with ease",
    "People are drawn to my authentic self",
    "I give and receive love freely",
    "My ideal partner recognizes me",
    "I experience deep intimacy and trust",
    "Kindred spirits find their way to me",
    "My family relationships thrive",
    "I belong to a loving community",
    "I am surrounded by unconditional love",
  ],
  "Career": [
    "My dream career is unfolding now",
    "My business grows and succeeds",
    "I am advancing into leadership",
    "My creations reach the right people",
    "My talents are recognized and valued",
    "I enjoy balance in work and life",
    "Ideal clients seek me out",
    "The right mentors appear for me",
    "I am working in my dream role",
    "I am becoming a respected leader",
    "I have creative freedom in my work",
    "My work is meaningful and fulfilling",
    "My personal brand is growing",
    "I collaborate with inspiring people",
    "My work creates lasting positive impact",
  ],
  "Confidence": [
    "I trust myself completely",
    "I express myself authentically",
    "I speak my truth with ease",
    "I am comfortable being myself",
    "I radiate quiet confidence",
    "I pursue my dreams boldly",
    "I stand tall in any situation",
    "My inner knowing guides me well",
    "I embrace all that makes me unique",
    "I make decisions with confidence",
    "I am at ease in social situations",
    "My presence naturally draws people in",
    "I believe in my abilities fully",
    "I know my worth deeply",
    "I welcome challenges as growth",
  ],
  "Inner Peace": [
    "I am calm in every moment",
    "Peace lives within me always",
    "I trust that all is well",
    "I am fully present right now",
    "Serenity fills my daily life",
    "My mind is clear and still",
    "I am emotionally balanced and stable",
    "I accept life as it unfolds",
    "I trust the timing of my life",
    "I flow with life effortlessly",
    "I rest in quiet confidence",
    "My thoughts are clear and focused",
    "I appreciate my own journey",
    "I carry peace wherever I go",
    "I feel content in this moment",
  ],
  "Purpose": [
    "I am living my true purpose",
    "My life mission is crystal clear",
    "I am aligned with my calling",
    "I make a meaningful difference",
    "I know and use my unique gifts",
    "I live each day with intention",
    "I fulfill what I came here to do",
    "I am creating a meaningful legacy",
    "I serve others with joy",
    "I express my highest potential",
    "I contribute to something greater",
    "I find meaning in everything",
    "I wake up excited for each day",
    "I am doing what I was born to do",
    "I live in alignment with my values",
  ],
  "Creativity": [
    "Creative ideas flow through me",
    "I express myself artistically",
    "My creative projects complete themselves",
    "Inspiration comes to me abundantly",
    "My creative energy flows freely",
    "I am mastering my craft",
    "I share my art with the world",
    "My creative confidence grows daily",
    "I think in innovative ways",
    "My unique vision comes to life",
    "My art is recognized and celebrated",
    "I create from a place of joy",
    "I am building something beautiful",
    "I take inspired action daily",
    "My creative genius expresses fully",
  ],
  "Abundance": [
    "Abundance fills every area of my life",
    "I receive good things with open arms",
    "I notice blessings everywhere",
    "I always have more than enough",
    "I give generously and receive generously",
    "Life supports me completely",
    "Opportunities flow to me naturally",
    "Everything works out in my favor",
    "The universe supports my dreams",
    "My blessings multiply daily",
    "I am open to infinite possibilities",
    "Good fortune follows me always",
    "My life expands in wonderful ways",
    "I welcome all good things",
    "Prosperity is my natural state",
  ],
  "Freedom": [
    "I am completely free to be myself",
    "I have full financial sovereignty",
    "I choose empowering beliefs easily",
    "I live life entirely on my terms",
    "I am creating my fresh new story",
    "I work from anywhere I choose",
    "My emotions flow and release easily",
    "I express my true self freely",
    "I move through life with courage",
    "I am sovereign and empowered",
    "I honor my own path",
    "I have abundant time and flexibility",
    "I create my own reality",
    "I am writing a new chapter",
    "I live without limitations",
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
    updateSession({ title: idea, manifestationStatement: idea });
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
        totalSteps={7}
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
        totalSteps={7}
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
              placeholder="E.g., I naturally attract wealth..."
              value={sessionData.title}
              onChange={(e) => updateSession({ title: e.target.value, manifestationStatement: e.target.value })}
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
      totalSteps={7}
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
