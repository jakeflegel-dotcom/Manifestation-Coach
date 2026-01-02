import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";
import { 
  bodySensations, 
  bodyReleases, 
  identityShifts,
  type BodySensation,
  type BodyRelease,
  type IdentityShift
} from "@shared/schema";
import { ArrowRight, Heart, Brain, User, Sparkles, AlertCircle } from "lucide-react";

interface StepNeedReframeProps {
  onBack: () => void;
  onNext: () => void;
  onExit: () => void;
}

type Phase = "intro" | "problem" | "consequence" | "body" | "identity" | "statement";

export function StepNeedReframe({ onBack, onNext, onExit }: StepNeedReframeProps) {
  const { sessionData, updateSession } = useSession();
  const [phase, setPhase] = useState<Phase>("intro");

  const generateNeedStatement = () => {
    const identity = sessionData.identityShift || "my true self";
    const coreNeed = sessionData.problemDisappears || sessionData.title;
    return `I need ${coreNeed.toLowerCase()} in order to function as ${identity.toLowerCase()}.`;
  };

  // INTRO PHASE - Explain the difference
  if (phase === "intro") {
    return (
      <SessionLayout
        currentStep={2}
        totalSteps={7}
        title="Want or Need?"
        prompt="Let's discover if this is actually a deeper need."
        onBack={onBack}
        onNext={onNext}
        onExit={onExit}
        nextDisabled={true}
      >
        <div className="space-y-6">
          <div className="p-5 bg-card border border-border rounded-xl">
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              Manifestations work faster when your body cooperates. Your body cooperates with <span className="text-foreground font-medium">needs</span>, not just wants.
            </p>
            <p className="text-sm font-medium text-center py-3 border-t border-border">
              "Needs manifest because the body cooperates.<br/>
              Wants stall when the body doesn't believe them."
            </p>
          </div>

          <div className="grid gap-3">
            <div className="p-4 bg-muted/50 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                  <span className="text-xs">1</span>
                </div>
                <p className="text-sm font-medium">What problem disappears?</p>
              </div>
              <p className="text-xs text-muted-foreground ml-8">Shift from fantasy to necessity</p>
            </div>

            <div className="p-4 bg-muted/50 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                  <span className="text-xs">2</span>
                </div>
                <p className="text-sm font-medium">What gets harder without it?</p>
              </div>
              <p className="text-xs text-muted-foreground ml-8">Honest awareness, not fear</p>
            </div>

            <div className="p-4 bg-muted/50 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                  <span className="text-xs">3</span>
                </div>
                <p className="text-sm font-medium">Where is it in your body?</p>
              </div>
              <p className="text-xs text-muted-foreground ml-8">Connect to your nervous system</p>
            </div>

            <div className="p-4 bg-muted/50 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                  <span className="text-xs">4</span>
                </div>
                <p className="text-sm font-medium">Who do you become?</p>
              </div>
              <p className="text-xs text-muted-foreground ml-8">Lock it into your identity</p>
            </div>
          </div>

          <Button
            className="w-full h-14 rounded-2xl text-lg gap-2"
            onClick={() => setPhase("problem")}
            data-testid="button-start-reframe"
          >
            <Brain className="w-5 h-5" />
            Begin Reframe
          </Button>
        </div>
      </SessionLayout>
    );
  }

  // PROBLEM PHASE - What problem disappears?
  if (phase === "problem") {
    return (
      <SessionLayout
        currentStep={2}
        totalSteps={7}
        title="What Problem Disappears?"
        prompt={`If "${sessionData.title}" were already true...`}
        onBack={() => setPhase("intro")}
        onNext={onNext}
        onExit={onExit}
        nextDisabled={true}
      >
        <div className="space-y-6">
          <div className="p-4 bg-primary/10 rounded-xl border border-primary/20">
            <div className="flex items-center gap-2 mb-2">
              <Brain className="w-4 h-4 text-primary" />
              <p className="text-sm font-medium">Cognitive Shift</p>
            </div>
            <p className="text-xs text-muted-foreground">
              We're moving from fantasy to necessity. What relief does this bring?
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-base font-medium">
              What problem in your life would stop existing?
            </p>
            <Textarea
              value={sessionData.problemDisappears}
              onChange={(e) => updateSession({ problemDisappears: e.target.value })}
              placeholder="e.g., constant stress about bills, feeling stuck in my body, uncertainty about the future..."
              className="min-h-[120px] rounded-xl text-base"
              data-testid="input-problem-disappears"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {["Relief from stress", "More freedom", "Safety and security", "Confidence in myself", "Trust in my path", "Energy and vitality"].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => updateSession({ problemDisappears: suggestion })}
                className={`p-3 rounded-xl text-sm text-left transition-all ${
                  sessionData.problemDisappears === suggestion
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover-elevate"
                }`}
                data-testid={`button-suggestion-${suggestion.replace(/\s+/g, '-').toLowerCase()}`}
              >
                {suggestion}
              </button>
            ))}
          </div>

          <Button
            className="w-full h-14 rounded-2xl text-lg gap-2"
            onClick={() => setPhase("consequence")}
            disabled={!sessionData.problemDisappears}
            data-testid="button-next-consequence"
          >
            Continue
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </SessionLayout>
    );
  }

  // CONSEQUENCE PHASE - What gets harder?
  if (phase === "consequence") {
    return (
      <SessionLayout
        currentStep={2}
        totalSteps={7}
        title="Honest Awareness"
        prompt="Not fear. Just truth about the trajectory."
        onBack={() => setPhase("problem")}
        onNext={onNext}
        onExit={onExit}
        nextDisabled={true}
      >
        <div className="space-y-6">
          <div className="p-4 bg-muted/50 rounded-xl border border-border">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-muted-foreground" />
              <p className="text-sm font-medium">Reality Check</p>
            </div>
            <p className="text-xs text-muted-foreground">
              No catastrophizing. No drama. Just honest trajectory.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-base font-medium">
              If this doesn't change in the next 6-12 months, what becomes harder?
            </p>
            <Textarea
              value={sessionData.consequenceIfNot}
              onChange={(e) => updateSession({ consequenceIfNot: e.target.value })}
              placeholder="e.g., more stress accumulates, less freedom to choose, health keeps declining..."
              className="min-h-[100px] rounded-xl text-base"
              data-testid="input-consequence"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {["More stress", "Less freedom", "Opportunities pass", "Health declines", "Relationships strain", "Dreams fade"].map((consequence) => (
              <button
                key={consequence}
                onClick={() => updateSession({ consequenceIfNot: consequence })}
                className={`p-3 rounded-xl text-sm text-left transition-all ${
                  sessionData.consequenceIfNot === consequence
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover-elevate"
                }`}
                data-testid={`button-consequence-${consequence.replace(/\s+/g, '-').toLowerCase()}`}
              >
                {consequence}
              </button>
            ))}
          </div>

          <p className="text-center text-sm text-muted-foreground italic">
            Now your subconscious says: "Oh. This matters."
          </p>

          <Button
            className="w-full h-14 rounded-2xl text-lg gap-2"
            onClick={() => setPhase("body")}
            disabled={!sessionData.consequenceIfNot}
            data-testid="button-next-body"
          >
            Continue
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </SessionLayout>
    );
  }

  // BODY PHASE - Where do you feel it?
  if (phase === "body") {
    return (
      <SessionLayout
        currentStep={2}
        totalSteps={7}
        title="Body Connection"
        prompt="This is where the want becomes a need."
        onBack={() => setPhase("consequence")}
        onNext={onNext}
        onExit={onExit}
        nextDisabled={true}
      >
        <div className="space-y-6">
          <div className="p-4 bg-accent/10 rounded-xl border border-accent/20">
            <div className="flex items-center gap-2 mb-2">
              <Heart className="w-4 h-4 text-accent-foreground" />
              <p className="text-sm font-medium">Critical Step</p>
            </div>
            <p className="text-xs text-muted-foreground">
              Moving the desire out of imagination and into the nervous system.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-base font-medium">
              Where do you feel this lack in your body right now?
            </p>
            <div className="grid grid-cols-2 gap-2">
              {bodySensations.map((sensation) => (
                <button
                  key={sensation}
                  onClick={() => updateSession({ bodySensation: sensation as BodySensation })}
                  className={`p-3 rounded-xl text-sm text-left transition-all ${
                    sessionData.bodySensation === sensation
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover-elevate"
                  }`}
                  data-testid={`button-sensation-${sensation.replace(/\s+/g, '-').toLowerCase()}`}
                >
                  {sensation}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-base font-medium">
              When this is resolved, what changes in your body first?
            </p>
            <div className="grid grid-cols-2 gap-2">
              {bodyReleases.map((release) => (
                <button
                  key={release}
                  onClick={() => updateSession({ bodyRelease: release as BodyRelease })}
                  className={`p-3 rounded-xl text-sm text-left transition-all ${
                    sessionData.bodyRelease === release
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover-elevate"
                  }`}
                  data-testid={`button-release-${release.replace(/\s+/g, '-').toLowerCase()}`}
                >
                  {release}
                </button>
              ))}
            </div>
          </div>

          <Button
            className="w-full h-14 rounded-2xl text-lg gap-2"
            onClick={() => setPhase("identity")}
            disabled={!sessionData.bodySensation || !sessionData.bodyRelease}
            data-testid="button-next-identity"
          >
            Continue
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </SessionLayout>
    );
  }

  // IDENTITY PHASE - Who do you become?
  if (phase === "identity") {
    return (
      <SessionLayout
        currentStep={2}
        totalSteps={7}
        title="Identity Lock-In"
        prompt="Needs are identity-linked. Wants are optional."
        onBack={() => setPhase("body")}
        onNext={onNext}
        onExit={onExit}
        nextDisabled={true}
      >
        <div className="space-y-6">
          <div className="p-4 bg-primary/10 rounded-xl border border-primary/20">
            <div className="flex items-center gap-2 mb-2">
              <User className="w-4 h-4 text-primary" />
              <p className="text-sm font-medium">Identity Shift</p>
            </div>
            <p className="text-xs text-muted-foreground">
              This becomes who you ARE, not just what you want.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-base font-medium">
              Who do you become when this is handled?
            </p>
            <div className="grid grid-cols-2 gap-2">
              {identityShifts.map((identity) => (
                <button
                  key={identity}
                  onClick={() => updateSession({ identityShift: identity as IdentityShift })}
                  className={`p-4 rounded-xl text-sm text-left transition-all ${
                    sessionData.identityShift === identity
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover-elevate"
                  }`}
                  data-testid={`button-identity-${identity.replace(/\s+/g, '-').toLowerCase()}`}
                >
                  {identity}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 border border-border rounded-xl bg-card/50 text-center">
            <p className="text-sm font-medium">
              This is not extra. This is who you are meant to function as.
            </p>
          </div>

          <Button
            className="w-full h-14 rounded-2xl text-lg gap-2"
            onClick={() => {
              const statement = generateNeedStatement();
              updateSession({ 
                needStatement: statement,
                needWant: "need",
                anchorPhrase: statement
              });
              setPhase("statement");
            }}
            disabled={!sessionData.identityShift}
            data-testid="button-next-statement"
          >
            Generate Need Statement
            <Sparkles className="w-5 h-5" />
          </Button>
        </div>
      </SessionLayout>
    );
  }

  // STATEMENT PHASE - Final need statement
  return (
    <SessionLayout
      currentStep={2}
      totalSteps={7}
      title="Your Need Statement"
      prompt="This becomes your anchor, not the original want."
      onBack={() => setPhase("identity")}
      onNext={onNext}
      onExit={onExit}
      nextDisabled={false}
      nextLabel="Continue to Scene"
    >
      <div className="space-y-6">
        <div className="p-6 bg-card border border-border rounded-2xl">
          <p className="font-serif text-xl text-center leading-relaxed" data-testid="text-need-statement">
            "{sessionData.needStatement}"
          </p>
        </div>

        <div className="p-4 bg-primary/10 rounded-xl border border-primary/20">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <p className="text-sm font-medium">Transformed from Want to Need</p>
          </div>
          <div className="text-xs text-muted-foreground space-y-1">
            <p><span className="font-medium">Body sensation:</span> {sessionData.bodySensation}</p>
            <p><span className="font-medium">Body release:</span> {sessionData.bodyRelease}</p>
            <p><span className="font-medium">Identity:</span> {sessionData.identityShift}</p>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium">Final instruction:</p>
          <div className="p-4 border border-border rounded-xl bg-card/50">
            <p className="text-sm text-muted-foreground text-center italic">
              Notice the <span className="text-foreground font-medium">relief</span> of this already being handled.<br/>
              Not excitement. Not hype.<br/>
              <span className="text-foreground font-medium">Relief. Safety. Settling.</span>
            </p>
          </div>
          <p className="text-xs text-center text-muted-foreground">
            That's why needs manifest faster.
          </p>
        </div>
      </div>
    </SessionLayout>
  );
}
