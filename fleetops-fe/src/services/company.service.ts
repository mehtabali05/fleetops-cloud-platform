import { axios } from "@/configs/axios.config";

export interface CompanySettings {
  id: string;
  name: string;
  address: string | null;
  imageUrl: string | null;
  email: string | null;
  phoneNumber: string | null;
  website: string | null;
}

export type UpdateCompanySettingsPayload = Partial<Omit<CompanySettings, "id">>;

export const companyService = {
  getSettings: () =>
    axios.get<CompanySettings>("/company-settings").then((res) => res.data),

  updateSettings: (payload: UpdateCompanySettingsPayload) =>
    axios.patch<CompanySettings>("/company-settings", payload).then((res) => res.data),

  uploadLogo: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return axios
      .post<{ url: string }>("/upload/image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      .then((res) => res.data);
  },
};
