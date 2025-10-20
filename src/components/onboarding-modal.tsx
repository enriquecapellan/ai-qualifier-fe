"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { companiesApi, CreateCompanyRequest } from "@/lib/api/companies";
import { websocketService, ProgressUpdate } from "@/lib/services/websocket";
import { Company } from "@/lib/types/company";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

const domainSchema = z.object({
  domain: z
    .string()
    .min(1, "Domain is required")
    .regex(
      /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/,
      "Please enter a valid domain (e.g., example.com)"
    ),
});

type DomainFormData = z.infer<typeof domainSchema>;

interface OnboardingModalProps {
  onCompanyCreated: (company: Company) => void;
}

export const OnboardingModal = ({ onCompanyCreated }: OnboardingModalProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [progress, setProgress] = useState<ProgressUpdate | null>(null);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<DomainFormData>({
    resolver: zodResolver(domainSchema),
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      websocketService.connect(token);
    }

    const handleProgressUpdate = (update: ProgressUpdate) => {
      setProgress(update);

      if (update.completed && update.companyId) {
        setTimeout(() => {
          companiesApi
            .getUserCompany()
            .then(onCompanyCreated)
            .catch(console.error);
        }, 1000);
      }

      if (update.error) {
        setError(update.error);
        setIsSubmitting(false);
      }
    };

    const handleError = (error: any) => {
      setError(error.message || "An error occurred");
      setIsSubmitting(false);
    };

    websocketService.on("progress-update", handleProgressUpdate);
    websocketService.on("error", handleError);

    return () => {
      websocketService.off("progress-update", handleProgressUpdate);
      websocketService.off("error", handleError);
      websocketService.disconnect();
    };
  }, [onCompanyCreated]);

  const onSubmit = async (data: DomainFormData) => {
    setIsSubmitting(true);
    setError(null);
    setProgress(null);

    try {
      const createData: CreateCompanyRequest = {
        domain: data.domain
          .toLowerCase()
          .replace(/^https?:\/\//, "")
          .replace(/^www\./, ""),
      };

      await companiesApi.createCompany(createData);
      // The WebSocket will handle progress updates and completion
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create company");
      setIsSubmitting(false);
    }
  };

  const getProgressMessage = () => {
    if (!progress) return "";

    const messages: Record<string, string> = {
      validating: "Validating domain...",
      scraping: "Scraping website...",
      analyzing: "Analyzing company information...",
      creating: "Creating company record...",
      "generating-icp": "Generating Ideal Customer Profile...",
      complete: "Company and ICP created successfully!",
      error: "An error occurred during processing",
    };

    return messages[progress.step] || progress.message;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 shadow-xl">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Welcome to AI Qualifier
          </h2>
          <p className="text-gray-600">
            Let's get started by setting up your company profile
          </p>
        </div>

        {!isSubmitting && !progress && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label
                htmlFor="domain"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Company Domain
              </label>
              <Input
                {...register("domain")}
                type="text"
                id="domain"
                placeholder="example.com"
                disabled={isSubmitting}
              />
              {errors.domain && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.domain.message}
                </p>
              )}
            </div>

            <Button
              variant="primary"
              type="submit"
              disabled={isSubmitting}
              className="w-full"
            >
              {isSubmitting ? "Processing..." : "Create Company Profile"}
            </Button>
          </form>
        )}

        {(isSubmitting || progress) && (
          <div className="space-y-4">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {getProgressMessage()}
              </h3>

              {progress && (
                <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress.progress}%` }}
                  ></div>
                </div>
              )}

              <p className="text-sm text-gray-600">
                This may take a few minutes. Please don't close this window.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{error}</p>
            <Button
              variant="danger"
              onClick={() => {
                setError(null);
                setProgress(null);
                setIsSubmitting(false);
                reset();
              }}
              className="mt-2"
            >
              Try again
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
