
import { randomBytes, createHash } from "crypto";

export const generateVerificationToken = (
  expiresInMinutes: number = 24 * 60
) => {
  const token = randomBytes(32).toString("hex");

  const hashedToken = hashToken(token);

  const expiresAt = new Date(
    Date.now() + expiresInMinutes * 60 * 1000
  );

  return {
    token,
    hashedToken,
    expiresAt,
  };
};

export const hashToken = (token: string): string => {
  return createHash("sha256")
    .update(token)
    .digest("hex");
};
