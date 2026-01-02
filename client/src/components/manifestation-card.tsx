import { type Manifestation } from "@shared/schema";
import { ChevronRight, Circle, CheckCircle2, PauseCircle, Archive } from "lucide-react";

interface ManifestationCardProps {
  manifestation: Manifestation;
  onClick: () => void;
}

const statusIcons = {
  Active: Circle,
  Paused: PauseCircle,
  Fulfilled: CheckCircle2,
  Archived: Archive,
};

const statusColors = {
  Active: "bg-primary",
  Paused: "bg-amber-500",
  Fulfilled: "bg-emerald-500",
  Archived: "bg-muted-foreground",
};

export function ManifestationCard({ manifestation, onClick }: ManifestationCardProps) {
  const StatusIcon = statusIcons[manifestation.status as keyof typeof statusIcons] || Circle;
  const statusColor = statusColors[manifestation.status as keyof typeof statusColors] || "bg-muted";

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center bg-card rounded-xl overflow-hidden border border-border hover-elevate active-elevate-2 transition-all"
      data-testid={`card-manifestation-${manifestation.id}`}
    >
      <div className={`w-1 self-stretch ${statusColor}`} />
      <div className="flex-1 flex items-center gap-3 px-4 py-4">
        <StatusIcon className={`w-5 h-5 flex-shrink-0 ${
          manifestation.status === "Active" ? "text-primary" :
          manifestation.status === "Fulfilled" ? "text-emerald-500" :
          manifestation.status === "Paused" ? "text-amber-500" :
          "text-muted-foreground"
        }`} />
        <div className="flex-1 text-left min-w-0">
          <h3 className="font-medium text-foreground truncate">
            {manifestation.title}
          </h3>
          <p className="text-sm text-muted-foreground">
            {manifestation.category}
          </p>
        </div>
        <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
      </div>
    </button>
  );
}
