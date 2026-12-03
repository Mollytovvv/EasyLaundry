
import { Resend } from "resend";

interface SendVerificationEmailParams {
  email: string;
  fullName: string;
  token: string;
}

interface SendPasswordResetEmailParams {
  email: string;
  fullName: string;
  token: string;
}

let resendClient: Resend | null = null;

function getResendClient(): Resend {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  if (!resendClient) {
    resendClient = new Resend(apiKey);
  }

  return resendClient;
}

function getEmailSender(): string {
  const sender = process.env.EMAIL_FROM;

  if (!sender) {
    throw new Error("EMAIL_FROM is not configured.");
  }

  return sender;
}

function getClientUrl(): string {
  return process.env.CLIENT_URL || "http://localhost:5173";
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

export async function sendVerificationEmail({
  email,
  fullName,
  token,
}: SendVerificationEmailParams): Promise<void> {
  const verificationUrl = new URL("/verify-email", getClientUrl());
  verificationUrl.searchParams.set("token", token);
  verificationUrl.searchParams.set("email", email);

  const safeName = escapeHtml(fullName);
  const safeUrl = escapeHtml(verificationUrl.toString());

  const { data, error } = await getResendClient().emails.send({
    from: getEmailSender(),
    to: [email],
    subject: "Verify your EasyLaundry account",
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:32px;background:#f4f7fb;font-family:Arial,sans-serif;color:#172033;">
          <div style="max-width:560px;margin:0 auto;padding:36px;background:#ffffff;border-radius:12px;">
            <h1 style="margin:0 0 20px;color:#1769e0;">EasyLaundry</h1>
            <h2 style="margin-bottom:12px;">Verify your email address</h2>
            <p>Hello ${safeName},</p>
            <p>Thank you for creating an EasyLaundry account. Please verify your email address to activate your account.</p>
            <p style="margin:28px 0;">
              <a href="${safeUrl}" style="display:inline-block;padding:14px 24px;background:#1769e0;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;">
                Verify Email Address
              </a>
            </p>
            <p>If the button doesn't work, copy and paste this link into your browser:</p>
            <p style="word-break:break-all;">${safeUrl}</p>
            <p>This verification link will expire in 24 hours.</p>
            <p>If you did not create an EasyLaundry account, you can ignore this email.</p>
            <hr style="margin:28px 0;border:none;border-top:1px solid #e5eaf1;" />
            <p style="font-size:12px;color:#718096;">EasyLaundry — Laundry service management made simple.</p>
          </div>
        </body>
      </html>
    `,
    text: [
      `Hello ${fullName},`,
      "",
      "Thank you for creating an EasyLaundry account.",
      "Verify your email address using this link:",
      verificationUrl.toString(),
      "",
      "This link will expire in 24 hours.",
      "If you did not create an account, you can ignore this email.",
    ].join("\n"),
  });

  if (error) {
    console.error("Resend verification email failed:", error);
    throw new Error("Unable to send the verification email.");
  }

  console.log("Verification email sent:", data?.id);
}

export async function sendPasswordResetEmail({
  email,
  fullName,
  token,
}: SendPasswordResetEmailParams): Promise<void> {
  const resetUrl = new URL("/reset-password", getClientUrl());
  resetUrl.searchParams.set("token", token);
  resetUrl.searchParams.set("email", email);

  const safeName = escapeHtml(fullName);
  const safeUrl = escapeHtml(resetUrl.toString());

  const { data, error } = await getResendClient().emails.send({
    from: getEmailSender(),
    to: [email],
    subject: "Reset your EasyLaundry password",
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:32px;background:#f4f7fb;font-family:Arial,sans-serif;color:#172033;">
          <div style="max-width:560px;margin:0 auto;padding:36px;background:#ffffff;border-radius:12px;">
            <h1 style="margin:0 0 20px;color:#1769e0;">EasyLaundry</h1>
            <h2 style="margin-bottom:12px;">Password reset request</h2>
            <p>Hello ${safeName},</p>
            <p>We received a request to reset the password for your EasyLaundry account.</p>
            <p style="margin:28px 0;">
              <a href="${safeUrl}" style="display:inline-block;padding:14px 24px;background:#1769e0;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;">
                Reset Password
              </a>
            </p>
            <p>If the button doesn't work, copy and paste this link into your browser:</p>
            <p style="word-break:break-all;">${safeUrl}</p>
            <p>This password reset link will expire in 1 hour.</p>
            <p>If you did not request a password reset, you can ignore this email. Your password will remain unchanged.</p>
            <hr style="margin:28px 0;border:none;border-top:1px solid #e5eaf1;" />
            <p style="font-size:12px;color:#718096;">EasyLaundry — Laundry service management made simple.</p>
          </div>
        </body>
      </html>
    `,
    text: [
      `Hello ${fullName},`,
      "",
      "We received a request to reset your EasyLaundry password.",
      "Use this link to reset your password:",
      resetUrl.toString(),
      "",
      "This link will expire in 1 hour.",
      "If you did not request this, you can ignore this email.",
    ].join("\n"),
  });

  if (error) {
    console.error("Resend password reset email failed:", error);
    throw new Error("Unable to send the password reset email.");
  }

  console.log("Password reset email sent:", data?.id);
}
