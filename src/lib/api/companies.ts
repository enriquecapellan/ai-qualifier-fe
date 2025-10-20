import { api } from ".";
import { Company } from "../types/company";

export interface CreateCompanyRequest {
  domain: string;
}

export const companiesApi = {
  getUserCompany: async (): Promise<Company> => {
    const response = await api.get<Company>("/companies/me");
    return response.data;
  },

  createCompany: async (data: CreateCompanyRequest): Promise<Company> => {
    const response = await api.post<Company>("/companies", data);
    return response.data;
  },
};
