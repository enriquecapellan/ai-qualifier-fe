"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { companiesApi } from "@/lib/api/companies";
import { Company } from "@/lib/types/company";
import { useAuth } from "@/lib/contexts/AuthContext";
import { OnboardingModal } from "@/components/onboarding-modal";
import { AxiosError } from "axios";

export default function HomePage() {
  const [company, setCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
      return;
    }

    if (isAuthenticated) {
      fetchUserCompany();
    }
  }, [isAuthenticated, authLoading, router]);

  const fetchUserCompany = async () => {
    try {
      const userCompany = await companiesApi.getUserCompany();
      setCompany(userCompany);
      setShowOnboarding(false);
    } catch (error) {
      if (error instanceof AxiosError) {
        if (error.status === 404) {
          setShowOnboarding(true);
        } else {
          console.error("Error fetching company:", error);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompanyCreated = (createdCompany: Company) => {
    setCompany(createdCompany);
    setShowOnboarding(false);

    router.push("/dashboard");
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (showOnboarding) {
    return <OnboardingModal onCompanyCreated={handleCompanyCreated} />;
  }

  if (company) {
    router.push("/dashboard");
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Redirecting to dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-lg">Loading...</div>
    </div>
  );
}
