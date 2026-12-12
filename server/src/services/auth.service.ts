import type { PoolClient } from "pg";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";

import { getDatabase } from "../config/postgres.js";
import {
  generateVerificationToken,
  hashToken,
} from "../utils/token.js";

import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from "./email.service.js";

const BCRYPT_ROUNDS = 12;
const VERIFICATION_EXPIRY_MINUTES = 24 * 60;
const PASSWORD_RESET_EXPIRY_MINUTES = 60;

export class AuthServiceError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code: string
  ) {
    super(message);
    this.name = "AuthServiceError";
  }
}

interface AuthUser {
  userId: number;
  fullName: string;
  email: string;
  passwordHash: string | null;
  userRole: string;
  accountStatus: string;
  authProvider: string;
  isEmailVerified: boolean;
}

interface GoogleAuthUser {
  userId: number;
  fullName: string;
  email: string;
  userRole: string;
  accountStatus: string;
  authProvider: string;
  isEmailVerified: boolean;
  googleSubject: string | null;
}

interface TransactionCallback<T> {
  (transaction: PoolClient): Promise<T>;
}

interface RegistrationUserRow {
  userId: number;
}

interface VerificationTokenRow {
  tokenId: number;
  userId: number;
  expiresAt: Date;
  usedAt: Date | null;
  email: string;
  isEmailVerified: boolean;
  accountStatus: string;
}

interface BasicUserRow {
  userId: number;
  fullName: string;
  email: string;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "JWT_SECRET must be configured with at least 32 characters."
    );
  }

  return secret;
}

async function withTransaction<T>(
  callback: TransactionCallback<T>
): Promise<T> {
  const client = await getDatabase().connect();

  try {
    await client.query("BEGIN");

    const result = await callback(client);

    await client.query("COMMIT");

    return result;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      console.error("Transaction rollback failed:", rollbackError);
    }

    throw error;
  } finally {
    client.release();
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  const databaseError = error as { code?: string };

  return databaseError.code === "23505";
}

// =====================================================
// 1. REGISTER CUSTOMER
// =====================================================

