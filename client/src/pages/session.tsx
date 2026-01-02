import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { SessionFlow } from "@/components/session/session-flow";
import { useSession } from "@/lib/session-context";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { type Settings, type Manifestation, type InsertManifestation, type InsertSessionLog } from "@shared/schema";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Session() {
  const [, setLocation] = useLocation();
  const { sessionData, endSession, isInSession, sessionMode } = useSession();
  const { toast } = useToast();
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: settings } = useQuery<Settings>({
    queryKey: ["/api/settings"],
  });

  const createManifestationMutation = useMutation({
    mutationFn: async (data: InsertManifestation) => {
      const res = await apiRequest("POST", "/api/manifestations", data);
      return res.json() as Promise<Manifestation>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/manifestations"] });
    },
  });

  const updateManifestationMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertManifestation> }) => {
      return apiRequest("PATCH", `/api/manifestations/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/manifestations"] });
    },
  });

  const incrementPracticeMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("POST", `/api/manifestations/${id}/practice`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/manifestations"] });
    },
  });

  const createSessionLogMutation = useMutation({
    mutationFn: async (data: InsertSessionLog) => {
      return apiRequest("POST", "/api/sessions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/session-history"] });
      queryClient.invalidateQueries({ queryKey: ["/api/streak"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics"] });
    },
  });

  const handleComplete = async (saveToLibrary: boolean) => {
    setIsSubmitting(true);

    try {
      let manifestationId = sessionData.manifestationId;

      if (saveToLibrary) {
        if (!manifestationId) {
          const newManifestation = await createManifestationMutation.mutateAsync({
            title: sessionData.title,
            category: sessionData.category,
            needWant: sessionData.needWant,
            timeHorizon: sessionData.timeHorizon,
            sceneText: sessionData.sceneText || null,
            feelingTags: sessionData.feelingTags,
            feelingNote: sessionData.feelingNote || null,
            anchorPhrase: sessionData.anchorPhrase,
            status: "Active",
            sessionSnapshot: JSON.stringify(sessionData),
          });
          manifestationId = newManifestation.id;
        } else {
          await updateManifestationMutation.mutateAsync({
            id: manifestationId,
            data: {
              sceneText: sessionData.sceneText || null,
              feelingTags: sessionData.feelingTags,
              feelingNote: sessionData.feelingNote || null,
              anchorPhrase: sessionData.anchorPhrase,
              sessionSnapshot: JSON.stringify(sessionData),
            },
          });
        }
        
        if (manifestationId) {
          await incrementPracticeMutation.mutateAsync(manifestationId);
        }
      }

      await createSessionLogMutation.mutateAsync({
        manifestationId: manifestationId || null,
        durationSeconds: sessionData.timerDuration,
        confidenceScore: sessionData.confidenceScore,
        bodyCuesNote: sessionData.bodyCuesNote || null,
        emotionsUsed: sessionData.feelingTags,
        manifestationTitle: sessionData.manifestationStatement || sessionData.title,
        manifestationCategory: sessionData.category,
        sessionSnapshot: JSON.stringify(sessionData),
      });

      const toastDescription = sessionMode === 'practice' 
        ? "Your practice has been recorded."
        : saveToLibrary 
          ? "Your manifestation has been saved to your library." 
          : "Your practice has been recorded.";

      toast({
        title: "Session complete",
        description: toastDescription,
      });

      endSession();
      setLocation("/");
    } catch (error) {
      console.error("Failed to save session:", error);
      toast({
        title: "Error",
        description: "Failed to save your session. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExit = () => {
    setShowExitDialog(true);
  };

  const confirmExit = () => {
    endSession();
    setLocation("/");
  };

  if (!isInSession) {
    setLocation("/");
    return null;
  }

  return (
    <>
      <SessionFlow
        onComplete={handleComplete}
        onExit={handleExit}
        isSubmitting={isSubmitting}
      />

      <AlertDialog open={showExitDialog} onOpenChange={setShowExitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Exit Session?</AlertDialogTitle>
            <AlertDialogDescription>
              Your progress in this session will not be saved. Are you sure you want to exit?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-exit">
              Continue Session
            </AlertDialogCancel>
            <AlertDialogAction onClick={confirmExit} data-testid="button-confirm-exit">
              Exit
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
