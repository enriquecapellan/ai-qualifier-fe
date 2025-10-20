"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/contexts/AuthContext";
import { Prospect, ICP, Company } from "@/lib/types";
import { icpsApi, companiesApi, prospectsApi } from "@/lib/api";

// Import components
import { Header } from "@/components/layout/header";
import { PageContainer } from "@/components/layout/page-container";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Card, CardHeader } from "@/components/ui/card";
import { Tabs, TabContent } from "@/components/tabs";
import { CompanyOverview } from "./components/company-overview";
import { OverviewTab } from "./components/overview-tab";
import { EmptyState } from "./components/empty-state";
import { ProspectsTable } from "./components/prospects-table";
import { QualifyProspectsModal } from "@/components/qualify-prospects-modal";
import { ProspectDetailsModal } from "@/components/prospect-details-modal";

type TabId = "overview" | "icp" | "prospects";
type Tab = {
  id: TabId;
  name: string;
  icon?: string;
};

export default function DashboardPage() {
  const { user, logout, isLoading } = useAuth();
  const [company, setCompany] = useState<Company | null>(null);
  const [icp, setIcp] = useState<ICP | null>(null);
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [loadingCompany, setLoadingCompany] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [isQualifyModalOpen, setIsQualifyModalOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedProspect, setSelectedProspect] = useState<Prospect | null>(
    null
  );
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);

  const tabs: Tab[] = [
    { id: "overview", name: "Overview", icon: "📊" },
    { id: "icp", name: "Ideal Customer Profile", icon: "🎯" },
    { id: "prospects", name: "Prospects", icon: "👥" },
  ];

  const handleViewProspect = (p: Prospect) => {
    setSelectedProspect(p);
    setDetailsOpen(true);
  };

  const handleRegenerateProspect = async (p: Prospect) => {
    if (!company) return;
    setRegeneratingId(p.id);
    try {
      const result = await prospectsApi.qualifyDomains(company.id, {
        domains: p.domain,
      });
      const updated = result.prospects.find((x) => x.domain === p.domain);
      if (updated) {
        setProspects((prev) =>
          prev.map((item) => (item.id === p.id ? updated : item))
        );
        // also update modal if currently open on this prospect
        if (selectedProspect?.id === p.id) setSelectedProspect(updated);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setRegeneratingId(null);
    }
  };

  useEffect(() => {
    if (user) fetchCompany();
  }, [user]);

  const fetchCompany = async () => {
    try {
      const userCompany = await companiesApi.getUserCompany();
      setCompany(userCompany);

      const icp = await icpsApi.getICPByCompanyId(userCompany.id);
      setIcp(icp);

      const prospectsData = await prospectsApi.getProspects(userCompany.id);
      setProspects(prospectsData);
    } catch (error) {
      console.error("Error fetching company:", error);
    } finally {
      setLoadingCompany(false);
    }
  };

  const handleGenerateICP = async () => {
    if (!company) return;
    try {
      const newIcp = await icpsApi.generateICP(company.id);
      setIcp(newIcp);
      setActiveTab("icp");
    } catch (e) {
      console.error(e);
    }
  };

  const handleQualifyProspects = () => {
    setIsQualifyModalOpen(true);
  };

  const handleAddProspects = () => {
    setIsQualifyModalOpen(true);
  };

  const handleProspectsQualified = (newProspects: Prospect[]) => {
    setProspects((prev) => [...prev, ...newProspects]);
    setActiveTab("prospects"); // Switch to prospects tab to show results
  };

  if (isLoading || loadingCompany) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} onLogout={logout} />

      <PageContainer>
        {company && <CompanyOverview company={company} />}

        <Card>
          <CardHeader>
            <Tabs
              tabs={tabs}
              activeTab={activeTab}
              onTabChange={setActiveTab}
            />
          </CardHeader>

          <TabContent>
            {activeTab === "overview" && (
              <OverviewTab
                icp={icp}
                prospects={prospects}
                onGenerateICP={handleGenerateICP}
                onQualifyProspects={handleQualifyProspects}
              />
            )}

            {activeTab === "icp" && (
              <div className="space-y-6">
                {icp ? (
                  <>
                    <div className="bg-blue-50 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-blue-900 mb-2">
                        {icp.title}
                      </h3>
                      <p className="text-blue-800">{icp.description}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-white border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900 mb-3">
                          Company Size Range
                        </h4>
                        <p className="text-gray-600">
                          {icp.companySizeRange || "Not specified"}
                        </p>
                      </div>
                      <div className="bg-white border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900 mb-3">
                          Revenue Range
                        </h4>
                        <p className="text-gray-600">
                          {icp.revenueRange || "Not specified"}
                        </p>
                      </div>
                    </div>

                    {icp.personas && (
                      <div className="bg-white border border-gray-200 rounded-lg p-6">
                        <h4 className="font-semibold text-gray-900 mb-4">
                          Buyer Personas
                        </h4>
                        <div className="space-y-4">
                          {Array.isArray(icp.personas) &&
                            icp.personas.map((persona: any, index: number) => (
                              <div
                                key={index}
                                className="border-l-4 border-blue-500 pl-4"
                              >
                                <h5 className="font-medium text-gray-900">
                                  {persona.role}
                                </h5>
                                <p className="text-gray-600 text-sm">
                                  {persona.department}
                                </p>
                                <p className="text-gray-700 mt-1">
                                  {persona.painPoints}
                                </p>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <EmptyState
                    icon="🎯"
                    title="No ICP Generated Yet"
                    description="Generate your Ideal Customer Profile to start qualifying prospects."
                    buttonText="Generate ICP"
                    onButtonClick={handleGenerateICP}
                  />
                )}
              </div>
            )}

            {activeTab === "prospects" && (
              <>
                {prospects.length > 0 ? (
                  <ProspectsTable
                    prospects={prospects}
                    regeneratingId={regeneratingId}
                    onAddProspects={handleAddProspects}
                    onViewProspect={handleViewProspect}
                    onRegenerateProspect={handleRegenerateProspect}
                  />
                ) : (
                  <EmptyState
                    icon="👥"
                    title="No Prospects Yet"
                    description="Start qualifying prospects by adding domain names to analyze."
                    buttonText="Add Prospects"
                    onButtonClick={handleAddProspects}
                  />
                )}
              </>
            )}
          </TabContent>
        </Card>
      </PageContainer>

      {company && (
        <>
          <QualifyProspectsModal
            isOpen={isQualifyModalOpen}
            onClose={() => setIsQualifyModalOpen(false)}
            companyId={company.id}
            onProspectsQualified={handleProspectsQualified}
          />
          <ProspectDetailsModal
            isOpen={detailsOpen}
            onClose={() => setDetailsOpen(false)}
            companyId={company.id}
            prospect={selectedProspect}
            onProspectUpdated={(updated) => {
              setProspects((prev) =>
                prev.map((p) => (p.id === updated.id ? updated : p))
              );
              setSelectedProspect(updated);
            }}
          />
        </>
      )}
    </div>
  );
}
