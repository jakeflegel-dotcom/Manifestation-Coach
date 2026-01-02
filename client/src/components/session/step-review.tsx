import { useSession } from "@/lib/session-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Target, 
  Lightbulb, 
  ImageIcon, 
  Heart, 
  Anchor, 
  ArrowRight, 
  X,
  CheckCircle2,
  Zap,
  Sparkles
} from "lucide-react";

interface StepReviewProps {
  onNext: () => void;
  onExit: () => void;
}

export function StepReview({ onNext, onExit }: StepReviewProps) {
  const { sessionData } = useSession();

  const formatList = (items: string[], customItem?: string): string => {
    const all = [...items];
    if (customItem && customItem.trim()) {
      all.push(customItem);
    }
    return all.length > 0 ? all.join(", ") : "None selected";
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg px-4 py-3 border-b border-border/50">
        <div className="max-w-md mx-auto flex items-center justify-between gap-2">
          <h1 className="text-lg font-medium">Session Review</h1>
          <Button
            variant="ghost"
            size="icon"
            onClick={onExit}
            data-testid="button-exit-review"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <main className="flex-1 px-4 py-6 overflow-y-auto pb-32">
        <div className="max-w-md mx-auto space-y-4">
          <div className="text-center mb-6">
            <p className="text-sm text-muted-foreground mb-2">Your manifestation</p>
            <h2 className="text-2xl font-semibold" data-testid="text-review-title">
              {sessionData.title}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">{sessionData.category}</p>
          </div>

          <Card className="border-border/50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Target className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Intention
                    </span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <p className="font-medium mt-0.5" data-testid="text-review-intention">
                    {sessionData.title}
                  </p>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {sessionData.category} - {sessionData.timeHorizon}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Lightbulb className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Reframe
                    </span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <p className="font-medium mt-0.5" data-testid="text-review-reframe">
                    {sessionData.needWant === "need" ? "This is a NEED" : "This is a want"}
                  </p>
                  {sessionData.needStatement && (
                    <p className="text-sm text-muted-foreground mt-1 italic">
                      "{sessionData.needStatement}"
                    </p>
                  )}
                  
                  {(sessionData.problemDisappears.length > 0 || sessionData.problemDisappearsCustom) && (
                    <div className="mt-2 text-sm">
                      <span className="text-muted-foreground">When this manifests: </span>
                      <span>{formatList(sessionData.problemDisappears, sessionData.problemDisappearsCustom)}</span>
                    </div>
                  )}
                  
                  {(sessionData.bodySensations.length > 0 || sessionData.bodySensationsCustom) && (
                    <div className="mt-1 text-sm">
                      <span className="text-muted-foreground">Body sensations: </span>
                      <span>{formatList(sessionData.bodySensations, sessionData.bodySensationsCustom)}</span>
                    </div>
                  )}
                  
                  {(sessionData.identityShifts.length > 0 || sessionData.identityShiftsCustom) && (
                    <div className="mt-1 text-sm">
                      <span className="text-muted-foreground">Identity shifts: </span>
                      <span>{formatList(sessionData.identityShifts, sessionData.identityShiftsCustom)}</span>
                    </div>
                  )}
                  
                  {(sessionData.consequenceIfNot.length > 0 || sessionData.consequenceIfNotCustom) && (
                    <div className="mt-1 text-sm">
                      <span className="text-muted-foreground">If not manifested: </span>
                      <span>{formatList(sessionData.consequenceIfNot, sessionData.consequenceIfNotCustom)}</span>
                    </div>
                  )}
                  
                  {(sessionData.bodyReleases.length > 0 || sessionData.bodyReleasesCustom) && (
                    <div className="mt-1 text-sm">
                      <span className="text-muted-foreground">Body releases: </span>
                      <span>{formatList(sessionData.bodyReleases, sessionData.bodyReleasesCustom)}</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <ImageIcon className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Scene
                    </span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <p className="font-medium mt-0.5" data-testid="text-review-scene">
                    {sessionData.sceneText || "No scene description"}
                  </p>
                  {sessionData.avoidHow && (
                    <p className="text-sm text-muted-foreground mt-1">
                      Avoiding "how" - focusing on the end result
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Heart className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Feelings
                    </span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {sessionData.feelingTags.length > 0 ? (
                      sessionData.feelingTags.map((tag, i) => (
                        <span 
                          key={i}
                          className="text-sm px-2 py-0.5 bg-primary/10 text-primary rounded-full"
                        >
                          {tag}
                        </span>
                      ))
                    ) : (
                      <span className="text-muted-foreground text-sm">No feelings selected</span>
                    )}
                  </div>
                  {sessionData.feelingNote && (
                    <p className="text-sm text-muted-foreground mt-2 italic">
                      "{sessionData.feelingNote}"
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Anchor className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Anchor
                    </span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <p className="font-medium mt-0.5" data-testid="text-review-anchor">
                    "{sessionData.anchorPhrase}"
                  </p>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {sessionData.repeatCount} repetitions
                  </p>
                  {sessionData.bodyCuesNote && (
                    <div className="mt-2 text-sm">
                      <span className="text-muted-foreground">Body cues: </span>
                      <span className="italic">"{sessionData.bodyCuesNote}"</span>
                    </div>
                  )}
                  {sessionData.confidenceScore > 0 && (
                    <div className="mt-1 text-sm">
                      <span className="text-muted-foreground">Confidence: </span>
                      <span>{sessionData.confidenceScore}/10</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/30 bg-primary/5 mt-6">
            <CardContent className="p-5 text-center">
              <Sparkles className="w-8 h-8 text-primary mx-auto mb-3" />
              <p className="text-sm text-muted-foreground mb-2">Your practice</p>
              <p className="text-lg font-medium text-foreground" data-testid="text-manifestation-statement">
                "{sessionData.title}"
              </p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <Zap className="w-4 h-4 text-primary" />
                <p className="text-sm text-primary font-medium">
                  "{sessionData.anchorPhrase}"
                </p>
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                {sessionData.repeatCount}x repeats, then {Math.floor(sessionData.timerDuration / 60)} min meditation
              </p>
            </CardContent>
          </Card>
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-lg border-t border-border/50 p-4">
        <div className="max-w-md mx-auto">
          <Button 
            className="w-full h-14 text-base font-semibold rounded-2xl" 
            onClick={onNext}
            data-testid="button-begin-practice"
          >
            Begin Practice
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
