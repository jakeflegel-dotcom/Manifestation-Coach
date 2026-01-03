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
import { ArrowRight, Heart, Brain, User, Sparkles, AlertCircle, Check, Plus, X } from "lucide-react";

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
  
  const parseCustomString = (str: string): string[] => {
    if (!str.trim()) return [];
    return str.split(',').map(s => s.trim()).filter(s => s.length > 0);
  };

  const [customProblemInput, setCustomProblemInput] = useState("");
  const [customProblems, setCustomProblems] = useState<string[]>(() => 
    parseCustomString(sessionData.problemDisappearsCustom)
  );
  const [customConsequenceInput, setCustomConsequenceInput] = useState("");
  const [customConsequences, setCustomConsequences] = useState<string[]>(() => 
    parseCustomString(sessionData.consequenceIfNotCustom)
  );
  const [customSensationInput, setCustomSensationInput] = useState("");
  const [customSensations, setCustomSensations] = useState<string[]>(() => 
    parseCustomString(sessionData.bodySensationsCustom)
  );
  const [customReleaseInput, setCustomReleaseInput] = useState("");
  const [customReleases, setCustomReleases] = useState<string[]>(() => 
    parseCustomString(sessionData.bodyReleasesCustom)
  );
  const [customIdentityInput, setCustomIdentityInput] = useState("");
  const [customIdentities, setCustomIdentities] = useState<string[]>(() => 
    parseCustomString(sessionData.identityShiftsCustom)
  );
  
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

  const getAllSelections = (field: string[], customArray: string[]) => {
    return [...field, ...customArray];
  };

  const addCustomProblem = () => {
    if (customProblemInput.trim()) {
      const item = customProblemInput.trim();
      const newList = [...customProblems, item];
      setCustomProblems(newList);
      updateSession({ problemDisappearsCustom: newList.join(', ') });
      setCustomProblemInput("");
    }
  };

  const removeCustomProblem = (item: string) => {
    const newList = customProblems.filter(p => p !== item);
    setCustomProblems(newList);
    updateSession({ problemDisappearsCustom: newList.join(', ') });
  };

  const addCustomConsequence = () => {
    if (customConsequenceInput.trim()) {
      const item = customConsequenceInput.trim();
      const newList = [...customConsequences, item];
      setCustomConsequences(newList);
      updateSession({ consequenceIfNotCustom: newList.join(', ') });
      setCustomConsequenceInput("");
    }
  };

  const removeCustomConsequence = (item: string) => {
    const newList = customConsequences.filter(c => c !== item);
    setCustomConsequences(newList);
    updateSession({ consequenceIfNotCustom: newList.join(', ') });
  };

  const addCustomSensation = () => {
    if (customSensationInput.trim()) {
      const item = customSensationInput.trim();
      const newList = [...customSensations, item];
      setCustomSensations(newList);
      updateSession({ bodySensationsCustom: newList.join(', ') });
      setCustomSensationInput("");
    }
  };

  const removeCustomSensation = (item: string) => {
    const newList = customSensations.filter(s => s !== item);
    setCustomSensations(newList);
    updateSession({ bodySensationsCustom: newList.join(', ') });
  };

  const addCustomRelease = () => {
    if (customReleaseInput.trim()) {
      const item = customReleaseInput.trim();
      const newList = [...customReleases, item];
      setCustomReleases(newList);
      updateSession({ bodyReleasesCustom: newList.join(', ') });
      setCustomReleaseInput("");
    }
  };

  const removeCustomRelease = (item: string) => {
    const newList = customReleases.filter(r => r !== item);
    setCustomReleases(newList);
    updateSession({ bodyReleasesCustom: newList.join(', ') });
  };

  const addCustomIdentity = () => {
    if (customIdentityInput.trim()) {
      const item = customIdentityInput.trim();
      const newList = [...customIdentities, item];
      setCustomIdentities(newList);
      updateSession({ 
        identityShiftsCustom: newList.join(', '),
        identityShifts: [] // Clear preset selection when adding custom
      });
      setCustomIdentityInput("");
    }
  };

  const removeCustomIdentity = (item: string) => {
    const newList = customIdentities.filter(i => i !== item);
    setCustomIdentities(newList);
    updateSession({ identityShiftsCustom: newList.join(', ') });
  };

  // Build the original "need" statement (still lack-based)
  const buildOriginalNeed = () => {
    const identities = getAllSelections(sessionData.identityShifts, customIdentities);
    const problems = getAllSelections(sessionData.problemDisappears, customProblems);
    
    const identity = identities.length > 0 ? identities[0].toLowerCase() : "my true self";
    const coreNeed = problems.length > 0 ? problems[0].toLowerCase() : sessionData.title.toLowerCase();
    
    return `I need relief from ${coreNeed} in order to function as ${identity}.`;
  };

  // Build clean manifestation statement - present-tense, regulation-focused
  const buildManifestationStatement = () => {
    const releases = getAllSelections(sessionData.bodyReleases, customReleases);
    const identities = getAllSelections(sessionData.identityShifts, customIdentities);
    
    // Map body releases to regulated state adjectives
    const releaseToAdjective: Record<string, string> = {
      "Shoulders drop": "relaxed",
      "Jaw unclenches": "calm",
      "Breathing deepens": "peaceful",
      "Chest opens": "open-hearted",
      "Belly softens": "settled",
      "Face relaxes": "at ease",
      "Energy flows": "alive",
      "Warmth spreads": "safe",
    };
    
    // Get up to 2 regulation adjectives
    const adjectives: string[] = [];
    for (const release of releases.slice(0, 2)) {
      const adj = releaseToAdjective[release];
      if (adj && !adjectives.includes(adj)) {
        adjectives.push(adj);
      }
    }
    // Ensure we have at least 2 adjectives
    if (adjectives.length === 0) adjectives.push("calm");
    if (adjectives.length === 1) adjectives.push("grounded");
    
    // Map identity selections to proper noun phrases
    const identityToPhrase: Record<string, string> = {
      "Confident leader": "a confident leader",
      "Peaceful presence": "a peaceful presence",
      "Abundant receiver": "someone who receives with ease",
      "Healthy person": "someone who is naturally healthy",
      "Loving partner": "a loving partner",
      "Calm parent": "a calm and present parent",
      "Creative force": "a creative force",
      "Free spirit": "free and alive",
    };
    
    // Get identity phrase
    let identityPhrase = "";
    if (identities.length > 0) {
      const rawIdentity = identities[0];
      identityPhrase = identityToPhrase[rawIdentity] || "";
      
      // Handle custom identities - add "a/an" if it looks like a noun
      if (!identityPhrase && rawIdentity) {
        const lower = rawIdentity.toLowerCase().trim();
        // If it starts with an adjective pattern, add "someone who is"
        if (lower.match(/^(confident|calm|peaceful|happy|healthy|loving|strong|free|abundant)/)) {
          identityPhrase = `someone who is ${lower}`;
        } else if (lower.match(/^(a |an |the )/)) {
          // Already has article
          identityPhrase = lower;
        } else {
          // Add article
          const startsWithVowel = /^[aeiou]/i.test(lower);
          identityPhrase = `${startsWithVowel ? "an" : "a"} ${lower}`;
        }
      }
    }
    
    // Determine context from session title
    const title = sessionData.title.toLowerCase();
    const hasAbundance = title.includes("abundance") || title.includes("money") || title.includes("wealth") || title.includes("financial");
    const hasRelationship = title.includes("love") || title.includes("relationship") || title.includes("partner");
    const hasHealth = title.includes("health") || title.includes("body") || title.includes("healing");
    const hasConfidence = title.includes("confidence") || title.includes("fear") || title.includes("anxiety");
    const hasPeace = title.includes("peace") || title.includes("stress") || title.includes("calm");
    const hasForgiveness = title.includes("forgiv") || title.includes("letting go") || title.includes("release");
    
    // Build the final statement - manifestation goal FIRST, then experiences
    const experiencePhrase = `${adjectives[0]} and ${adjectives[1]}`;
    
    // Get the core manifestation from the title
    const manifestGoal = sessionData.title;
    
    if (identityPhrase) {
      // Identity-focused: goal first, then identity, then experience
      return `${manifestGoal} is mine. I am ${identityPhrase}, feeling ${experiencePhrase}.`;
    } else if (hasAbundance) {
      return `Abundance flows to me easily. I am ${experiencePhrase} and open to receiving.`;
    } else if (hasRelationship) {
      return `Deep love is mine. I am ${experiencePhrase} and open to connection.`;
    } else if (hasHealth) {
      return `My body is healed and whole. I feel ${experiencePhrase} and alive.`;
    } else if (hasConfidence) {
      return `I am confident in who I am. I feel ${experiencePhrase} and secure.`;
    } else if (hasPeace) {
      return `Peace is my natural state. I am ${experiencePhrase} and at ease.`;
    } else if (hasForgiveness) {
      return `I have let go completely. I am ${experiencePhrase} and free.`;
    } else {
      // Generic: use the title directly
      return `${manifestGoal} is already mine. I am ${experiencePhrase} and at peace.`;
    }
  };

  // Simple anchor version for repetition
  const buildSimpleAnchor = () => {
    const releases = getAllSelections(sessionData.bodyReleases, customReleases);
    
    const simpleWords: Record<string, string> = {
      "Shoulders drop": "relaxed",
      "Jaw unclenches": "calm",
      "Breathing deepens": "peaceful",
      "Chest opens": "open",
      "Belly softens": "settled",
    };
    
    const word = releases.length > 0 ? (simpleWords[releases[0]] || "calm") : "calm";
    return `I am ${word} and receiving.`;
  };

  // INTRO PHASE
  if (phase === "intro") {
    return (
      <SessionLayout
        currentStep={2}
        totalSteps={8}
        title="Want or Need?"
        prompt="Let's discover if this is actually a deeper need."
        onBack={onBack}
        onNext={onNext}
        onExit={onExit}
        hideNext={true}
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
    const hasSelection = sessionData.problemDisappears.length > 0 || customProblems.length > 0;
    
    return (
      <SessionLayout
        currentStep={2}
        totalSteps={8}
        title="The Switch"
        prompt={`If "${sessionData.title}" were already true, what problems would stop happening?`}
        onBack={() => setPhase("intro")}
        onNext={onNext}
        onExit={onExit}
        hideNext={true}
      >
        <div className="space-y-5">
          <p className="text-sm text-muted-foreground text-center">
            You're shifting from <span className="font-semibold text-foreground">wanting</span> to <span className="font-semibold text-foreground">needing</span> it. Select which struggles would end.
          </p>

          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Plus className="w-3 h-3" />
              Add your own
            </Label>
            <div className="flex gap-2">
              <Input
                value={customProblemInput}
                onChange={(e) => setCustomProblemInput(e.target.value)}
                placeholder="Type something specific to you..."
                className="h-11 rounded-xl flex-1"
                data-testid="input-problem-custom"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && customProblemInput.trim()) {
                    e.preventDefault();
                    addCustomProblem();
                  }
                }}
              />
              <Button 
                onClick={addCustomProblem} 
                disabled={!customProblemInput.trim()}
                data-testid="button-add-problem"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>
          </div>

          {customProblems.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {customProblems.map((item) => (
                <button
                  key={item}
                  onClick={() => removeCustomProblem(item)}
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-primary text-primary-foreground"
                  data-testid={`button-custom-problem-${item.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <Check className="w-3 h-3" />
                  {item}
                  <X className="w-3 h-3 ml-1" />
                </button>
              ))}
            </div>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-background px-3 text-muted-foreground">or choose from these</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 max-h-[200px] overflow-y-auto">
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
    const hasSelection = sessionData.consequenceIfNot.length > 0 || customConsequences.length > 0;
    
    return (
      <SessionLayout
        currentStep={2}
        totalSteps={8}
        title="Honest Awareness"
        prompt="Not fear. Just truth about the trajectory."
        onBack={() => setPhase("problem")}
        onNext={onNext}
        onExit={onExit}
        hideNext={true}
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

          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Plus className="w-3 h-3" />
              Add your own
            </Label>
            <div className="flex gap-2">
              <Input
                value={customConsequenceInput}
                onChange={(e) => setCustomConsequenceInput(e.target.value)}
                placeholder="Type something specific to you..."
                className="h-11 rounded-xl flex-1"
                data-testid="input-consequence-custom"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && customConsequenceInput.trim()) {
                    e.preventDefault();
                    addCustomConsequence();
                  }
                }}
              />
              <Button 
                onClick={addCustomConsequence} 
                disabled={!customConsequenceInput.trim()}
                data-testid="button-add-consequence"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>
          </div>

          {customConsequences.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {customConsequences.map((item) => (
                <button
                  key={item}
                  onClick={() => removeCustomConsequence(item)}
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-primary text-primary-foreground"
                  data-testid={`button-custom-consequence-${item.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <Check className="w-3 h-3" />
                  {item}
                  <X className="w-3 h-3 ml-1" />
                </button>
              ))}
            </div>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-background px-3 text-muted-foreground">or choose from these</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 max-h-[200px] overflow-y-auto">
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

          <div className="p-4 bg-primary/10 rounded-xl border border-primary/20 text-center">
            <p className="text-base text-muted-foreground mb-1">Now your subconscious says:</p>
            <p className="text-xl font-semibold text-primary">"Oh. This matters."</p>
          </div>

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
    const hasSensations = sessionData.bodySensations.length > 0 || customSensations.length > 0;
    const hasReleases = sessionData.bodyReleases.length > 0 || customReleases.length > 0;
    
    return (
      <SessionLayout
        currentStep={2}
        totalSteps={8}
        title="Body Connection"
        prompt="This is where the want becomes a need."
        onBack={() => setPhase("consequence")}
        onNext={onNext}
        onExit={onExit}
        hideNext={true}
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
            <div className="flex gap-2">
              <Input
                value={customSensationInput}
                onChange={(e) => setCustomSensationInput(e.target.value)}
                placeholder="Add your own sensation..."
                className="h-10 rounded-xl text-sm flex-1"
                data-testid="input-sensation-custom"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && customSensationInput.trim()) {
                    e.preventDefault();
                    addCustomSensation();
                  }
                }}
              />
              <Button 
                size="sm"
                onClick={addCustomSensation} 
                disabled={!customSensationInput.trim()}
                data-testid="button-add-sensation"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>
            {customSensations.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {customSensations.map((item) => (
                  <button
                    key={item}
                    onClick={() => removeCustomSensation(item)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-primary text-primary-foreground"
                    data-testid={`button-custom-sensation-${item.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <Check className="w-2.5 h-2.5" />
                    {item}
                    <X className="w-2.5 h-2.5 ml-1" />
                  </button>
                ))}
              </div>
            )}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-background px-3 text-muted-foreground">or choose from these</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 max-h-[120px] overflow-y-auto">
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
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium">
              When this is resolved, what changes in your body?
            </p>
            <div className="flex gap-2">
              <Input
                value={customReleaseInput}
                onChange={(e) => setCustomReleaseInput(e.target.value)}
                placeholder="Add your own release..."
                className="h-10 rounded-xl text-sm flex-1"
                data-testid="input-release-custom"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && customReleaseInput.trim()) {
                    e.preventDefault();
                    addCustomRelease();
                  }
                }}
              />
              <Button 
                size="sm"
                onClick={addCustomRelease} 
                disabled={!customReleaseInput.trim()}
                data-testid="button-add-release"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>
            {customReleases.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {customReleases.map((item) => (
                  <button
                    key={item}
                    onClick={() => removeCustomRelease(item)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-primary text-primary-foreground"
                    data-testid={`button-custom-release-${item.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <Check className="w-2.5 h-2.5" />
                    {item}
                    <X className="w-2.5 h-2.5 ml-1" />
                  </button>
                ))}
              </div>
            )}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-background px-3 text-muted-foreground">or choose from these</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 max-h-[120px] overflow-y-auto">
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
    const selectedIdentity = sessionData.identityShifts[0] || (customIdentities.length > 0 ? customIdentities[0] : "");
    const hasSelection = sessionData.identityShifts.length > 0 || customIdentities.length > 0;
    
    // Get the primary sensation and release for the contrast view
    const currentFeeling = sessionData.bodySensations[0] || (customSensations.length > 0 ? customSensations[0] : "tension");
    const desiredFeeling = sessionData.bodyReleases[0] || (customReleases.length > 0 ? customReleases[0] : "ease");
    
    // Single select handler - replaces instead of toggles
    const selectIdentity = (identity: string) => {
      updateSession({ identityShifts: [identity] });
    };
    
    return (
      <SessionLayout
        currentStep={2}
        totalSteps={8}
        title="The Shift"
        prompt={`When "${sessionData.title}" is yours, who do you become?`}
        onBack={() => setPhase("body")}
        onNext={onNext}
        onExit={onExit}
        hideNext={true}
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

          {/* Write your own - FIRST option */}
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-2">
              <Plus className="w-3 h-3" />
              Write your own identity
            </Label>
            <div className="flex gap-2">
              <Input
                value={customIdentityInput}
                onChange={(e) => setCustomIdentityInput(e.target.value)}
                placeholder="e.g., A confident leader, A peaceful soul..."
                className="h-11 rounded-xl flex-1"
                data-testid="input-identity-custom"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && customIdentityInput.trim()) {
                    e.preventDefault();
                    addCustomIdentity();
                  }
                }}
              />
              <Button 
                onClick={addCustomIdentity} 
                disabled={!customIdentityInput.trim()}
                data-testid="button-add-identity"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>
          </div>

          {customIdentities.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {customIdentities.map((item) => (
                <button
                  key={item}
                  onClick={() => removeCustomIdentity(item)}
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-primary text-primary-foreground"
                  data-testid={`button-custom-identity-${item.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <Check className="w-3 h-3" />
                  {item}
                  <X className="w-3 h-3 ml-1" />
                </button>
              ))}
            </div>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-background px-3 text-muted-foreground">or choose one below</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 max-h-[160px] overflow-y-auto">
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

          {/* Additional experiences when adopting this mindset */}
          {hasSelection && (
            <div className="p-4 bg-accent/10 rounded-xl border border-accent/20">
              <p className="text-xs font-medium text-foreground mb-3">
                As a <span className="text-primary font-semibold">{selectedIdentity}</span>, you will also:
              </p>
              <div className="space-y-2" data-testid="list-secondary-benefits">
                {[...sessionData.bodyReleases, ...customReleases].slice(0, 2).map((release, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-accent-foreground" />
                    <span>Feel {release.toLowerCase()}</span>
                  </div>
                ))}
                {[...sessionData.problemDisappears, ...customProblems].slice(0, 2).map((problem, i) => (
                  <div key={`p-${i}`} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary" />
                    <span>Release {problem.toLowerCase()}</span>
                  </div>
                ))}
                {desiredFeeling && (
                  <div className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-accent-foreground" />
                    <span>Experience {desiredFeeling.toLowerCase()} in your body</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <Button
            className="w-full h-14 rounded-2xl text-lg gap-2"
            onClick={() => {
              const originalNeed = buildOriginalNeed();
              const manifestStatement = buildManifestationStatement();
              const simpleAnchor = buildSimpleAnchor();
              updateSession({ 
                needStatement: manifestStatement,
                needWant: "need",
                anchorPhrase: manifestStatement
              });
              setPhase("statement");
            }}
            disabled={!hasSelection}
            data-testid="button-next-statement"
          >
            Create Manifestation Statement
            <Sparkles className="w-5 h-5" />
          </Button>
        </div>
      </SessionLayout>
    );
  }

  // STATEMENT PHASE - Show the conversion from need to manifestation
  const originalNeed = buildOriginalNeed();
  const simpleAnchor = buildSimpleAnchor();

  return (
    <SessionLayout
      currentStep={2}
      totalSteps={8}
      title="Your Manifestation"
      prompt="State it as already true."
      onBack={() => setPhase("identity")}
      onNext={onNext}
      onExit={onExit}
      nextDisabled={false}
      nextLabel="Continue to Scene"
    >
      <div className="space-y-5">
        {/* Step 1: Original need (crossed out) */}
        <div className="p-4 bg-muted/30 rounded-xl border border-border">
          <p className="text-xs text-muted-foreground mb-2">YOUR ORIGINAL NEED:</p>
          <p className="text-sm text-muted-foreground line-through italic" data-testid="text-original-need">
            "{originalNeed}"
          </p>
        </div>

        {/* Step 2: Conversion message */}
        <div className="flex items-center justify-center gap-2 py-2">
          <ArrowRight className="w-4 h-4 text-primary" />
          <p className="text-sm font-medium text-primary">Stated as already true:</p>
        </div>

        {/* Step 3: Clean manifestation statement */}
        <div className="p-6 bg-primary/10 border-2 border-primary/30 rounded-2xl">
          <p className="font-serif text-xl text-center leading-relaxed font-medium" data-testid="text-manifestation-statement">
            "{sessionData.needStatement}"
          </p>
        </div>

        {/* Step 4: Anchor instruction */}
        <div className="p-5 bg-card border border-border rounded-xl text-center space-y-3">
          <p className="font-serif text-2xl font-bold text-primary" data-testid="text-anchor-prompt">
            I AM NOW THIS
          </p>
          <p className="text-sm text-muted-foreground">
            Hold the feeling of this being done.
          </p>
        </div>

        {/* Simple anchor for repetition */}
        <div className="p-3 bg-muted/50 rounded-lg">
          <p className="text-xs text-muted-foreground text-center">
            Simple version: <span className="font-medium text-foreground">"{simpleAnchor}"</span>
          </p>
        </div>

        {/* Teaching quote */}
        <div className="p-4 border border-border rounded-xl bg-card/50">
          <p className="text-sm text-muted-foreground text-center italic">
            "We don't manifest relief from stress. We manifest the state where stress is no longer present."
          </p>
        </div>
      </div>
    </SessionLayout>
  );
}