export async function registerUser(data: {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
}) {
  const fullName = data.fullName.trim();
  const email = normalizeEmail(data.email);
  const phone = data.phone?.trim() || null;

  if (!fullName || fullName.length > 150) {
    throw new AuthServiceError(
      "Please provide a valid full name.",
      400,
      "INVALID_NAME"
    );
  }

  if (!email || email.length > 254) {
    throw new AuthServiceError(
      "Please provide a valid email address.",
      400,
      "INVALID_EMAIL"
    );
  }

  if (data.password.length < 8) {
    throw new AuthServiceError(
      "Password must contain at least 8 characters.",
      400,
      "WEAK_PASSWORD"
    );
  }

  if (phone && phone.length > 20) {
    throw new AuthServiceError(
      "Phone number cannot exceed 20 characters.",
      400,
      "INVALID_PHONE"
    );
  }

  const pool = getDatabase();

  const existingUser = await pool.query(
    `
      SELECT "UserId"
      FROM public."Users"
      WHERE "Email" = $1
      LIMIT 1;
    `,
    [email]
  );

  if (existingUser.rows.length > 0) {
    throw new AuthServiceError(
      "An account with this email already exists.",
      409,
      "EMAIL_ALREADY_REGISTERED"
    );
  }

  const passwordHash = await bcrypt.hash(
    data.password,
    BCRYPT_ROUNDS
  );

  const verification = generateVerificationToken(
    VERIFICATION_EXPIRY_MINUTES
  );

  let userId: number;

  try {
    userId = await withTransaction(async (transaction) => {
      const userResult = await transaction.query<RegistrationUserRow>(
        `
          INSERT INTO public."Users" (
            "FullName",
            "Email",
            "Phone",
            "PasswordHash",
            "AuthProvider",
            "UserRole",
            "AccountStatus",
            "IsEmailVerified"
          )
          VALUES (
            $1,
            $2,
            $3,
            $4,
            'Local',
            'Customer',
            'Pending Verification',
            FALSE
          )
          RETURNING "UserId" AS "userId";
        `,
        [fullName, email, phone, passwordHash]
      );

      const newUserId = Number(userResult.rows[0].userId);

      await transaction.query(
        `
          INSERT INTO public."EmailVerificationTokens" (
            "UserId",
            "TokenHash",
            "ExpiresAt"
          )
          VALUES ($1, $2, $3);
        `,
        [
          newUserId,
          verification.hashedToken,
          verification.expiresAt,
        ]
      );

      return newUserId;
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AuthServiceError(
        "An account with this email already exists.",
        409,
        "EMAIL_ALREADY_REGISTERED"
      );
    }

    throw error;
  }

  let verificationEmailSent = true;

  try {
    await sendVerificationEmail({
      email,
      fullName,
      token: verification.token,
    });
  } catch (error) {
    verificationEmailSent = false;

    console.error(
      "Registration email delivery failed:",
      error
    );
  }

  return {
    userId,
    email,
    verificationEmailSent,
    message: verificationEmailSent
      ? "Account created. Please verify your email."
      : "Account created, but the verification email could not be sent. Please request another verification email.",
  };
}

// =====================================================
// 2. VERIFY EMAIL
// =====================================================

export async function verifyEmail(token: string) {
  console.log("[Email Verification] Request received.");

  if (!token) {
    throw new AuthServiceError(
      "Verification token is required.",
      400,
      "TOKEN_REQUIRED"
    );
  }

  if (!/^[a-f0-9]{64}$/i.test(token)) {
    console.error("[Email Verification] Invalid token format.");

    throw new AuthServiceError(
      "Verification token is malformed.",
      400,
      "INVALID_TOKEN_FORMAT"
    );
  }

  const tokenHash = hashToken(token);

  console.log("[Email Verification] Token hashed successfully.");

  try {
    const result = await withTransaction(async (transaction) => {
      console.log("[Email Verification] Looking up token.");

      const tokenResult =
        await transaction.query<VerificationTokenRow>(
          `
            SELECT
              evt."TokenId" AS "tokenId",
              evt."UserId" AS "userId",
              evt."ExpiresAt" AS "expiresAt",
              evt."UsedAt" AS "usedAt",
              u."Email" AS "email",
              u."IsEmailVerified" AS "isEmailVerified",
              u."AccountStatus" AS "accountStatus"
            FROM public."EmailVerificationTokens" evt
            INNER JOIN public."Users" u
              ON evt."UserId" = u."UserId"
            WHERE
              evt."TokenHash" = $1
              AND evt."UsedAt" IS NULL
              AND evt."ExpiresAt" >
                (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
            LIMIT 1
            FOR UPDATE OF evt, u;
          `,
          [tokenHash]
        );

      console.log(
        "[Email Verification] Matching tokens:",
        tokenResult.rows.length
      );

      if (tokenResult.rows.length === 0) {
        throw new AuthServiceError(
          "Verification link is invalid or has expired. Please request a new verification email.",
          400,
          "INVALID_OR_EXPIRED_TOKEN"
        );
      }

      const verification = tokenResult.rows[0];

      console.log(
        "[Email Verification] Found account:",
        verification.email
      );

      if (verification.isEmailVerified) {
        throw new AuthServiceError(
          "Email address is already verified.",
          400,
          "EMAIL_ALREADY_VERIFIED"
        );
      }

      const updateToken = await transaction.query(
        `
          UPDATE public."EmailVerificationTokens"
          SET "UsedAt" = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
          WHERE
            "TokenId" = $1
            AND "UsedAt" IS NULL
          RETURNING "TokenId";
        `,
        [verification.tokenId]
      );

      const tokenRowsUpdated = updateToken.rowCount ?? 0;

      console.log(
        "[Email Verification] Token rows updated:",
        tokenRowsUpdated
      );

      if (tokenRowsUpdated !== 1) {
        throw new Error(
          "Verification token could not be marked as used."
        );
      }

      const updateUser = await transaction.query(
        `
          UPDATE public."Users"
          SET
            "IsEmailVerified" = TRUE,
            "AccountStatus" = CASE
              WHEN "AccountStatus" = 'Pending Verification'
                THEN 'Active'
              ELSE "AccountStatus"
            END,
            "UpdatedAt" = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
          WHERE
            "UserId" = $1
            AND "IsEmailVerified" = FALSE
          RETURNING "UserId";
        `,
        [verification.userId]
      );

      const userRowsUpdated = updateUser.rowCount ?? 0;

      console.log(
        "[Email Verification] User rows updated:",
        userRowsUpdated
      );

      if (userRowsUpdated !== 1) {
        throw new Error(
          "User account could not be activated."
        );
      }

      console.log(
        "[Email Verification] Both database updates completed."
      );

      return {
        success: true,
        message: "Email successfully verified. You can now log in.",
      };
    });

    console.log("[Email Verification] Transaction committed.");

    return result;
  } catch (error) {
    console.error(
      "[Email Verification] Transaction failed:",
      error
    );

    throw error;
  }
}

// =====================================================
// 3. RESEND VERIFICATION EMAIL
// =====================================================

export async function resendVerificationEmail(email: string) {
  email = normalizeEmail(email);

  const verification = generateVerificationToken(
    VERIFICATION_EXPIRY_MINUTES
  );

  const user = await withTransaction(async (transaction) => {
    const result = await transaction.query<BasicUserRow>(
      `
        SELECT
          "UserId" AS "userId",
          "FullName" AS "fullName",
          "Email" AS "email"
        FROM public."Users"
        WHERE
          "Email" = $1
          AND "AuthProvider" = 'Local'
          AND "IsEmailVerified" = FALSE
          AND "AccountStatus" = 'Pending Verification'
        FOR UPDATE;
      `,
      [email]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const foundUser = result.rows[0];

    await transaction.query(
      `
        UPDATE public."EmailVerificationTokens"
        SET "UsedAt" = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
        WHERE
          "UserId" = $1
          AND "UsedAt" IS NULL;
      `,
      [foundUser.userId]
    );

    await transaction.query(
      `
        INSERT INTO public."EmailVerificationTokens" (
          "UserId",
          "TokenHash",
          "ExpiresAt"
        )
        VALUES ($1, $2, $3);
      `,
      [
        foundUser.userId,
        verification.hashedToken,
        verification.expiresAt,
      ]
    );

    return foundUser;
  });

  if (user) {
    try {
      await sendVerificationEmail({
        email: user.email,
        fullName: user.fullName,
        token: verification.token,
      });
    } catch (error) {
      console.error("Resend verification failed:", error);
    }
  }

  return {
    success: true,
    message:
      "If an eligible unverified account exists, a verification email will be sent.",
  };
}

// =====================================================
// 4. LOGIN WITH EMAIL AND PASSWORD
// =====================================================

export async function loginUser(data: {
  email: string;
  password: string;
}) {
  const email = normalizeEmail(data.email);

  const pool = getDatabase();

  const result = await pool.query<AuthUser>(
    `
      SELECT
        "UserId" AS "userId",
        "FullName" AS "fullName",
        "Email" AS "email",
        "PasswordHash" AS "passwordHash",
        "UserRole" AS "userRole",
        "AccountStatus" AS "accountStatus",
        "AuthProvider" AS "authProvider",
        "IsEmailVerified" AS "isEmailVerified"
      FROM public."Users"
      WHERE "Email" = $1;
    `,
    [email]
  );

  if (result.rows.length === 0) {
    throw new AuthServiceError(
      "Invalid email or password.",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  const user = result.rows[0];

  if (user.authProvider !== "Local" || !user.passwordHash) {
    throw new AuthServiceError(
      "This account uses a different authentication method.",
      401,
      "INVALID_AUTH_PROVIDER"
    );
  }

  const passwordMatches = await bcrypt.compare(
    data.password,
    user.passwordHash
  );

  if (!passwordMatches) {
    throw new AuthServiceError(
      "Invalid email or password.",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  if (!user.isEmailVerified) {
    throw new AuthServiceError(
      "Please verify your email before logging in.",
      403,
      "EMAIL_NOT_VERIFIED"
    );
  }

  if (user.accountStatus !== "Active") {
    throw new AuthServiceError(
      "Your account is currently inactive.",
      403,
      "ACCOUNT_INACTIVE"
    );
  }

  await pool.query(
    `
      UPDATE public."Users"
      SET "LastLoginAt" = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
      WHERE "UserId" = $1;
    `,
    [user.userId]
  );

  const accessToken = jwt.sign(
    {
      userId: user.userId,
      email: user.email,
      role: user.userRole,
    },
    getJwtSecret(),
    {
      expiresIn: 3600,
    }
  );

  return {
    accessToken,
    tokenType: "Bearer",
    expiresIn: 3600,
    user: {
      userId: user.userId,
      fullName: user.fullName,
      email: user.email,
      role: user.userRole,
    },
  };
}

// =====================================================
// 5. GOOGLE AUTHENTICATION
// =====================================================

async function verifyGoogleCredential(credential: string) {
  if (!credential || typeof credential !== "string") {
    throw new AuthServiceError(
      "Google credential is required.",
      400,
      "GOOGLE_CREDENTIAL_REQUIRED"
    );
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;

  if (!clientId) {
    throw new Error("GOOGLE_CLIENT_ID is not configured.");
  }

  try {
    const googleClient = new OAuth2Client(clientId);

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: clientId,
    });

    const payload = ticket.getPayload();

    if (
      !payload?.sub ||
      !payload.email ||
      payload.email_verified !== true
    ) {
      throw new AuthServiceError(
        "Your Google account must have a verified email address.",
        401,
        "GOOGLE_EMAIL_NOT_VERIFIED"
      );
    }

    const email = normalizeEmail(payload.email);
    const fullName = payload.name?.trim() || email.split("@")[0];

    if (email.length > 508 || fullName.length > 300) {
      throw new AuthServiceError(
        "Your Google account information is invalid.",
        400,
        "INVALID_GOOGLE_PROFILE"
      );
    }

    return {
      googleSubject: payload.sub,
      email,
      fullName,
    };
  } catch (error) {
    if (error instanceof AuthServiceError) {
      throw error;
    }

    throw new AuthServiceError(
      "Google authentication failed. Please try again.",
      401,
      "INVALID_GOOGLE_CREDENTIAL"
    );
  }
}

function createGoogleAuthResponse(user: GoogleAuthUser) {
  const accessToken = jwt.sign(
    {
      userId: user.userId,
      email: user.email,
      role: user.userRole,
    },
    getJwtSecret(),
    {
      expiresIn: 3600,
    }
  );

  return {
    accessToken,
    tokenType: "Bearer",
    expiresIn: 3600,
    user: {
      userId: user.userId,
      fullName: user.fullName,
      email: user.email,
      role: user.userRole,
    },
  };
}

// =====================================================
// 5A. REGISTER WITH GOOGLE
// =====================================================

export async function registerWithGoogle(credential: string) {
  const google = await verifyGoogleCredential(credential);

  let user: GoogleAuthUser;

  try {
    user = await withTransaction(async (transaction) => {
      const existingResult = await transaction.query(
        `
          SELECT
            "UserId"
          FROM public."Users"
          WHERE
            "GoogleSubject" = $1
            OR "Email" = $2
          FOR UPDATE;
        `,
        [google.googleSubject, google.email]
      );

      if (existingResult.rows.length > 0) {
        throw new AuthServiceError(
          "An account with this Google email already exists. Please sign in instead.",
          409,
          "GOOGLE_ACCOUNT_ALREADY_EXISTS"
        );
      }

      const insertResult = await transaction.query<GoogleAuthUser>(
        `
          INSERT INTO public."Users" (
            "FullName",
            "Email",
            "GoogleSubject",
            "AuthProvider",
            "UserRole",
            "AccountStatus",
            "IsEmailVerified",
            "LastLoginAt"
          )
          VALUES (
            $1,
            $2,
            $3,
            'Google',
            'Customer',
            'Active',
            TRUE,
            (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
          )
          RETURNING
            "UserId" AS "userId",
            "FullName" AS "fullName",
            "Email" AS "email",
            "UserRole" AS "userRole",
            "AccountStatus" AS "accountStatus",
            "AuthProvider" AS "authProvider",
            "IsEmailVerified" AS "isEmailVerified",
            "GoogleSubject" AS "googleSubject";
        `,
        [
          google.fullName,
          google.email,
          google.googleSubject,
        ]
      );

      const newUser = insertResult.rows[0];

      if (!newUser) {
        throw new Error("Failed to create Google account.");
      }

      return newUser;
    });
  } catch (error) {
    if (error instanceof AuthServiceError) {
      throw error;
    }

    if (isDuplicateKeyError(error)) {
      throw new AuthServiceError(
        "An account with this Google email already exists. Please sign in instead.",
        409,
        "GOOGLE_ACCOUNT_ALREADY_EXISTS"
      );
    }

    throw error;
  }

  return createGoogleAuthResponse(user);
}

// =====================================================
// 5B. LOGIN WITH GOOGLE
// =====================================================

export async function loginWithGoogle(credential: string) {
  const google = await verifyGoogleCredential(credential);

  let user: GoogleAuthUser;

  try {
    user = await withTransaction(async (transaction) => {
      const result = await transaction.query<GoogleAuthUser>(
        `
          SELECT
            "UserId" AS "userId",
            "FullName" AS "fullName",
            "Email" AS "email",
            "UserRole" AS "userRole",
            "AccountStatus" AS "accountStatus",
            "AuthProvider" AS "authProvider",
            "IsEmailVerified" AS "isEmailVerified",
            "GoogleSubject" AS "googleSubject"
          FROM public."Users"
          WHERE
            "GoogleSubject" = $1
            OR "Email" = $2
          FOR UPDATE;
        `,
        [google.googleSubject, google.email]
      );

      if (result.rows.length === 0) {
        throw new AuthServiceError(
          "No EasyLaundry account is registered with this Google email. Please create an account first.",
          404,
          "GOOGLE_ACCOUNT_NOT_FOUND"
        );
      }

      if (result.rows.length > 1) {
        throw new AuthServiceError(
          "This Google account conflicts with an existing account. Please contact support.",
          409,
          "GOOGLE_ACCOUNT_CONFLICT"
        );
      }

      const existingUser = result.rows[0];

      if (normalizeEmail(existingUser.email) !== google.email) {
        throw new AuthServiceError(
          "This Google account is already associated with another account.",
          409,
          "GOOGLE_ACCOUNT_CONFLICT"
        );
      }

      if (
        existingUser.googleSubject &&
        existingUser.googleSubject !== google.googleSubject
      ) {
        throw new AuthServiceError(
          "This Google account is already associated with another account.",
          409,
          "GOOGLE_ACCOUNT_CONFLICT"
        );
      }

      if (!existingUser.isEmailVerified) {
        throw new AuthServiceError(
          "Please verify your email using the verification link we sent before signing in with Google.",
          403,
          "EMAIL_NOT_VERIFIED"
        );
      }

      if (existingUser.accountStatus !== "Active") {
        throw new AuthServiceError(
          "Your account is currently inactive.",
          403,
          "ACCOUNT_INACTIVE"
        );
      }

      if (
        existingUser.authProvider !== "Local" &&
        existingUser.authProvider !== "Google"
      ) {
        throw new AuthServiceError(
          "This account uses a different authentication method.",
          401,
          "INVALID_AUTH_PROVIDER"
        );
      }

      if (
        existingUser.authProvider === "Google" &&
        existingUser.googleSubject !== google.googleSubject
      ) {
        throw new AuthServiceError(
          "This Google account cannot be used to access this account.",
          409,
          "GOOGLE_ACCOUNT_CONFLICT"
        );
      }

      await transaction.query(
        `
          UPDATE public."Users"
          SET
            "GoogleSubject" = $1,
            "LastLoginAt" = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC'),
            "UpdatedAt" = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
          WHERE "UserId" = $2;
        `,
        [google.googleSubject, existingUser.userId]
      );

      return {
        ...existingUser,
        googleSubject: google.googleSubject,
      };
    });
  } catch (error) {
    if (error instanceof AuthServiceError) {
      throw error;
    }

    if (isDuplicateKeyError(error)) {
      throw new AuthServiceError(
        "This Google account is already associated with another account.",
        409,
        "GOOGLE_ACCOUNT_CONFLICT"
      );
    }

    throw error;
  }

  return createGoogleAuthResponse(user);
}

// =====================================================
// 6. FORGOT PASSWORD
// =====================================================

export async function forgotPassword(email: string) {
  email = normalizeEmail(email);

  const reset = generateVerificationToken(
    PASSWORD_RESET_EXPIRY_MINUTES
  );

  const user = await withTransaction(async (transaction) => {
    const result = await transaction.query<BasicUserRow>(
      `
        SELECT
          "UserId" AS "userId",
          "FullName" AS "fullName",
          "Email" AS "email"
        FROM public."Users"
        WHERE
          "Email" = $1
          AND "AuthProvider" = 'Local'
          AND "PasswordHash" IS NOT NULL
        FOR UPDATE;
      `,
      [email]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const foundUser = result.rows[0];

    await transaction.query(
      `
        UPDATE public."PasswordResetTokens"
        SET "UsedAt" = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
        WHERE
          "UserId" = $1
          AND "UsedAt" IS NULL;
      `,
      [foundUser.userId]
    );

    await transaction.query(
      `
        INSERT INTO public."PasswordResetTokens" (
          "UserId",
          "TokenHash",
          "ExpiresAt"
        )
        VALUES ($1, $2, $3);
      `,
      [
        foundUser.userId,
        reset.hashedToken,
        reset.expiresAt,
      ]
    );

    return foundUser;
  });

  if (user) {
    try {
      await sendPasswordResetEmail({
        email: user.email,
        fullName: user.fullName,
        token: reset.token,
      });
    } catch (error) {
      console.error("Password reset email failed:", error);
    }
  }

  return {
    success: true,
    message:
      "If an eligible account exists, password reset instructions will be sent.",
  };
}

// =====================================================
// 7. RESET PASSWORD
// =====================================================

export async function resetPassword(data: {
  token: string;
  password: string;
}) {
  if (!data.token) {
    throw new AuthServiceError(
      "Password reset token is required.",
      400,
      "TOKEN_REQUIRED"
    );
  }

  if (data.password.length < 8) {
    throw new AuthServiceError(
      "Password must contain at least 8 characters.",
      400,
      "WEAK_PASSWORD"
    );
  }

  const tokenHash = hashToken(data.token);

  const passwordHash = await bcrypt.hash(
    data.password,
    BCRYPT_ROUNDS
  );

  return withTransaction(async (transaction) => {
    const result = await transaction.query(
      `
        SELECT
          prt."TokenId" AS "tokenId",
          prt."UserId" AS "userId"
        FROM public."PasswordResetTokens" prt
        INNER JOIN public."Users" u
          ON prt."UserId" = u."UserId"
        WHERE
          prt."TokenHash" = $1
          AND prt."UsedAt" IS NULL
          AND prt."ExpiresAt" >
            (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
          AND u."AuthProvider" = 'Local'
        LIMIT 1
        FOR UPDATE OF prt, u;
      `,
      [tokenHash]
    );

    if (result.rows.length === 0) {
      throw new AuthServiceError(
        "Password reset link is invalid or has expired.",
        400,
        "INVALID_OR_EXPIRED_TOKEN"
      );
    }

    const resetToken = result.rows[0] as {
      tokenId: number;
      userId: number;
    };

    await transaction.query(
      `
        UPDATE public."Users"
        SET
          "PasswordHash" = $1,
          "UpdatedAt" = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
        WHERE "UserId" = $2;
      `,
      [passwordHash, resetToken.userId]
    );

    await transaction.query(
      `
        UPDATE public."PasswordResetTokens"
        SET "UsedAt" = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
        WHERE
          "UserId" = $1
          AND "UsedAt" IS NULL;
      `,
      [resetToken.userId]
    );

    return {
      success: true,
      message: "Your password has been successfully updated.",
    };
  });
}