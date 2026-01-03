import { useSession } from "@/lib/session-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ArrowRight, 
  X,
  Sparkles,
  Target,
  AlertCircle,
  Heart,
  Zap,
  User,
  ImageIcon,
  MessageCircle
} from "lucide-react";

interface StepReviewProps {
  onNext: () => void;
  onExit: () => void;
}

function RoadmapSection({ 
  icon: Icon, 
  label, 
  items, 
  customItems,
  emptyText,
  testId
}: { 
  icon: React.ElementType;
  label: string; 
  items: string[]; 
  customItems?: string;
  emptyText?: string;
  testId: string;
}) {
  const allItems = [...items];
  if (customItems) {
    const customArray = customItems.split(',').map(s => s.trim()).filter(Boolean);
    allItems.push(...customArray);
  }
  
  if (allItems.length === 0 && !emptyText) return null;
  
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
          <Icon className="w-4 h-4 text-muted-foreground" />
        </div>
        <div className="w-px flex-1 bg-border mt-2" />
      </div>
      <div className="flex-1 pb-4">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          {label}
        </span>
        <div className="flex flex-wrap gap-1.5 mt-2" data-testid={testId}>
          {allItems.length > 0 ? (
            allItems.map((item, i) => (
              <span 
                key={i}
                className="text-xs px-2.5 py-1 bg-muted text-foreground rounded-full"
              >
                {item}
              </span>
            ))
          ) : emptyText ? (
            <span className="text-sm text-muted-foreground italic">{emptyText}</span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function StepReview({ onNext, onExit }: StepReviewProps) {
  const { sessionData } = useSession();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg px-4 py-3 border-b border-border/50">
        <div className="max-w-md mx-auto flex items-center justify-between gap-2">
          <h1 className="text-lg font-medium">Your Roadmap</h1>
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
        <div className="max-w-md mx-auto space-y-6">
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-5 text-center space-y-4">
              <Sparkles className="w-8 h-8 text-primary mx-auto opacity-80" />
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">Your Manifestation</p>
                <p className="text-lg font-medium text-foreground leading-relaxed" data-testid="text-manifestation-statement">
                  "{sessionData.manifestationStatement || sessionData.title}"
                </p>
              </div>
              {sessionData.anchorPhrase && (
                <div className="pt-3 border-t border-primary/20">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">I Am This Now</p>
                  <p className="text-base font-serif text-foreground leading-relaxed" data-testid="text-anchor-phrase">
                    "{sessionData.anchorPhrase}"
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-4 px-1">
              How You Reframed Your Mind
            </p>
            
            <Card className="border-border/50">
              <CardContent className="p-4 pt-5">
                <RoadmapSection
                  icon={Target}
                  label="When this manifests, what problem disappears?"
                  items={sessionData.problemDisappears || []}
                  customItems={sessionData.problemDisappearsCustom}
                  testId="list-problem-disappears"
                />
                
                <RoadmapSection
                  icon={AlertCircle}
                  label="What happens if you don't manifest this?"
                  items={sessionData.consequenceIfNot || []}
                  customItems={sessionData.consequenceIfNotCustom}
                  testId="list-consequence"
                />
                
                <RoadmapSection
                  icon={Zap}
                  label="Where do you feel tension in your body?"
                  items={sessionData.bodySensations || []}
                  customItems={sessionData.bodySensationsCustom}
                  testId="list-body-sensations"
                />
                
                <RoadmapSection
                  icon={Heart}
                  label="What releases when this manifests?"
                  items={sessionData.bodyReleases || []}
                  customItems={sessionData.bodyReleasesCustom}
                  testId="list-body-releases"
                />
                
                <RoadmapSection
                  icon={User}
                  label="Who do you become?"
                  items={sessionData.identityShifts || []}
                  customItems={sessionData.identityShiftsCustom}
                  testId="list-identity-shifts"
                />
                
                {sessionData.sceneText && (
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                        <ImageIcon className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="w-px flex-1 bg-border mt-2" />
                    </div>
                    <div className="flex-1 pb-4">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Your Scene
                      </span>
                      <p className="text-sm mt-2 text-foreground leading-relaxed" data-testid="text-scene">
                        {sessionData.sceneText}
                      </p>
                    </div>
                  </div>
                )}
                
                {sessionData.feelingTags && sessionData.feelingTags.length > 0 && (
                  <div className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <MessageCircle className="w-4 h-4 text-primary" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Feelings to Embody
                      </span>
                      <div className="flex flex-wrap gap-1.5 mt-2" data-testid="list-feelings">
                        {sessionData.feelingTags.map((tag, i) => (
                          <span 
                            key={i}
                            className="text-xs px-2.5 py-1 bg-primary/10 text-primary rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="text-center pt-2">
            <p className="text-sm text-muted-foreground">
              {sessionData.repeatCount} rounds of anchoring practice
            </p>
          </div>
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-lg border-t border-border/50 p-4">
        <div className="max-w-md mx-auto">
          <Button 
            className="w-full h-14 text-base font-semibold rounded-2xl" 
            onClick={onNext}
            data-testid="button-begin-practice"
          >
            Configure Practice
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
