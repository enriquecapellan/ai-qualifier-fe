import React from "react";
import { MetricCard } from "./metric-card";
import { Button } from "@/components/ui/button";
import { ICP } from "@/lib/types/icps";
import { Prospect } from "@/lib/types/prospects";

interface OverviewTabProps {
  icp: ICP | null;
  prospects: Prospect[];
  onGenerateICP: () => void;
  onQualifyProspects: () => void;
}

export function OverviewTab({
  icp,
  prospects,
  onGenerateICP,
  onQualifyProspects,
}: OverviewTabProps) {
  const qualifiedCount = prospects.filter(
    (p) => p.status === "qualified"
  ).length;
  const pendingCount = prospects.filter((p) => p.status === "pending").length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard
          title="Ideal Customer Profile"
          value={icp ? "Generated" : "Not Available"}
          icon="ICP"
          color="blue"
        />
        <MetricCard
          title="Qualified Prospects"
          value={qualifiedCount}
          icon="✓"
          color="green"
        />
        <MetricCard
          title="Pending Analysis"
          value={pendingCount}
          icon="⏳"
          color="yellow"
        />
      </div>

      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {!icp && (
            <Button onClick={onGenerateICP} className="w-full">
              Generate New ICP
            </Button>
          )}
          <Button
            variant="success"
            onClick={onQualifyProspects}
            className="w-full"
            disabled={!icp}
            title={!icp ? "Generate an ICP first" : undefined}
          >
            Qualify New Prospects
          </Button>
        </div>
      </div>
    </div>
  );
}
