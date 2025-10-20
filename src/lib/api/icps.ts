import { api } from ".";
import { ICP } from "../types/icps";

export const icpsApi = {
  getICP: async (id: string): Promise<ICP> => {
    const response = await api.get<ICP>(`/icps/${id}`);
    return response.data;
  },
  generateICP: async (companyId: string): Promise<ICP> => {
    const response = await api.post<ICP>(`/icps/generate/${companyId}`);
    return response.data;
  },
  getICPByCompanyId: async (companyId: string): Promise<ICP> => {
    const response = await api.get<ICP>(`/icps/company/${companyId}`);
    return response.data;
  },
};
