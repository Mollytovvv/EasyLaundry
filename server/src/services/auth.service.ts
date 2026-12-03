
import sql from "mssql/msnodesqlv8";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import { getDatabase } from "../config/database.js";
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
  UserId: number;
  FullName: string;
  Email: string;
  PasswordHash: string | null;
  UserRole: string;
  AccountStatus: string;
  AuthProvider: string;
  IsEmailVerified: boolean;
}

interface TransactionCallback<T> {
  (transaction: sql.Transaction): Promise<T>;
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
  const transaction = new sql.Transaction(getDatabase());

  await transaction.begin();

  try {
    const result = await callback(transaction);

    await transaction.commit();

    return result;
  } catch (error) {
    try {
      await transaction.rollback();
    } catch (rollbackError) {
      console.error("Transaction rollback failed:", rollbackError);
    }

    throw error;
  }
}

function isDuplicateKeyError(error: unknown): boolean {
  const sqlError = error as { number?: number };

  return sqlError.number === 2601 || sqlError.number === 2627;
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

  const existingUser = await pool
    .request()
    .input("email", sql.NVarChar(254), email)
    .query(`
      SELECT UserId
      FROM dbo.Users
      WHERE Email = @email
    `);

  if (existingUser.recordset.length > 0) {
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
      const userRequest = new sql.Request(transaction);

      const userResult = await userRequest
        .input("fullName", sql.NVarChar(150), fullName)
        .input("email", sql.NVarChar(254), email)
        .input("phone", sql.VarChar(20), phone)
        .input("passwordHash", sql.NVarChar(255), passwordHash)
        .query(`
          INSERT INTO dbo.Users (
            FullName,
            Email,
            Phone,
            PasswordHash,
            AuthProvider,
            UserRole,
            AccountStatus,
            IsEmailVerified
          )
          OUTPUT INSERTED.UserId
          VALUES (
            @fullName,
            @email,
            @phone,
            @passwordHash,
            'Local',
            'Customer',
            'Pending Verification',
            0
          )
        `);

      const newUserId = userResult.recordset[0].UserId;

      const tokenRequest = new sql.Request(transaction);

      await tokenRequest
        .input("userId", sql.Int, newUserId)
        .input("tokenHash", sql.Char(64), verification.hashedToken)
        .input("expiresAt", sql.DateTime2, verification.expiresAt)
        .query(`
          INSERT INTO dbo.EmailVerificationTokens (
            UserId,
            TokenHash,
            ExpiresAt
          )
          VALUES (
            @userId,
            @tokenHash,
            @expiresAt
          )
        `);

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
      const request = new sql.Request(transaction);

      console.log("[Email Verification] Looking up token.");

      const tokenResult = await request
        .input("tokenHash", sql.Char(64), tokenHash)
        .query(`
          SELECT TOP (1)
            evt.TokenId,
            evt.UserId,
            evt.ExpiresAt,
            evt.UsedAt,
            u.Email,
            u.IsEmailVerified,
            u.AccountStatus
          FROM dbo.EmailVerificationTokens evt
            WITH (UPDLOCK, ROWLOCK)
          INNER JOIN dbo.Users u
            WITH (UPDLOCK, ROWLOCK)
            ON evt.UserId = u.UserId
          WHERE evt.TokenHash = @tokenHash
            AND evt.UsedAt IS NULL
            AND evt.ExpiresAt > SYSUTCDATETIME()
        `);

      console.log(
        "[Email Verification] Matching tokens:",
        tokenResult.recordset.length
      );

      if (tokenResult.recordset.length === 0) {
        throw new AuthServiceError(
          "Verification link is invalid or has expired. Please request a new verification email.",
          400,
          "INVALID_OR_EXPIRED_TOKEN"
        );
      }

      const verification = tokenResult.recordset[0];

      console.log(
        "[Email Verification] Found account:",
        verification.Email
      );

      if (verification.IsEmailVerified) {
        throw new AuthServiceError(
          "Email address is already verified.",
          400,
          "EMAIL_ALREADY_VERIFIED"
        );
      }

      const updateToken = await new sql.Request(transaction)
        .input("tokenId", sql.Int, verification.TokenId)
        .query(`
          UPDATE dbo.EmailVerificationTokens
          SET UsedAt = SYSUTCDATETIME()
          WHERE TokenId = @tokenId
            AND UsedAt IS NULL;

          SELECT @@ROWCOUNT AS affectedRows;
        `);

      const tokenRowsUpdated =
        updateToken.recordset[0]?.affectedRows ?? 0;

      console.log(
        "[Email Verification] Token rows updated:",
        tokenRowsUpdated
      );

      if (tokenRowsUpdated !== 1) {
        throw new Error(
          "Verification token could not be marked as used."
        );
      }

      const updateUser = await new sql.Request(transaction)
        .input("userId", sql.Int, verification.UserId)
        .query(`
          UPDATE dbo.Users
          SET
            IsEmailVerified = 1,
            AccountStatus = CASE
              WHEN AccountStatus = 'Pending Verification'
                THEN 'Active'
              ELSE AccountStatus
            END,
            UpdatedAt = SYSUTCDATETIME()
          WHERE UserId = @userId
            AND IsEmailVerified = 0;

          SELECT @@ROWCOUNT AS affectedRows;
        `);

      const userRowsUpdated =
        updateUser.recordset[0]?.affectedRows ?? 0;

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
    const request = new sql.Request(transaction);

    const result = await request
      .input("email", sql.NVarChar(254), email)
      .query(`
        SELECT UserId, FullName, Email
        FROM dbo.Users WITH (UPDLOCK, ROWLOCK)
        WHERE Email = @email
          AND AuthProvider = 'Local'
          AND IsEmailVerified = 0
          AND AccountStatus = 'Pending Verification'
      `);

    if (result.recordset.length === 0) {
      return null;
    }

    const foundUser = result.recordset[0];

    const invalidateRequest = new sql.Request(transaction);

    await invalidateRequest
      .input("userId", sql.Int, foundUser.UserId)
      .query(`
        UPDATE dbo.EmailVerificationTokens
        SET UsedAt = SYSUTCDATETIME()
        WHERE UserId = @userId
          AND UsedAt IS NULL
      `);

    const insertRequest = new sql.Request(transaction);

    await insertRequest
      .input("userId", sql.Int, foundUser.UserId)
      .input("tokenHash", sql.Char(64), verification.hashedToken)
      .input("expiresAt", sql.DateTime2, verification.expiresAt)
      .query(`
        INSERT INTO dbo.EmailVerificationTokens (
          UserId,
          TokenHash,
          ExpiresAt
        )
        VALUES (
          @userId,
          @tokenHash,
          @expiresAt
        )
      `);

    return foundUser;
  });

  if (user) {
    try {
      await sendVerificationEmail({
        email: user.Email,
        fullName: user.FullName,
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
// 4. LOGIN
// =====================================================

export async function loginUser(data: {
  email: string;
  password: string;
}) {
  const email = normalizeEmail(data.email);

  const pool = getDatabase();

  const result = await pool
    .request()
    .input("email", sql.NVarChar(254), email)
    .query(`
      SELECT
        UserId,
        FullName,
        Email,
        PasswordHash,
        UserRole,
        AccountStatus,
        AuthProvider,
        IsEmailVerified
      FROM dbo.Users
      WHERE Email = @email
    `);

  if (result.recordset.length === 0) {
    throw new AuthServiceError(
      "Invalid email or password.",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  const user: AuthUser = result.recordset[0];

  if (user.AuthProvider !== "Local" || !user.PasswordHash) {
    throw new AuthServiceError(
      "This account uses a different authentication method.",
      401,
      "INVALID_AUTH_PROVIDER"
    );
  }

  const passwordMatches = await bcrypt.compare(
    data.password,
    user.PasswordHash
  );

  if (!passwordMatches) {
    throw new AuthServiceError(
      "Invalid email or password.",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  if (!user.IsEmailVerified) {
    throw new AuthServiceError(
      "Please verify your email before logging in.",
      403,
      "EMAIL_NOT_VERIFIED"
    );
  }

  if (user.AccountStatus !== "Active") {
    throw new AuthServiceError(
      "Your account is currently inactive.",
      403,
      "ACCOUNT_INACTIVE"
    );
  }

  await pool
    .request()
    .input("userId", sql.Int, user.UserId)
    .query(`
      UPDATE dbo.Users
      SET LastLoginAt = SYSUTCDATETIME()
      WHERE UserId = @userId
    `);

  const accessToken = jwt.sign(
    {
      userId: user.UserId,
      email: user.Email,
      role: user.UserRole,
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
      userId: user.UserId,
      fullName: user.FullName,
      email: user.Email,
      role: user.UserRole,
    },
  };
}

// =====================================================
// 5. FORGOT PASSWORD
// =====================================================

export async function forgotPassword(email: string) {
  email = normalizeEmail(email);

  const reset = generateVerificationToken(
    PASSWORD_RESET_EXPIRY_MINUTES
  );

  const user = await withTransaction(async (transaction) => {
    const request = new sql.Request(transaction);

    const result = await request
      .input("email", sql.NVarChar(254), email)
      .query(`
        SELECT UserId, FullName, Email
        FROM dbo.Users WITH (UPDLOCK, ROWLOCK)
        WHERE Email = @email
          AND AuthProvider = 'Local'
          AND PasswordHash IS NOT NULL
      `);

    if (result.recordset.length === 0) {
      return null;
    }

    const foundUser = result.recordset[0];

    const invalidateRequest = new sql.Request(transaction);

    await invalidateRequest
      .input("userId", sql.Int, foundUser.UserId)
      .query(`
        UPDATE dbo.PasswordResetTokens
        SET UsedAt = SYSUTCDATETIME()
        WHERE UserId = @userId
          AND UsedAt IS NULL
      `);

    const insertRequest = new sql.Request(transaction);

    await insertRequest
      .input("userId", sql.Int, foundUser.UserId)
      .input("tokenHash", sql.Char(64), reset.hashedToken)
      .input("expiresAt", sql.DateTime2, reset.expiresAt)
      .query(`
        INSERT INTO dbo.PasswordResetTokens (
          UserId,
          TokenHash,
          ExpiresAt
        )
        VALUES (
          @userId,
          @tokenHash,
          @expiresAt
        )
      `);

    return foundUser;
  });

  if (user) {
    try {
      await sendPasswordResetEmail({
        email: user.Email,
        fullName: user.FullName,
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
// 6. RESET PASSWORD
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
    const request = new sql.Request(transaction);

    const result = await request
      .input("tokenHash", sql.Char(64), tokenHash)
      .query(`
        SELECT TOP (1)
          prt.TokenId,
          prt.UserId
        FROM dbo.PasswordResetTokens prt
          WITH (UPDLOCK, ROWLOCK)
        INNER JOIN dbo.Users u
          WITH (UPDLOCK, ROWLOCK)
          ON prt.UserId = u.UserId
        WHERE prt.TokenHash = @tokenHash
          AND prt.UsedAt IS NULL
          AND prt.ExpiresAt > SYSUTCDATETIME()
          AND u.AuthProvider = 'Local'
      `);

    if (result.recordset.length === 0) {
      throw new AuthServiceError(
        "Password reset link is invalid or has expired.",
        400,
        "INVALID_OR_EXPIRED_TOKEN"
      );
    }

    const resetToken = result.recordset[0];

    const updateUser = new sql.Request(transaction);

    await updateUser
      .input("userId", sql.Int, resetToken.UserId)
      .input("passwordHash", sql.NVarChar(255), passwordHash)
      .query(`
        UPDATE dbo.Users
        SET
          PasswordHash = @passwordHash,
          UpdatedAt = SYSUTCDATETIME()
        WHERE UserId = @userId
      `);

    const invalidateTokens = new sql.Request(transaction);

    await invalidateTokens
      .input("userId", sql.Int, resetToken.UserId)
      .query(`
        UPDATE dbo.PasswordResetTokens
        SET UsedAt = SYSUTCDATETIME()
        WHERE UserId = @userId
          AND UsedAt IS NULL
      `);

    return {
      success: true,
      message: "Your password has been successfully updated.",
    };
  });
}
