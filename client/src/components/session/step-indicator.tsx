interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
}

export function StepIndicator({ currentStep, totalSteps }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-2" data-testid="step-indicator">
      {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
        <div
          key={step}
          className={`w-2 h-2 rounded-full transition-all duration-300 ${
            step === currentStep
              ? "bg-primary w-6"
              : step < currentStep
              ? "bg-primary/60"
              : "bg-muted"
          }`}
          data-testid={`step-dot-${step}`}
        />
      ))}
      <span className="ml-3 text-sm text-muted-foreground font-medium">
        {currentStep}/{totalSteps}
      </span>
    </div>
  );
}
