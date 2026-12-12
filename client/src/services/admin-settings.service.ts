
import api from "./api";

export interface BusinessSettings {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  updatedAt: string;
}

export interface UpdateBusinessSettingsInput {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
}

interface BusinessSettingsResponse {
  success: boolean;
  message: string;
  data: BusinessSettings;
}

export async function getBusinessSettings(): Promise<BusinessSettings> {
  const response = await api.get<BusinessSettingsResponse>(
    "/admin/settings"
  );

  return response.data.data;
}

export async function updateBusinessSettings(
  input: UpdateBusinessSettingsInput
): Promise<BusinessSettings> {
  const response = await api.put<BusinessSettingsResponse>(
    "/admin/settings",
    input
  );

  return response.data.data;
}
