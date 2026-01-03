import { useSession } from "@/lib/session-context";
import { StepIntention } from "./step-intention";
import { StepNeedReframe } from "./step-need-reframe";
import { StepScene } from "./step-scene";
import { StepFeeling } from "./step-feeling";
import { StepStatement } from "./step-statement";
import { StepAnchor } from "./step-anchor";
import { StepTimer } from "./step-timer";
import { StepRelease } from "./step-release";
import { StepReview } from "./step-review";
import { StepPracticeSetup } from "./step-practice-setup";
import { StepExercise } from "./step-exercise";

interface SessionFlowProps {
  onComplete: (saveToLibrary: boolean) => void;
  onExit: () => void;
  isSubmitting: boolean;
}

export function SessionFlow({ onComplete, onExit, isSubmitting }: SessionFlowProps) {
  const { currentStep, setCurrentStep, sessionMode } = useSession();

  const goNext = () => setCurrentStep(currentStep + 1);
  const goBack = () => setCurrentStep(currentStep - 1);

  if (sessionMode === "review") {
    switch (currentStep) {
      case 1:
        return <StepReview onNext={goNext} onExit={onExit} />;
      case 2:
        return <StepPracticeSetup onBack={goBack} onNext={goNext} onExit={onExit} />;
      case 3:
        return <StepExercise onBack={goBack} onNext={goNext} onExit={onExit} />;
      case 4:
        return <StepTimer onBack={goBack} onNext={goNext} onExit={onExit} />;
      case 5:
        return <StepRelease onBack={goBack} onComplete={onComplete} onExit={onExit} isSubmitting={isSubmitting} />;
      default:
        return null;
    }
  }

  switch (currentStep) {
    case 1:
      return <StepIntention onNext={goNext} onExit={onExit} />;
    case 2:
      return <StepNeedReframe onBack={goBack} onNext={goNext} onExit={onExit} />;
    case 3:
      return <StepScene onBack={goBack} onNext={goNext} onExit={onExit} />;
    case 4:
      return <StepFeeling onBack={goBack} onNext={goNext} onExit={onExit} />;
    case 5:
      return <StepStatement onBack={goBack} onNext={goNext} onExit={onExit} />;
    case 6:
      return <StepAnchor onBack={goBack} onNext={goNext} onExit={onExit} />;
    case 7:
      return <StepTimer onBack={goBack} onNext={goNext} onExit={onExit} />;
    case 8:
      return <StepRelease onBack={goBack} onComplete={onComplete} onExit={onExit} isSubmitting={isSubmitting} />;
    default:
      return null;
  }
}
