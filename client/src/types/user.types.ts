
import api from "../services/api";

export interface LaundryService {
  serviceId: number;
  name: string;
  description: string | null;
  category: string;
  price: number;
  unit: string;
  estimatedDuration: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface ServiceInput {
  name: string;
  description: string;
  category: string;
  price: number;
  unit: string;
  estimatedDuration: string;
}

interface ServiceResponse {
  success: boolean;
  message: string;
  data: {
    service: LaundryService;
  };
}

interface ServicesResponse {
  success: boolean;
  message: string;
  data: {
    services: LaundryService[];
  };
}

export async function getServices(): Promise<LaundryService[]> {
  const response = await api.get<ServicesResponse>("/services");
  return response.data.data.services;
}

export async function getService(
  serviceId: number
): Promise<LaundryService> {
  const response = await api.get<ServiceResponse>(
    `/services/${serviceId}`
  );

  return response.data.data.service;
}

export async function createService(
  input: ServiceInput
): Promise<LaundryService> {
  const response = await api.post<ServiceResponse>(
    "/services",
    input
  );

  return response.data.data.service;
}

export async function updateService(
  serviceId: number,
  input: ServiceInput
): Promise<LaundryService> {
  const response = await api.put<ServiceResponse>(
    `/services/${serviceId}`,
    input
  );

  return response.data.data.service;
}

export async function updateServiceStatus(
  serviceId: number,
  isActive: boolean
): Promise<LaundryService> {
  const response = await api.patch<ServiceResponse>(
    `/services/${serviceId}/status`,
    { isActive }
  );

  return response.data.data.service;
}

export async function deactivateService(
  serviceId: number
): Promise<LaundryService> {
  const response = await api.delete<ServiceResponse>(
    `/services/${serviceId}`
  );

  return response.data.data.service;
}
