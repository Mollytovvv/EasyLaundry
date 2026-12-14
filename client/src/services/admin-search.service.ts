
import api from "./api";

export interface AdminSearchResult {
  id: string;
  title: string;
  subtitle: string;
  status?: string;
  path: string;
}

export interface AdminSearchResults {
  users: AdminSearchResult[];
  orders: AdminSearchResult[];
  payments: AdminSearchResult[];
  services: AdminSearchResult[];
}

interface AdminSearchResponse {
  success: boolean;
  message: string;
  data: {
    results: AdminSearchResults;
    count: number;
  };
}

export async function searchAdmin(
  query: string
): Promise<AdminSearchResponse["data"]> {
  const response = await api.get<AdminSearchResponse>(
    "/admin/search",
    {
      params: { q: query },
    }
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(
      response.data.message || "Unable to search records."
    );
  }

  return response.data.data;
}
