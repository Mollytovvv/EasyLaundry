
import api from "./api";

export type AdminUserRole = "Customer" | "Staff" | "Admin";

export type AdminUserStatus =
  | "Active"
  | "Inactive"
  | "Pending Verification";

export interface AdminUser {
  userId: number;
  userCode: string;
  name: string;
  email: string;
  phone: string | null;
  role: AdminUserRole;
  status: AdminUserStatus;
  isEmailVerified: boolean;
  joined: string;
}

export interface AdminUsersResponse {
  success: boolean;
  message: string;
  data: {
    users: AdminUser[];
    count: number;
  };
}

export interface UpdateAdminUserStatusResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      userId: number;
      previousStatus: AdminUserStatus;
      newStatus: "Active" | "Inactive";
    };
  };
}

export async function getAdminUsers(): Promise<AdminUser[]> {
  const response = await api.get<AdminUsersResponse>("/admin/users");

  if (!response.data.success || !response.data.data) {
    throw new Error(
      response.data.message || "Unable to retrieve users."
    );
  }

  return response.data.data.users;
}

export async function updateAdminUserStatus(
  userId: number,
  status: "Active" | "Inactive"
): Promise<UpdateAdminUserStatusResponse> {
  if (!Number.isInteger(userId) || userId <= 0) {
    throw new Error("Invalid user ID.");
  }

  const response = await api.patch<UpdateAdminUserStatusResponse>(
    `/admin/users/${userId}/status`,
    { status }
  );

  if (!response.data.success) {
    throw new Error(
      response.data.message || "Unable to update account status."
    );
  }

  return response.data;
}
