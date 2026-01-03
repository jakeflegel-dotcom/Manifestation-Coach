import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ManifestationCard } from "@/components/manifestation-card";
import { type Manifestation, type SessionLog, manifestationStatuses } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Play, Clock, CheckCircle2, Sparkles } from "lucide-react";

interface LibraryProps {
  onPractice: (manifestation: Manifestation) => void;
}

export default function Library({ onPractice }: LibraryProps) {
  const [, setLocation] = useLocation();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const { data: manifestations, isLoading } = useQuery<Manifestation[]>({
    queryKey: ["/api/manifestations"],
  });

  const { data: sessions } = useQuery<SessionLog[]>({
    queryKey: ["/api/sessions", selectedId],
    enabled: !!selectedId,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return apiRequest("PATCH", `/api/manifestations/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/manifestations"] });
    },
  });

  const filtered = manifestations?.filter((m) => {
    if (filter === "all") return true;
    return m.status === filter;
  }) || [];

  const selected = manifestations?.find((m) => m.id === selectedId);

  const manifestationSessions = sessions?.filter(
    (s) => s.manifestationId === selectedId
  ) || [];

  if (selectedId && selected) {
    return (
      <div className="min-h-screen pb-20 bg-background">
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg px-4 py-3 border-b border-border/50">
          <div className="max-w-md mx-auto flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSelectedId(null)}
              data-testid="button-back-library"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-semibold truncate">{selected.title}</h1>
          </div>
        </header>

        <main className="px-4 py-6">
          <div className="max-w-md mx-auto space-y-6">
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <Badge variant="secondary">{selected.category}</Badge>
                  <Badge variant={selected.needWant === "need" ? "default" : "outline"}>
                    {selected.needWant === "need" ? "Need" : "Want"}
                  </Badge>
                  <Badge variant="outline">{selected.timeHorizon}</Badge>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">
                    Status
                  </label>
                  <Select
                    value={selected.status}
                    onValueChange={(value) =>
                      updateStatusMutation.mutate({ id: selected.id, status: value })
                    }
                  >
                    <SelectTrigger data-testid="select-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {manifestationStatuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  className="w-full h-12 rounded-xl"
                  onClick={() => onPractice(selected)}
                  disabled={selected.status !== "Active"}
                  data-testid="button-practice-now"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Practice This Now
                </Button>
              </CardContent>
            </Card>

            <Tabs defaultValue="details">
              <TabsList className="w-full">
                <TabsTrigger value="details" className="flex-1">Details</TabsTrigger>
                <TabsTrigger value="history" className="flex-1">History</TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="mt-4 space-y-4">
                {selected.sceneText && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Scene
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="font-serif text-lg italic leading-relaxed">
                        "{selected.sceneText}"
                      </p>
                    </CardContent>
                  </Card>
                )}

                {selected.feelingTags && selected.feelingTags.length > 0 && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Feelings
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {selected.feelingTags.map((tag) => (
                          <Badge key={tag} variant="secondary">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      {selected.feelingNote && (
                        <p className="mt-3 text-sm text-muted-foreground">
                          {selected.feelingNote}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Anchor Phrase
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="font-serif text-xl text-center">
                      "{selected.anchorPhrase}"
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="history" className="mt-4">
                {manifestationSessions.length > 0 ? (
                  <div className="space-y-3">
                    {manifestationSessions.map((session) => (
                      <Card key={session.id}>
                        <CardContent className="p-4 flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <CheckCircle2 className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">
                              {new Date(session.dateTime!).toLocaleDateString("en-US", {
                                weekday: "short",
                                month: "short",
                                day: "numeric",
                              })}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {Math.floor(session.durationSeconds / 60)}m
                              </span>
                              <span>Confidence: {session.confidenceScore}/10</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Sparkles className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                      <p className="text-muted-foreground">
                        No sessions yet. Start practicing!
                      </p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 bg-background">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg px-4 py-3 border-b border-border/50">
        <div className="max-w-md mx-auto flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/")}
            data-testid="button-back-home"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-semibold">Library</h1>
        </div>
      </header>

      <main className="px-4 py-6">
        <div className="max-w-md mx-auto space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
            <Button
              variant={filter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("all")}
              className="flex-shrink-0"
              data-testid="filter-all"
            >
              All
            </Button>
            {manifestationStatuses.map((status) => (
              <Button
                key={status}
                variant={filter === status ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter(status)}
                className="flex-shrink-0"
                data-testid={`filter-${status.toLowerCase()}`}
              >
                {status}
              </Button>
            ))}
          </div>

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          ) : filtered.length > 0 ? (
            <div className="space-y-2">
              {filtered.map((m) => (
                <ManifestationCard
                  key={m.id}
                  manifestation={m}
                  onClick={() => setSelectedId(m.id)}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                  <Sparkles className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="text-lg font-medium mb-2">
                  {filter === "all"
                    ? "No manifestations yet"
                    : `No ${filter.toLowerCase()} manifestations`}
                </p>
                <p className="text-sm text-muted-foreground">
                  {filter === "all"
                    ? "Start a session to create your first manifestation"
                    : "Change the filter to see other manifestations"}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
