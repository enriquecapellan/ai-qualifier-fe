import React from "react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Company } from "@/lib/types/company";

interface CompanyOverviewProps {
  company: Company;
}

export function CompanyOverview({ company }: CompanyOverviewProps) {
  return (
    <Card className="mb-8">
      <CardHeader>
        <h2 className="text-lg font-semibold text-gray-900">
          Company Overview
        </h2>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              Company Name
            </h3>
            <p className="text-lg font-semibold text-gray-900">
              {company.name || "N/A"}
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              Domain
            </h3>
            <p className="text-lg font-semibold text-gray-900">
              {company.domain}
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              Created
            </h3>
            <p className="text-lg font-semibold text-gray-900">
              {new Date(company.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        {company.summary && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-2">
              Summary
            </h3>
            <p className="text-gray-700 leading-relaxed">{company.summary}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
