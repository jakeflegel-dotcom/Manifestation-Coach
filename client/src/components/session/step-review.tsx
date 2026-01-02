import { useSession } from "@/lib/session-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ImageIcon, 
  Heart, 
  ArrowRight, 
  X,
  Sparkles
} from "lucide-react";

interface StepReviewProps {
  onNext: () => void;
  onExit: () => void;
}

export function StepReview({ onNext, onExit }: StepReviewProps) {
  const { sessionData } = useSession();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg px-4 py-3 border-b border-border/50">
        <div className="max-w-md mx-auto flex items-center justify-between gap-2">
          <h1 className="text-lg font-medium">Ready to Practice</h1>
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

      <main className="flex-1 px-4 py-8 overflow-y-auto pb-32">
        <div className="max-w-md mx-auto space-y-6">
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-6 text-center">
              <Sparkles className="w-10 h-10 text-primary mx-auto mb-4 opacity-80" />
              <p className="text-sm text-muted-foreground mb-3">Your manifestation</p>
              <p className="text-xl font-medium text-foreground leading-relaxed" data-testid="text-manifestation-statement">
                "{sessionData.manifestationStatement || sessionData.title}"
              </p>
            </CardContent>
          </Card>

          <div className="grid gap-4">
            <Card className="border-border/50">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-9 h-9 rounded-full bg-muted flex items-center justify-center">
                    <ImageIcon className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Scene
                    </span>
                    <p className="text-sm mt-1" data-testid="text-review-scene">
                      {sessionData.sceneText || "Visualize your desired reality"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-9 h-9 rounded-full bg-muted flex items-center justify-center">
                    <Heart className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Feelings
                    </span>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {sessionData.feelingTags.length > 0 ? (
                        sessionData.feelingTags.map((tag, i) => (
                          <span 
                            key={i}
                            className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full"
                          >
                            {tag}
                          </span>
                        ))
                      ) : (
                        <span className="text-muted-foreground text-sm">Peace, gratitude, joy</span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="text-center pt-4">
            <p className="text-sm text-muted-foreground">
              {sessionData.repeatCount} rounds of practice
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
            Begin Practice
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </footer>
    </div>
  );
}
