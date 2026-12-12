
import api from "./api";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface GoogleLoginPayload {
  credential: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
}

export interface AuthUser {
  userId: number;
  fullName: string;
  email: string;
  role: string;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUser;
}

export interface CurrentUserResponse {
  user: AuthUser;
}

// Register
export async function registerUser(
  payload: RegisterPayload
): Promise<ApiResponse> {
  const response = await api.post("/auth/register", payload);
  return response.data;
}

// Verify email
export async function verifyEmail(
  token: string
): Promise<ApiResponse> {
  const response = await api.post("/auth/verify-email", {
    token,
  });

  return response.data;
}

// Resend verification email
export async function resendVerificationEmail(
  email: string
): Promise<ApiResponse> {
  const response = await api.post("/auth/resend-verification", {
    email,
  });

  return response.data;
}

// Login
export async function loginUser(
  payload: LoginPayload
): Promise<ApiResponse<LoginResponse>> {
  const response = await api.post("/auth/login", payload);
  return response.data;
}

// Google login
export async function loginWithGoogle(
  payload: GoogleLoginPayload
): Promise<ApiResponse<LoginResponse>> {
  const response = await api.post("/auth/google", payload);
  return response.data;
}

// Google registration
export async function registerWithGoogle(
  payload: GoogleLoginPayload
): Promise<ApiResponse<LoginResponse>> {
  const response = await api.post(
    "/auth/google/register",
    payload
  );

  return response.data;
}

// Get authenticated user
export async function getCurrentUser(): Promise<
  ApiResponse<CurrentUserResponse>
> {
  const response = await api.get("/auth/me");
  return response.data;
}

// Forgot password
export async function forgotPassword(
  email: string
): Promise<ApiResponse> {
  const response = await api.post("/auth/forgot-password", {
    email,
  });

  return response.data;
}

// Reset password
export async function resetPassword(
  payload: ResetPasswordPayload
): Promise<ApiResponse> {
  const response = await api.post("/auth/reset-password", payload);
  return response.data;
}
