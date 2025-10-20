import { api } from ".";
import { Prospect } from "../types/prospects";

export interface QualifyDomainsRequest {
  domains: string; // Comma-separated list of domains
}

export interface QualificationResult {
  prospects: Prospect[];
  summary: {
    total: number;
    qualified: number;
    rejected: number;
    pending: number;
    averageScore: number | string;
  };
}

export const prospectsApi = {
  getProspects: async (companyId: string): Promise<Prospect[]> => {
    const response = await api.get<Prospect[]>(`/prospects/${companyId}`);
    return response.data;
  },

  qualifyDomains: async (
    companyId: string,
    data: QualifyDomainsRequest
  ): Promise<QualificationResult> => {
    const response = await api.post<QualificationResult>(
      `/prospects/qualify/${companyId}`,
      data
    );
    return response.data;
  },
};
