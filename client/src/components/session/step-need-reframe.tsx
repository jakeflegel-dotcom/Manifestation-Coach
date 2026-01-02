import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SessionLayout } from "./session-layout";
import { useSession } from "@/lib/session-context";
import { 
  problemDisappearsOptions,
  consequenceOptions,
  bodySensations, 
  bodyReleases, 
  identityShifts,
  wantNeedQuotes
} from "@shared/schema";
import { ArrowRight, Heart, Brain, User, Sparkles, AlertCircle, Check, Plus } from "lucide-react";

interface StepNeedReframeProps {
  onBack: () => void;
  onNext: () => void;
  onExit: () => void;
}

type Phase = "intro" | "problem" | "consequence" | "body" | "identity" | "statement";

function getRandomQuotes() {
  const allQuotes = [
    ...wantNeedQuotes.core,
    ...wantNeedQuotes.mindBody,
    ...wantNeedQuotes.short,
    ...wantNeedQuotes.identity
  ];
  const shuffled = [...allQuotes].sort(() => Math.random() - 0.5);
  return {
    intro: shuffled[0],
    problem: shuffled[1],
    consequence: shuffled[2],
    body: shuffled[3],
    identity: shuffled[4],
    statement: shuffled[5]
  };
}

export function StepNeedReframe({ onBack, onNext, onExit }: StepNeedReframeProps) {
  const { sessionData, updateSession } = useSession();
  const [phase, setPhase] = useState<Phase>("intro");
  
  const quotes = useMemo(() => getRandomQuotes(), []);

  const toggleArrayItem = (
    field: "problemDisappears" | "consequenceIfNot" | "bodySensations" | "bodyReleases" | "identityShifts",
    item: string
  ) => {
    const current = sessionData[field] as string[];
    if (current.includes(item)) {
      updateSession({ [field]: current.filter((i) => i !== item) });
    } else {
      updateSession({ [field]: [...current, item] });
    }
  };

  const getAllSelections = (field: string[], custom: string) => {
    const items = [...field];
    if (custom.trim()) {
      items.push(custom.trim());
    }
    return items;
  };

  const generateNeedStatement = () => {
    const identities = getAllSelections(sessionData.identityShifts, sessionData.identityShiftsCustom);
    const problems = getAllSelections(sessionData.problemDisappears, sessionData.problemDisappearsCustom);
    
    const identity = identities.length > 0 ? identities[0].toLowerCase() : "my true self";
    const coreNeed = problems.length > 0 ? problems[0].toLowerCase() : sessionData.title.toLowerCase();
    
    return `I need ${coreNeed} in order to function as ${identity}.`;
  };

  // INTRO PHASE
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
            <p className="text-sm font-medium text-center py-3 border-t border-border italic" data-testid="text-intro-quote">
              "{quotes.intro}"
            </p>
          </div>

          <div className="grid gap-3">
            {[
              { num: 1, title: "What problem disappears?", desc: "Shift from fantasy to necessity" },
              { num: 2, title: "What gets harder without it?", desc: "Honest awareness, not fear" },
              { num: 3, title: "Where is it in your body?", desc: "Connect to your nervous system" },
              { num: 4, title: "Who do you become?", desc: "Lock it into your identity" }
            ].map((step) => (
              <div key={step.num} className="p-4 bg-muted/50 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                    <span className="text-xs">{step.num}</span>
                  </div>
                  <p className="text-sm font-medium">{step.title}</p>
                </div>
                <p className="text-xs text-muted-foreground ml-8">{step.desc}</p>
              </div>
            ))}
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

  // PROBLEM PHASE
  if (phase === "problem") {
    const hasSelection = sessionData.problemDisappears.length > 0 || sessionData.problemDisappearsCustom.trim();
    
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
        <div className="space-y-5">
          <div className="p-4 bg-primary/10 rounded-xl border border-primary/20">
            <div className="flex items-center gap-2 mb-2">
              <Brain className="w-4 h-4 text-primary" />
              <p className="text-sm font-medium">The Switch</p>
            </div>
            <p className="text-xs text-muted-foreground">
              You're shifting from <span className="font-semibold text-foreground">wanting</span> "{sessionData.title}" to <span className="font-semibold text-foreground">needing</span> it. Select which struggles would end.
            </p>
          </div>

          <p className="text-base font-medium">
            What problems would stop existing?
          </p>

          <div className="grid grid-cols-2 gap-2.5 max-h-[240px] overflow-y-auto">
            {problemDisappearsOptions.map((option) => {
              const isSelected = sessionData.problemDisappears.includes(option);
              return (
                <button
                  key={option}
                  onClick={() => toggleArrayItem("problemDisappears", option)}
                  className={`p-3.5 rounded-xl text-sm text-left transition-all duration-200 flex items-center gap-2.5 border ${
                    isSelected
                      ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/25 ring-2 ring-primary/30"
                      : "bg-card text-foreground border-border hover:border-primary/40 hover:bg-primary/5"
                  }`}
                  data-testid={`button-problem-${option.replace(/\s+/g, '-').toLowerCase()}`}
                >
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-all ${
                    isSelected 
                      ? "bg-primary-foreground/20" 
                      : "bg-muted border border-border"
                  }`}>
                    {isSelected && <Check className="w-3 h-3" />}
                  </div>
                  <span className="font-medium">{option}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Plus className="w-3 h-3" />
              Add your own
            </Label>
            <Input
              value={sessionData.problemDisappearsCustom}
              onChange={(e) => updateSession({ problemDisappearsCustom: e.target.value })}
              placeholder="Type something specific to you..."
              className="h-11 rounded-xl"
              data-testid="input-problem-custom"
            />
          </div>

          <p className="text-center text-sm text-muted-foreground italic py-2" data-testid="text-problem-quote">
            "{quotes.problem}"
          </p>

          <Button
            className="w-full h-14 rounded-2xl text-lg gap-2"
            onClick={() => setPhase("consequence")}
            disabled={!hasSelection}
            data-testid="button-next-consequence"
          >
            Continue
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </SessionLayout>
    );
  }

  // CONSEQUENCE PHASE
  if (phase === "consequence") {
    const hasSelection = sessionData.consequenceIfNot.length > 0 || sessionData.consequenceIfNotCustom.trim();
    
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
        <div className="space-y-5">
          <div className="p-4 bg-muted/50 rounded-xl border border-border">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-muted-foreground" />
              <p className="text-sm font-medium">Reality Check</p>
            </div>
            <p className="text-xs text-muted-foreground italic" data-testid="text-consequence-quote">
              "{quotes.consequence}"
            </p>
          </div>

          <p className="text-base font-medium">
            If this doesn't change in 6-12 months, what becomes harder?
          </p>

          <div className="grid grid-cols-2 gap-2.5 max-h-[280px] overflow-y-auto">
            {consequenceOptions.map((option) => {
              const isSelected = sessionData.consequenceIfNot.includes(option);
              return (
                <button
                  key={option}
                  onClick={() => toggleArrayItem("consequenceIfNot", option)}
                  className={`p-3.5 rounded-xl text-sm text-left transition-all duration-200 flex items-center gap-2.5 border ${
                    isSelected
                      ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/25 ring-2 ring-primary/30"
                      : "bg-card text-foreground border-border hover:border-primary/40 hover:bg-primary/5"
                  }`}
                  data-testid={`button-consequence-${option.replace(/\s+/g, '-').toLowerCase()}`}
                >
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-all ${
                    isSelected 
                      ? "bg-primary-foreground/20" 
                      : "bg-muted border border-border"
                  }`}>
                    {isSelected && <Check className="w-3 h-3" />}
                  </div>
                  <span className="font-medium">{option}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Plus className="w-3 h-3" />
              Add your own
            </Label>
            <Input
              value={sessionData.consequenceIfNotCustom}
              onChange={(e) => updateSession({ consequenceIfNotCustom: e.target.value })}
              placeholder="Type something specific to you..."
              className="h-11 rounded-xl"
              data-testid="input-consequence-custom"
            />
          </div>

          <p className="text-center text-sm text-muted-foreground italic">
            Now your subconscious says: "Oh. This matters."
          </p>

          <Button
            className="w-full h-14 rounded-2xl text-lg gap-2"
            onClick={() => setPhase("body")}
            disabled={!hasSelection}
            data-testid="button-next-body"
          >
            Continue
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </SessionLayout>
    );
  }

  // BODY PHASE
  if (phase === "body") {
    const hasSensations = sessionData.bodySensations.length > 0 || sessionData.bodySensationsCustom.trim();
    const hasReleases = sessionData.bodyReleases.length > 0 || sessionData.bodyReleasesCustom.trim();
    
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
        <div className="space-y-5">
          <div className="p-4 bg-accent/10 rounded-xl border border-accent/20">
            <div className="flex items-center gap-2 mb-2">
              <Heart className="w-4 h-4 text-accent-foreground" />
              <p className="text-sm font-medium">Critical Step</p>
            </div>
            <p className="text-xs text-muted-foreground italic" data-testid="text-body-quote">
              "{quotes.body}"
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium">
              Where do you feel this lack in your body?
            </p>
            <div className="grid grid-cols-2 gap-2 max-h-[160px] overflow-y-auto">
              {bodySensations.map((sensation) => {
                const isSelected = sessionData.bodySensations.includes(sensation);
                return (
                  <button
                    key={sensation}
                    onClick={() => toggleArrayItem("bodySensations", sensation)}
                    className={`p-3 rounded-xl text-xs text-left transition-all duration-200 flex items-center gap-2 border ${
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/25 ring-2 ring-primary/30"
                        : "bg-card text-foreground border-border hover:border-primary/40 hover:bg-primary/5"
                    }`}
                    data-testid={`button-sensation-${sensation.replace(/\s+/g, '-').toLowerCase()}`}
                  >
                    <div className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-all ${
                      isSelected 
                        ? "bg-primary-foreground/20" 
                        : "bg-muted border border-border"
                    }`}>
                      {isSelected && <Check className="w-2.5 h-2.5" />}
                    </div>
                    <span className="font-medium">{sensation}</span>
                  </button>
                );
              })}
            </div>
            <Input
              value={sessionData.bodySensationsCustom}
              onChange={(e) => updateSession({ bodySensationsCustom: e.target.value })}
              placeholder="Add your own..."
              className="h-10 rounded-xl text-sm"
              data-testid="input-sensation-custom"
            />
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium">
              When this is resolved, what changes in your body?
            </p>
            <div className="grid grid-cols-2 gap-2 max-h-[160px] overflow-y-auto">
              {bodyReleases.map((release) => {
                const isSelected = sessionData.bodyReleases.includes(release);
                return (
                  <button
                    key={release}
                    onClick={() => toggleArrayItem("bodyReleases", release)}
                    className={`p-3 rounded-xl text-xs text-left transition-all duration-200 flex items-center gap-2 border ${
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/25 ring-2 ring-primary/30"
                        : "bg-card text-foreground border-border hover:border-primary/40 hover:bg-primary/5"
                    }`}
                    data-testid={`button-release-${release.replace(/\s+/g, '-').toLowerCase()}`}
                  >
                    <div className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-all ${
                      isSelected 
                        ? "bg-primary-foreground/20" 
                        : "bg-muted border border-border"
                    }`}>
                      {isSelected && <Check className="w-2.5 h-2.5" />}
                    </div>
                    <span className="font-medium">{release}</span>
                  </button>
                );
              })}
            </div>
            <Input
              value={sessionData.bodyReleasesCustom}
              onChange={(e) => updateSession({ bodyReleasesCustom: e.target.value })}
              placeholder="Add your own..."
              className="h-10 rounded-xl text-sm"
              data-testid="input-release-custom"
            />
          </div>

          <Button
            className="w-full h-14 rounded-2xl text-lg gap-2"
            onClick={() => setPhase("identity")}
            disabled={!hasSensations || !hasReleases}
            data-testid="button-next-identity"
          >
            Continue
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </SessionLayout>
    );
  }

  // IDENTITY PHASE - Single select for most important identity
  if (phase === "identity") {
    const selectedIdentity = sessionData.identityShifts[0] || sessionData.identityShiftsCustom.trim();
    const hasSelection = !!selectedIdentity;
    
    // Get the primary sensation and release for the contrast view
    const currentFeeling = sessionData.bodySensations[0] || sessionData.bodySensationsCustom.split(",")[0]?.trim() || "tension";
    const desiredFeeling = sessionData.bodyReleases[0] || sessionData.bodyReleasesCustom.split(",")[0]?.trim() || "ease";
    
    // Single select handler - replaces instead of toggles
    const selectIdentity = (identity: string) => {
      updateSession({ identityShifts: [identity] });
    };
    
    return (
      <SessionLayout
        currentStep={2}
        totalSteps={7}
        title="The Shift"
        prompt="Pick the MOST important identity result."
        onBack={() => setPhase("body")}
        onNext={onNext}
        onExit={onExit}
        nextDisabled={true}
      >
        <div className="space-y-5">
          {/* Current vs Desired State Contrast */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 bg-muted/50 rounded-xl border border-border">
              <p className="text-xs text-muted-foreground mb-1">NOW I FEEL</p>
              <p className="text-sm font-medium text-foreground" data-testid="text-current-feeling">{currentFeeling}</p>
            </div>
            <div className="p-4 bg-primary/10 rounded-xl border border-primary/20">
              <p className="text-xs text-primary/70 mb-1">I WILL FEEL</p>
              <p className="text-sm font-medium text-foreground" data-testid="text-desired-feeling">{desiredFeeling}</p>
            </div>
          </div>
          
          {/* The Need Switch - Behavior/Mindset */}
          <div className="p-4 bg-card border border-border rounded-xl">
            <div className="flex items-center gap-2 mb-2">
              <ArrowRight className="w-4 h-4 text-primary" />
              <p className="text-sm font-medium">The Need Switch</p>
            </div>
            <p className="text-xs text-muted-foreground italic" data-testid="text-identity-quote">
              "{quotes.identity}"
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Visualize: Your body already knows this is handled. You function differently now.
            </p>
          </div>

          <p className="text-base font-medium">
            Who do you become? <span className="text-muted-foreground text-sm">(Pick one)</span>
          </p>

          <div className="grid grid-cols-2 gap-2.5 max-h-[200px] overflow-y-auto">
            {identityShifts.map((identity) => {
              const isSelected = sessionData.identityShifts[0] === identity;
              return (
                <button
                  key={identity}
                  onClick={() => selectIdentity(identity)}
                  className={`p-3.5 rounded-xl text-sm text-left transition-all duration-200 flex items-center gap-2.5 border ${
                    isSelected
                      ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/25 ring-2 ring-primary/30"
                      : "bg-card text-foreground border-border hover:border-primary/40 hover:bg-primary/5"
                  }`}
                  data-testid={`button-identity-${identity.replace(/\s+/g, '-').toLowerCase()}`}
                >
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all ${
                    isSelected 
                      ? "bg-primary-foreground/20" 
                      : "bg-muted border border-border"
                  }`}>
                    {isSelected && <Check className="w-3 h-3" />}
                  </div>
                  <span className="font-medium">{identity}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Plus className="w-3 h-3" />
              Or write your own
            </Label>
            <Input
              value={sessionData.identityShiftsCustom}
              onChange={(e) => {
                updateSession({ 
                  identityShiftsCustom: e.target.value,
                  identityShifts: [] // Clear preset selection when typing custom
                });
              }}
              placeholder="e.g., Fearless adventurer, Loving parent..."
              className="h-11 rounded-xl"
              data-testid="input-identity-custom"
            />
          </div>

          {/* Additional experiences when adopting this mindset */}
          {hasSelection && (
            <div className="p-4 bg-accent/10 rounded-xl border border-accent/20">
              <p className="text-xs text-accent-foreground/70 mb-2">WHEN YOU BECOME A <span className="uppercase font-semibold">{selectedIdentity}</span>, YOU ALSO EXPERIENCE:</p>
              <div className="flex flex-wrap gap-2" data-testid="list-secondary-benefits">
                {sessionData.bodyReleases.slice(0, 3).map((release, i) => (
                  <span key={i} className="text-xs px-2.5 py-1 bg-accent/20 rounded-full text-foreground font-medium">
                    {release}
                  </span>
                ))}
                {sessionData.problemDisappears.slice(0, 2).map((problem, i) => (
                  <span key={`p-${i}`} className="text-xs px-2.5 py-1 bg-primary/20 rounded-full text-foreground font-medium">
                    No more {problem.toLowerCase()}
                  </span>
                ))}
              </div>
            </div>
          )}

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
            disabled={!hasSelection}
            data-testid="button-next-statement"
          >
            Generate Need Statement
            <Sparkles className="w-5 h-5" />
          </Button>
        </div>
      </SessionLayout>
    );
  }

  // STATEMENT PHASE
  const allProblems = getAllSelections(sessionData.problemDisappears, sessionData.problemDisappearsCustom);
  const allSensations = getAllSelections(sessionData.bodySensations, sessionData.bodySensationsCustom);
  const allReleases = getAllSelections(sessionData.bodyReleases, sessionData.bodyReleasesCustom);
  const allIdentities = getAllSelections(sessionData.identityShifts, sessionData.identityShiftsCustom);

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
      <div className="space-y-5">
        <div className="p-6 bg-card border border-border rounded-2xl">
          <p className="font-serif text-xl text-center leading-relaxed" data-testid="text-need-statement">
            "{sessionData.needStatement}"
          </p>
        </div>

        <div className="p-4 bg-primary/10 rounded-xl border border-primary/20">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-primary" />
            <p className="text-sm font-medium">Transformed from Want to Need</p>
          </div>
          <div className="text-xs text-muted-foreground space-y-2">
            <div>
              <span className="font-medium">Relief:</span>{" "}
              {allProblems.slice(0, 3).join(", ")}{allProblems.length > 3 ? "..." : ""}
            </div>
            <div>
              <span className="font-medium">Body feels:</span>{" "}
              {allSensations.slice(0, 2).join(", ")}{allSensations.length > 2 ? "..." : ""}
            </div>
            <div>
              <span className="font-medium">Body releases:</span>{" "}
              {allReleases.slice(0, 2).join(", ")}{allReleases.length > 2 ? "..." : ""}
            </div>
            <div>
              <span className="font-medium">Identity:</span>{" "}
              {allIdentities.slice(0, 2).join(", ")}{allIdentities.length > 2 ? "..." : ""}
            </div>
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
