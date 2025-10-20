import React from "react";
import { StatusBadge } from "@/components/ui/status-badge";
import { Prospect } from "@/lib/types/prospects";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

interface ProspectsTableProps {
  prospects: Prospect[];
  regeneratingId: string | null;
  onAddProspects: () => void;
  onViewProspect: (p: Prospect) => void;
  onRegenerateProspect: (p: Prospect) => void;
}

const getScoreColor = (score: string | null) => {
  if (!score) return "text-gray-500";
  const numScore = parseFloat(score);
  if (numScore >= 80) return "text-green-600";
  if (numScore >= 60) return "text-yellow-600";
  return "text-red-600";
};

export function ProspectsTable({
  prospects,
  regeneratingId,
  onAddProspects,
  onViewProspect,
  onRegenerateProspect,
}: ProspectsTableProps) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">
          Prospects ({prospects.length})
        </h3>
        <Button variant="success" onClick={onAddProspects}>
          Add New Prospects
        </Button>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Domain
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {prospects.map((prospect) => (
                <tr key={prospect.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {prospect.domain}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StatusBadge status={prospect.status} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`text-sm font-medium ${getScoreColor(
                        prospect.qualificationScore
                      )}`}
                    >
                      {prospect.qualificationScore
                        ? `${prospect.qualificationScore}%`
                        : "N/A"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(prospect.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => onViewProspect(prospect)}
                    >
                      View
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => onRegenerateProspect(prospect)}
                      disabled={regeneratingId === prospect.id}
                    >
                      {regeneratingId === prospect.id
                        ? "Regenerating..."
                        : "Regenerate"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
