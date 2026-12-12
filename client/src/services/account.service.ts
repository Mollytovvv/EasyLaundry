
import api from "./api";

export interface AccountProfile {
  userId: number;
  fullName: string;
  email: string;
  phone: string | null;
  role: string;
  accountStatus: string;
  isEmailVerified: boolean;
  authProvider: string;
  createdAt: string;
}

export interface AccountProfileResponse {
  profile: AccountProfile;
}

export interface UpdateAccountProfileInput {
  fullName: string;
  phone: string | null;
}

export interface ChangeAccountPasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  code?: string;
  errors?: {
    field: string;
    message: string;
  }[];
}

export async function getAccountProfile(): Promise<
  ApiResponse<AccountProfileResponse>
> {
  const response = await api.get("/account");

  return response.data;
}

export async function updateAccountProfile(
  input: UpdateAccountProfileInput
): Promise<ApiResponse<AccountProfileResponse>> {
  const response = await api.put("/account/profile", input);

  return response.data;
}

export async function changeAccountPassword(
  input: ChangeAccountPasswordInput
): Promise<ApiResponse> {
  const response = await api.put("/account/password", input);

  return response.data;
}
