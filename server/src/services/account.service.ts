
import bcrypt from "bcrypt";
import { getDatabase } from "../config/postgres.js";

const BCRYPT_ROUNDS = 12;

export interface AccountProfile {
  userId: number;
  fullName: string;
  email: string;
  phone: string | null;
  role: string;
  accountStatus: string;
  isEmailVerified: boolean;
  authProvider: string;
  createdAt: Date;
}

export interface UpdateAccountProfileInput {
  userId: number;
  fullName: string;
  phone: string | null;
}

export interface ChangeAccountPasswordInput {
  userId: number;
  currentPassword: string;
  newPassword: string;
}

interface AccountProfileRow {
  userId: number;
  fullName: string;
  email: string;
  phone: string | null;
  role: string;
  accountStatus: string;
  isEmailVerified: boolean;
  authProvider: string;
  createdAt: Date;
}

interface PasswordRow {
  passwordHash: string | null;
  authProvider: string;
}

export class AccountServiceError extends Error {
  statusCode: number;
  code: string;

  constructor(
    message: string,
    statusCode = 400,
    code = "ACCOUNT_ERROR"
  ) {
    super(message);
    this.name = "AccountServiceError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export async function getAccountProfile(
  userId: number
): Promise<AccountProfile> {
  const pool = getDatabase();

  const result = await pool.query<AccountProfileRow>(
    `
      SELECT
        "UserId" AS "userId",
        "FullName" AS "fullName",
        "Email" AS email,
        "Phone" AS phone,
        "UserRole" AS role,
        "AccountStatus" AS "accountStatus",
        "IsEmailVerified" AS "isEmailVerified",
        "AuthProvider" AS "authProvider",
        "CreatedAt" AS "createdAt"
      FROM public."Users"
      WHERE "UserId" = $1
      LIMIT 1;
    `,
    [userId]
  );

  if (result.rows.length === 0) {
    throw new AccountServiceError(
      "Account not found.",
      404,
      "ACCOUNT_NOT_FOUND"
    );
  }

  return result.rows[0];
}

export async function updateAccountProfile(
  input: UpdateAccountProfileInput
): Promise<AccountProfile> {
  const pool = getDatabase();

  const fullName = input.fullName.trim();
  const phone = input.phone?.trim() || null;

  if (!fullName) {
    throw new AccountServiceError(
      "Full name is required."
    );
  }

  if (fullName.length > 150) {
    throw new AccountServiceError(
      "Full name must not exceed 150 characters."
    );
  }

  if (phone && phone.length > 20) {
    throw new AccountServiceError(
      "Phone number must not exceed 20 characters."
    );
  }

  const result = await pool.query<AccountProfileRow>(
    `
      UPDATE public."Users"
      SET
        "FullName" = $1,
        "Phone" = $2,
        "UpdatedAt" = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
      WHERE "UserId" = $3
      RETURNING
        "UserId" AS "userId",
        "FullName" AS "fullName",
        "Email" AS email,
        "Phone" AS phone,
        "UserRole" AS role,
        "AccountStatus" AS "accountStatus",
        "IsEmailVerified" AS "isEmailVerified",
        "AuthProvider" AS "authProvider",
        "CreatedAt" AS "createdAt";
    `,
    [fullName, phone, input.userId]
  );

  if (result.rows.length === 0) {
    throw new AccountServiceError(
      "Account not found.",
      404,
      "ACCOUNT_NOT_FOUND"
    );
  }

  return result.rows[0];
}

export async function changeAccountPassword(
  input: ChangeAccountPasswordInput
): Promise<void> {
  const pool = getDatabase();

  const result = await pool.query<PasswordRow>(
    `
      SELECT
        "PasswordHash" AS "passwordHash",
        "AuthProvider" AS "authProvider"
      FROM public."Users"
      WHERE "UserId" = $1
      LIMIT 1;
    `,
    [input.userId]
  );

  if (result.rows.length === 0) {
    throw new AccountServiceError(
      "Account not found.",
      404,
      "ACCOUNT_NOT_FOUND"
    );
  }

  const account = result.rows[0];

  if (
    account.authProvider !== "Local" ||
    !account.passwordHash
  ) {
    throw new AccountServiceError(
      "Password changes are unavailable for accounts using Google sign-in.",
      400,
      "PASSWORD_CHANGE_UNAVAILABLE"
    );
  }

  const passwordMatches = await bcrypt.compare(
    input.currentPassword,
    account.passwordHash
  );

  if (!passwordMatches) {
    throw new AccountServiceError(
      "Your current password is incorrect.",
      401,
      "INCORRECT_CURRENT_PASSWORD"
    );
  }

  if (input.currentPassword === input.newPassword) {
    throw new AccountServiceError(
      "Your new password must be different from your current password."
    );
  }

  const passwordHash = await bcrypt.hash(
    input.newPassword,
    BCRYPT_ROUNDS
  );

  await pool.query(
    `
      UPDATE public."Users"
      SET
        "PasswordHash" = $1,
        "UpdatedAt" = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
      WHERE "UserId" = $2;
    `,
    [passwordHash, input.userId]
  );
}
