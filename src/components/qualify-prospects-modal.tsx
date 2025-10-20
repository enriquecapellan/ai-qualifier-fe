"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";

import {
  prospectsApi,
  QualifyDomainsRequest,
  QualificationResult,
} from "@/lib/api/prospects";
import { Prospect } from "@/lib/types/prospects";

const domainsSchema = z.object({
  domains: z
    .string()
    .min(1, "At least one domain is required")
    .refine((value) => {
      const domainList = value.split(",").map((d) => d.trim());
      return domainList.every((domain) => {
        // Basic domain validation
        const domainRegex =
          /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/;
        return domainRegex.test(domain);
      });
    }, "Please enter valid domains separated by commas (e.g., example.com, test.org)"),
});

type DomainsFormData = z.infer<typeof domainsSchema>;

interface QualifyProspectsModalProps {
  isOpen: boolean;
  onClose: () => void;
  companyId: string;
  onProspectsQualified: (prospects: Prospect[]) => void;
}

export function QualifyProspectsModal({
  isOpen,
  onClose,
  companyId,
  onProspectsQualified,
}: QualifyProspectsModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [qualificationResult, setQualificationResult] =
    useState<QualificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<DomainsFormData>({
    resolver: zodResolver(domainsSchema),
  });

  const domainsValue = watch("domains");

  const onSubmit = async (data: DomainsFormData) => {
    setIsSubmitting(true);
    setError(null);
    setQualificationResult(null);

    try {
      const requestData: QualifyDomainsRequest = {
        domains: data.domains,
      };

      const result = await prospectsApi.qualifyDomains(companyId, requestData);
      setQualificationResult(result);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to qualify prospects");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    reset();
    setError(null);
    setQualificationResult(null);
    onClose();
  };

  const handleDone = () => {
    if (qualificationResult) {
      onProspectsQualified(qualificationResult.prospects);
    }
    handleClose();
  };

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

  const getScoreColor = (score: string | null) => {
    if (!score) return "text-gray-500";
    const numScore = parseFloat(score);
    if (numScore >= 80) return "text-green-600";
    if (numScore >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">
              Qualify Prospects
            </h2>
            <Button
              variant="secondary"
              onClick={handleClose}
              disabled={isSubmitting}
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
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {!qualificationResult ? (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <label
                  htmlFor="domains"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Domain Names
                </label>
                <textarea
                  {...register("domains")}
                  id="domains"
                  rows={4}
                  placeholder="Enter domain names separated by commas&#10;Example: example.com, test.org, demo.net"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  disabled={isSubmitting}
                />
                {errors.domains && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.domains.message}
                  </p>
                )}
                <p className="mt-2 text-sm text-gray-500">
                  Enter multiple domains separated by commas. Each domain will
                  be analyzed against your ICP.
                </p>
              </div>

              {domainsValue && (
                <div className="bg-blue-50 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-blue-900 mb-2">
                    Preview
                  </h4>
                  <div className="text-sm text-blue-800">
                    <p className="mb-1">Domains to analyze:</p>
                    <ul className="list-disc list-inside space-y-1">
                      {domainsValue.split(",").map((domain, index) => (
                        <li key={index} className="font-mono">
                          {domain.trim()}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <div className="flex justify-end space-x-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleClose}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Analyzing..." : "Qualify Prospects"}
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              {/* Summary */}
              <div className="bg-green-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-green-900 mb-4">
                  Qualification Complete!
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-900">
                      {qualificationResult.summary.total}
                    </div>
                    <div className="text-sm text-green-700">Total</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-900">
                      {qualificationResult.summary.qualified}
                    </div>
                    <div className="text-sm text-green-700">Qualified</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-900">
                      {qualificationResult.summary.rejected}
                    </div>
                    <div className="text-sm text-green-700">Rejected</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-900">
                      {typeof qualificationResult.summary.averageScore ===
                      "number"
                        ? qualificationResult.summary.averageScore.toFixed(1)
                        : qualificationResult.summary.averageScore}
                      %
                    </div>
                    <div className="text-sm text-green-700">Avg Score</div>
                  </div>
                </div>
              </div>

              {/* Results Table */}
              <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
                  <h4 className="text-sm font-medium text-gray-900">
                    Qualification Results
                  </h4>
                </div>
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
                          Explanation
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {qualificationResult.prospects.map((prospect) => (
                        <tr key={prospect.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {prospect.domain}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                                prospect.status
                              )}`}
                            >
                              {prospect.status}
                            </span>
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
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-600 max-w-xs truncate">
                              {prospect.explanation ||
                                "No explanation available"}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleDone}>Done</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
