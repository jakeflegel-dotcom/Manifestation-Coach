import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";
import { Check, Sparkles, PenLine, Loader2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";

interface StepStatementProps {
  onBack: () => void;
  onNext: () => void;
  onExit: () => void;
}

function generateFallbackStatements(
  baseTitle: string,
  feelingTags: string[]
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
  
  const [statementOptions, setStatementOptions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [interpretation, setInterpretation] = useState("");

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customStatement, setCustomStatement] = useState("");

  useEffect(() => {
    async function generateStatements() {
      setIsLoading(true);
      try {
        const response = await apiRequest("POST", "/api/generate-statements", {
          intention: sessionData.title,
          feelings: sessionData.feelingTags,
          scene: sessionData.sceneText,
          category: sessionData.category,
          needStatement: sessionData.needStatement,
        });
        
        const data = await response.json();
        
        if (data.statements && Array.isArray(data.statements)) {
          setStatementOptions(data.statements);
          if (data.interpretation) {
            setInterpretation(data.interpretation);
          }
        } else {
          setStatementOptions(generateFallbackStatements(sessionData.title, sessionData.feelingTags));
        }
      } catch (error) {
        console.error("Failed to generate statements:", error);
        setStatementOptions(generateFallbackStatements(sessionData.title, sessionData.feelingTags));
      } finally {
        setIsLoading(false);
      }
    }

    if (sessionData.manifestationStatement) {
      setStatementOptions([sessionData.manifestationStatement]);
      setSelectedIndex(0);
      setIsLoading(false);
    } else {
      generateStatements();
    }
  }, []);

  useEffect(() => {
    if (sessionData.manifestationStatement) {
      const idx = statementOptions.findIndex(s => s === sessionData.manifestationStatement);
      if (idx >= 0 && selectedIndex === null) {
        setSelectedIndex(idx);
      } else if (idx < 0 && sessionData.manifestationStatement && selectedIndex === null) {
        setCustomStatement(sessionData.manifestationStatement);
        setSelectedIndex(-1);
      }
    }
  }, [sessionData.manifestationStatement, statementOptions, selectedIndex]);

  const handleSelect = (index: number) => {
    setSelectedIndex(index);
    updateSession({ manifestationStatement: statementOptions[index] });
    setShowConfirmation(true);
  };

  const handleCustomSelect = () => {
    setShowCustomInput(true);
  };

  const handleCustomConfirm = () => {
    if (customStatement.trim()) {
      let statement = customStatement.trim();
      if (!statement.endsWith('.')) statement += '.';
      updateSession({ manifestationStatement: statement });
      setSelectedIndex(-1);
      setShowCustomInput(false);
      setShowConfirmation(true);
    }
  };

  const handleConfirmTap = () => {
    onNext();
  };

  const canContinue = selectedIndex !== null || customStatement.trim().length > 0;

  const displayStatement = selectedIndex === -1 
    ? customStatement 
    : (selectedIndex !== null ? statementOptions[selectedIndex] : "");

  if (showConfirmation && (selectedIndex !== null || customStatement.trim())) {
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
              "{displayStatement}"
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

  if (showCustomInput) {
    return (
      <SessionLayout
        currentStep={5}
        totalSteps={8}
        title="Write Your Truth"
        prompt="Speak your manifestation in present tense, as if it's already real."
        onBack={() => setShowCustomInput(false)}
        onNext={handleCustomConfirm}
        onExit={onExit}
        nextDisabled={!customStatement.trim()}
        hideNext={true}
      >
        <div className="space-y-6">
          <div className="p-4 border border-border rounded-xl bg-card/50">
            <p className="text-sm text-muted-foreground mb-2">
              Write it as though you're already living it:
            </p>
            <p className="text-xs text-muted-foreground italic">
              "I am..." / "I have..." / "I experience..."
            </p>
          </div>
          
          <Textarea
            value={customStatement}
            onChange={(e) => setCustomStatement(e.target.value)}
            placeholder="I am grateful that..."
            className="min-h-[120px] text-lg"
            data-testid="input-custom-statement"
          />
          
          <Button
            onClick={handleCustomConfirm}
            disabled={!customStatement.trim()}
            className="w-full py-6"
            size="lg"
            data-testid="button-confirm-custom"
          >
            This is My Truth
          </Button>
        </div>
      </SessionLayout>
    );
  }

  return (
    <SessionLayout
      currentStep={5}
      totalSteps={8}
      title="Choose Your Statement"
      prompt={isLoading ? "Creating personalized statements from your inputs..." : "Select the manifestation statement that feels most true to you right now."}
      onBack={onBack}
      onNext={onNext}
      onExit={onExit}
      nextDisabled={!canContinue}
    >
      <div className="space-y-4">
        <Card
          className="cursor-pointer transition-all border-2 border-primary/50 bg-primary/5 hover-elevate"
          onClick={handleCustomSelect}
          data-testid="card-statement-custom"
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <PenLine className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">Write Your Own</p>
                <p className="text-sm text-muted-foreground">Your words carry the most power</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-background px-3 text-muted-foreground">or choose from these</span>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground text-center">
              Understanding your inputs and crafting personalized statements...
            </p>
          </div>
        ) : (
          <>
            {interpretation && (
              <div className="p-3 bg-muted/50 rounded-lg mb-4">
                <p className="text-sm text-muted-foreground italic text-center">{interpretation}</p>
              </div>
            )}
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
          </>
        )}
      </div>
    </SessionLayout>
  );
}
