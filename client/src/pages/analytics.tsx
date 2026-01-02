import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { type AnalyticsData } from "@shared/schema";
import { Calendar, TrendingUp, Heart, BarChart3, Target, Lightbulb } from "lucide-react";

export default function Analytics() {
  const { data: analytics, isLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/analytics"],
  });

  const currentMonth = new Date().toLocaleDateString("en-US", { month: "long" });
  const daysInMonth = new Date(
    new Date().getFullYear(),
    new Date().getMonth() + 1,
    0
  ).getDate();

  const topEmotions = analytics?.emotionFrequency
    ? Object.entries(analytics.emotionFrequency)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
    : [];

  const maxEmotionCount = topEmotions.length > 0 ? topEmotions[0][1] : 1;

  const topCategories = analytics?.categoryFocus
    ? Object.entries(analytics.categoryFocus)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
    : [];

  const maxCategoryCount = topCategories.length > 0 ? topCategories[0][1] : 1;

  return (
    <div className="min-h-screen pb-20 bg-background">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg px-4 py-3 border-b border-border/50">
        <div className="max-w-md mx-auto">
          <h1 className="text-xl font-semibold">Analytics</h1>
        </div>
      </header>

      <main className="px-4 py-6">
        <div className="max-w-md mx-auto space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span className="text-sm text-muted-foreground">This Month</span>
                </div>
                {isLoading ? (
                  <Skeleton className="h-10 w-16" />
                ) : (
                  <p className="text-3xl font-bold" data-testid="text-days-this-month">
                    {analytics?.daysThisMonth || 0}
                  </p>
                )}
                <p className="text-sm text-muted-foreground">days practiced</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <span className="text-sm text-muted-foreground">Avg Confidence</span>
                </div>
                {isLoading ? (
                  <Skeleton className="h-10 w-16" />
                ) : (
                  <p className="text-3xl font-bold" data-testid="text-avg-confidence">
                    {analytics?.averageConfidence?.toFixed(1) || "0.0"}
                  </p>
                )}
                <p className="text-sm text-muted-foreground">out of 10</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <BarChart3 className="w-4 h-4 text-primary" />
                {currentMonth} Practice
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-24 w-full" />
              ) : (
                <div className="flex items-end gap-1 h-24">
                  {Array.from({ length: daysInMonth }, (_, i) => {
                    const day = i + 1;
                    const practiced = analytics?.monthlyPractice?.find(
                      (p) => p.day === day
                    )?.practiced;
                    const isToday = day === new Date().getDate();
                    const isFuture = day > new Date().getDate();

                    return (
                      <div
                        key={day}
                        className={`flex-1 rounded-t transition-all ${
                          practiced
                            ? "bg-primary"
                            : isFuture
                            ? "bg-muted/30"
                            : "bg-muted"
                        } ${isToday ? "ring-2 ring-primary ring-offset-1" : ""}`}
                        style={{
                          height: practiced ? "100%" : "20%",
                          minHeight: "8px",
                        }}
                        title={`Day ${day}${practiced ? " - practiced" : ""}`}
                        data-testid={`bar-day-${day}`}
                      />
                    );
                  })}
                </div>
              )}
              <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                <span>1</span>
                <span>{Math.ceil(daysInMonth / 2)}</span>
                <span>{daysInMonth}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Heart className="w-4 h-4 text-primary" />
                Most-Used Emotions
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ) : topEmotions.length > 0 ? (
                <div className="space-y-3">
                  {topEmotions.map(([emotion, count]) => (
                    <div key={emotion} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{emotion}</span>
                        <span className="text-muted-foreground">{count}</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{
                            width: `${(count / maxEmotionCount) * 100}%`,
                          }}
                          data-testid={`bar-emotion-${emotion.toLowerCase()}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Complete some sessions to see your emotion patterns
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Target className="w-4 h-4 text-primary" />
                Focus Areas
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ) : topCategories.length > 0 ? (
                <div className="space-y-3">
                  {topCategories.map(([category, count]) => (
                    <div key={category} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{category}</span>
                        <span className="text-muted-foreground">{count} sessions</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent rounded-full transition-all"
                          style={{
                            width: `${(count / maxCategoryCount) * 100}%`,
                          }}
                          data-testid={`bar-category-${category.toLowerCase().replace(/\//g, '-')}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Complete some sessions to see your focus areas
                </p>
              )}
            </CardContent>
          </Card>

          {analytics?.tendencies && analytics.tendencies.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Lightbulb className="w-4 h-4 text-primary" />
                  Your Tendencies
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics.tendencies.map((tendency, index) => (
                    <div key={index} className="p-3 rounded-lg bg-muted/50">
                      <p className="font-medium text-sm">{tendency.label}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {tendency.description}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-4xl font-bold text-primary" data-testid="text-total-sessions-analytics">
                {analytics?.totalSessions || 0}
              </p>
              <p className="text-sm text-muted-foreground">
                total sessions completed
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
