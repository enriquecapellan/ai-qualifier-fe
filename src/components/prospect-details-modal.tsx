"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Prospect } from "@/lib/types/prospects";
import { prospectsApi } from "@/lib/api/prospects";
import { ValueView, humanizeKey } from "./key-value-view";

interface ProspectDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  companyId: string;
  prospect: Prospect | null;
  onProspectUpdated: (updated: Prospect) => void;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "qualified":
      return "bg-green-100 text-green-800";
    case "rejected":
      return "bg-red-100 text-red-800";
    case "pending":
      return "bg-yellow-100 text-yellow-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

export function ProspectDetailsModal({
  isOpen,
  onClose,
  companyId,
  prospect,
  onProspectUpdated,
}: ProspectDetailsModalProps) {
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !prospect) return null;

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    setError(null);
    try {
      // Reuse the qualify endpoint with a single domain
      const result = await prospectsApi.qualifyDomains(companyId, {
        domains: prospect.domain,
      });
      // Find the matching domain in response and notify parent
      const updated = result.prospects.find(
        (p) => p.domain === prospect.domain
      );
      if (updated) onProspectUpdated(updated);
    } catch (e: any) {
      setError(e?.response?.data?.message || "Failed to regenerate prospect");
    } finally {
      setIsRegenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            Prospect Details
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18 18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)] space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="text-sm text-gray-500 mb-1">Domain</div>
              <div className="text-base font-medium text-gray-900">
                {prospect.domain}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500 mb-1">Status</div>
              <div
                className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full
                ${getStatusColor(prospect.status)}`}
              >
                {prospect.status}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500 mb-1">Score</div>
              <div className="text-base font-medium">
                {prospect.qualificationScore
                  ? `${prospect.qualificationScore}%`
                  : "N/A"}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-500 mb-1">Created</div>
              <div className="text-base font-medium">
                {new Date(prospect.createdAt).toLocaleString()}
              </div>
            </div>
          </div>

          <div>
            <div className="text-sm font-semibold text-gray-900 mb-2">
              Explanation
            </div>
            <div className="text-sm text-gray-700 whitespace-pre-wrap">
              {prospect.explanation || "No explanation available"}
            </div>
          </div>

          <div>
            <div className="text-sm font-semibold text-gray-900 mb-2">
              Enriched Data
            </div>
            {prospect.enrichedData &&
            Object.keys(prospect.enrichedData).length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {Object.entries(prospect.enrichedData).map(([key, value]) => (
                  <div
                    key={key}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 bg-gray-50 border border-gray-200 rounded-md"
                  >
                    <div className="text-xs sm:text-sm font-medium text-gray-700">
                      {humanizeKey(key)}
                    </div>
                    <div className="sm:col-span-2">
                      <ValueView value={value} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-gray-500">
                No enriched data available
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3 text-sm text-red-700">
              {error}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={isRegenerating}
          >
            Close
          </Button>
          <Button onClick={handleRegenerate} disabled={isRegenerating}>
            {isRegenerating ? "Regenerating..." : "Regenerate"}
          </Button>
        </div>
      </div>
    </div>
  );
}
