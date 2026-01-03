import { type ReactNode, useRef, useEffect } from "react";
import { ArrowLeft, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StepIndicator } from "./step-indicator";
import { useTheme } from "@/lib/theme";

interface SessionLayoutProps {
  currentStep: number;
  totalSteps: number;
  title: string;
  prompt: string;
  children: ReactNode;
  onBack?: () => void;
  onNext: () => void;
  onExit: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  hideNext?: boolean;
}

export function SessionLayout({
  currentStep,
  totalSteps,
  title,
  prompt,
  children,
  onBack,
  onNext,
  onExit,
  nextLabel = "Continue",
  nextDisabled = false,
  hideNext = false,
}: SessionLayoutProps) {
  const { mode } = useTheme();
  const transitionClass = mode === "Bedtime" ? "duration-300" : "duration-150";
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, behavior: "instant" });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [currentStep, title]);

  const handleNext = () => {
    mainRef.current?.scrollTo({ top: 0, behavior: "instant" });
    window.scrollTo({ top: 0, behavior: "instant" });
    onNext();
  };

  const handleBack = () => {
    mainRef.current?.scrollTo({ top: 0, behavior: "instant" });
    window.scrollTo({ top: 0, behavior: "instant" });
    onBack?.();
  };

  return (
    <div className={`min-h-screen flex flex-col bg-background transition-all ${transitionClass}`}>
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg px-4 py-3 border-b border-border/50">
        <div className="max-w-md mx-auto flex items-center justify-between gap-4">
          {onBack ? (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBack}
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
          ) : (
            <div className="w-9" />
          )}
          <StepIndicator currentStep={currentStep} totalSteps={totalSteps} />
          <Button
            variant="ghost"
            size="icon"
            onClick={onExit}
            data-testid="button-exit-session"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <main ref={mainRef} className="flex-1 px-4 py-6 overflow-auto">
        <div className="max-w-md mx-auto space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-medium text-foreground" data-testid="step-title">
              {title}
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed" data-testid="step-prompt">
              {prompt}
            </p>
          </div>
          {children}
        </div>
      </main>

      {!hideNext && (
        <footer className="sticky bottom-0 bg-background/80 backdrop-blur-lg border-t border-border/50 px-4 py-4">
          <div className="max-w-md mx-auto">
            <Button
              className="w-full h-14 text-sm font-semibold uppercase tracking-wide rounded-2xl"
              onClick={handleNext}
              disabled={nextDisabled}
              data-testid="button-next"
            >
              {nextLabel}
            </Button>
          </div>
        </footer>
      )}
    </div>
  );
}
