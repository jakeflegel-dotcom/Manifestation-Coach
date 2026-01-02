import { useState, useMemo, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";
import { Check, Sparkles } from "lucide-react";

interface StepStatementProps {
  onBack: () => void;
  onNext: () => void;
  onExit: () => void;
}

function generateStatementOptions(
  baseTitle: string,
  feelingTags: string[],
  category: string
): string[] {
  const feelings = feelingTags.length > 0 ? feelingTags : ["grateful", "peaceful"];
  const primaryFeeling = feelings[0]?.toLowerCase() || "grateful";
  const secondaryFeeling = feelings[1]?.toLowerCase() || primaryFeeling;
  
  const templates = [
    `I am ${primaryFeeling} that ${baseTitle.toLowerCase()}`,
    `I experience ${baseTitle.toLowerCase()} and I feel ${primaryFeeling}`,
    `${baseTitle} is my reality now, and I feel deeply ${secondaryFeeling}`,
    `I am living the truth that ${baseTitle.toLowerCase()}, feeling completely ${primaryFeeling}`,
  ];
  
  return templates.map(t => {
    if (!t.endsWith('.')) return t + '.';
    return t;
  });
}

export function StepStatement({ onBack, onNext, onExit }: StepStatementProps) {
  const { sessionData, updateSession } = useSession();
  
  const statementOptions = useMemo(() => {
    return generateStatementOptions(
      sessionData.title,
      sessionData.feelingTags,
      sessionData.category
    );
  }, [sessionData.title, sessionData.feelingTags, sessionData.category]);

  const findExistingIndex = () => {
    if (sessionData.manifestationStatement) {
      const idx = statementOptions.findIndex(s => s === sessionData.manifestationStatement);
      return idx >= 0 ? idx : null;
    }
    return null;
  };

  const [selectedIndex, setSelectedIndex] = useState<number | null>(findExistingIndex);
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    if (sessionData.manifestationStatement) {
      const idx = statementOptions.findIndex(s => s === sessionData.manifestationStatement);
      if (idx >= 0 && selectedIndex === null) {
        setSelectedIndex(idx);
      }
    } else if (selectedIndex === null && statementOptions.length > 0) {
      setSelectedIndex(0);
      updateSession({ manifestationStatement: statementOptions[0] });
    }
  }, [sessionData.manifestationStatement, statementOptions, selectedIndex, updateSession]);

  const handleSelect = (index: number) => {
    setSelectedIndex(index);
    updateSession({ manifestationStatement: statementOptions[index] });
    setShowConfirmation(true);
  };

  const handleConfirmTap = () => {
    onNext();
  };

  const canContinue = selectedIndex !== null;

  if (showConfirmation && selectedIndex !== null) {
    return (
      <SessionLayout
        currentStep={5}
        totalSteps={8}
        title="Seal Your Truth"
        prompt=""
        onBack={() => setShowConfirmation(false)}
        onNext={onNext}
        onExit={onExit}
        nextDisabled={false}
        hideNext={true}
      >
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
          <div className="mb-8">
            <Sparkles className="w-12 h-12 text-primary mx-auto mb-4 opacity-80" />
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
              As you read these words, notice how naturally this truth settles into your being...
            </p>
          </div>
          
          <div className="p-6 border-2 border-primary/30 rounded-xl bg-primary/5 mb-8 max-w-sm">
            <p className="text-xl font-medium leading-relaxed text-foreground">
              "{statementOptions[selectedIndex]}"
            </p>
          </div>
          
          <p className="text-sm text-muted-foreground mb-8 max-w-xs leading-relaxed">
            This statement is already becoming part of who you are. Every cell in your body is beginning to align with this reality.
          </p>
          
          <button
            onClick={handleConfirmTap}
            className="w-full max-w-xs py-6 px-8 rounded-xl bg-primary text-primary-foreground text-lg font-medium transition-all active:scale-[0.98] hover-elevate"
            data-testid="button-confirm-statement"
          >
            <span className="block text-lg mb-1">Tap to Accept This Truth</span>
            <span className="block text-sm opacity-80">I claim this as my reality</span>
          </button>
          
          <p className="text-xs text-muted-foreground mt-6 opacity-70">
            Take a breath. Feel it becoming real.
          </p>
        </div>
      </SessionLayout>
    );
  }

  return (
    <SessionLayout
      currentStep={5}
      totalSteps={8}
      title="Choose Your Statement"
      prompt="Select the manifestation statement that feels most true to you right now."
      onBack={onBack}
      onNext={onNext}
      onExit={onExit}
      nextDisabled={!canContinue}
    >
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground text-center mb-6">
          Based on what you're experiencing now, choose the statement that resonates:
        </p>
        
        {statementOptions.map((statement, index) => (
          <Card
            key={index}
            className={`cursor-pointer transition-all ${
              selectedIndex === index
                ? "border-primary border-2 bg-primary/5"
                : "hover-elevate"
            }`}
            onClick={() => handleSelect(index)}
            data-testid={`card-statement-${index}`}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                  selectedIndex === index
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-muted-foreground"
                }`}>
                  {selectedIndex === index && <Check className="w-4 h-4" />}
                </div>
                <p className="text-base leading-relaxed">
                  "{statement}"
                </p>
              </div>
            </CardContent>
          </Card>
        ))}

        <div className="p-4 border border-border rounded-xl bg-card/50 mt-6">
          <p className="text-sm text-muted-foreground text-center italic">
            Choose the statement that creates the strongest feeling of it already being true.
          </p>
        </div>
      </div>
    </SessionLayout>
  );
}
