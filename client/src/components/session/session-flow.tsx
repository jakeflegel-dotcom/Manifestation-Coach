import { useSession } from "@/lib/session-context";
import { StepIntention } from "./step-intention";
import { StepNeedReframe } from "./step-need-reframe";
import { StepScene } from "./step-scene";
import { StepFeeling } from "./step-feeling";
import { StepAnchor } from "./step-anchor";
import { StepTimer } from "./step-timer";
import { StepRelease } from "./step-release";

interface SessionFlowProps {
  voiceEnabled: boolean;
  onComplete: () => void;
  onExit: () => void;
  isSubmitting: boolean;
}

export function SessionFlow({ voiceEnabled, onComplete, onExit, isSubmitting }: SessionFlowProps) {
  const { currentStep, setCurrentStep } = useSession();

  const goNext = () => setCurrentStep(currentStep + 1);
  const goBack = () => setCurrentStep(currentStep - 1);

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
      return <StepAnchor onBack={goBack} onNext={goNext} onExit={onExit} voiceEnabled={voiceEnabled} />;
    case 6:
      return <StepTimer onBack={goBack} onNext={goNext} onExit={onExit} />;
    case 7:
      return <StepRelease onBack={goBack} onComplete={onComplete} onExit={onExit} isSubmitting={isSubmitting} />;
    default:
      return null;
  }
}
