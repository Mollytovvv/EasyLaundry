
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

interface SendOrderStatusEmailParams {
  email: string;
  fullName: string;
  orderNumber: string;
  previousStatus: string;
  newStatus: string;
}

interface SendAdminLoginNotificationParams {
  fullName: string;
  email: string;
  loginMethod: "Email and Password" | "Google";
}

interface SendNewOrderNotificationParams {
  customerName: string;
  customerEmail: string;
  orderNumber: string;
  services: string;
  pickupAddress: string;
  pickupDate: string;
  pickupTimeSlot: string;
  totalAmount: number;
  specialInstructions?: string | null;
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

function getAdminNotificationEmail(): string {
  const email = process.env.ADMIN_NOTIFICATION_EMAIL?.trim();

  if (!email) {
    throw new Error("ADMIN_NOTIFICATION_EMAIL is not configured.");
  }

  return email;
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

export async function sendOrderStatusEmail({
  email,
  fullName,
  orderNumber,
  previousStatus,
  newStatus,
}: SendOrderStatusEmailParams): Promise<void> {
  const safeName = escapeHtml(fullName);
  const safeOrderNumber = escapeHtml(orderNumber);
  const safePreviousStatus = escapeHtml(previousStatus);
  const safeNewStatus = escapeHtml(newStatus);

  const ordersUrl = new URL("/orders", getClientUrl()).toString();
  const safeOrdersUrl = escapeHtml(ordersUrl);

  const { data, error } = await getResendClient().emails.send({
    from: getEmailSender(),
    to: [email],
    subject: `EasyLaundry order ${orderNumber} status updated`,
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:32px;background:#f4f7fb;font-family:Arial,sans-serif;color:#172033;">
          <div style="max-width:560px;margin:0 auto;padding:36px;background:#ffffff;border-radius:12px;">
            <h1 style="margin:0 0 20px;color:#1769e0;">EasyLaundry</h1>
            <h2 style="margin-bottom:12px;">Your order status has been updated</h2>
            <p>Hello ${safeName},</p>
            <p>There's an update to your laundry order.</p>
            <div style="margin:24px 0;padding:20px;background:#f4f7fb;border-radius:10px;">
              <p style="margin:0 0 12px;"><strong>Order Number:</strong> ${safeOrderNumber}</p>
              <p style="margin:0 0 12px;"><strong>Previous Status:</strong> ${safePreviousStatus}</p>
              <p style="margin:0;"><strong>New Status:</strong> <span style="color:#1769e0;font-weight:bold;">${safeNewStatus}</span></p>
            </div>
            <p>You can view your order details and follow its progress in your EasyLaundry account.</p>
            <p style="margin:28px 0;">
              <a href="${safeOrdersUrl}" style="display:inline-block;padding:14px 24px;background:#1769e0;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;">
                View My Orders
              </a>
            </p>
            <hr style="margin:28px 0;border:none;border-top:1px solid #e5eaf1;" />
            <p style="font-size:12px;color:#718096;">EasyLaundry — Laundry service management made simple.</p>
          </div>
        </body>
      </html>
    `,
    text: [
      `Hello ${fullName},`,
      "",
      "Your EasyLaundry order status has been updated.",
      `Order Number: ${orderNumber}`,
      `Previous Status: ${previousStatus}`,
      `New Status: ${newStatus}`,
      "",
      `View your orders: ${ordersUrl}`,
    ].join("\n"),
  });

  if (error) {
    console.error("Resend order status email failed:", error);
    throw new Error("Unable to send the order status email.");
  }

  console.log("Order status email sent:", data?.id);
}

export async function sendAdminLoginNotification({
  fullName,
  email,
  loginMethod,
}: SendAdminLoginNotificationParams): Promise<void> {
  const recipient = getAdminNotificationEmail();

  const loginDate = new Intl.DateTimeFormat("en-PH", {
    dateStyle: "full",
    timeStyle: "long",
    timeZone: "Asia/Manila",
  }).format(new Date());

  const safeName = escapeHtml(fullName);
  const safeEmail = escapeHtml(email);
  const safeMethod = escapeHtml(loginMethod);
  const safeDate = escapeHtml(loginDate);

  const { data, error } = await getResendClient().emails.send({
    from: getEmailSender(),
    to: [recipient],
    subject: "EasyLaundry Admin Login Alert",
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:32px;background:#f4f7fb;font-family:Arial,sans-serif;color:#172033;">
          <div style="max-width:560px;margin:0 auto;padding:36px;background:#ffffff;border-radius:12px;">
            <h1 style="margin:0 0 20px;color:#1769e0;">EasyLaundry</h1>
            <h2>Administrator Sign-In</h2>
            <p>An administrator successfully signed in to EasyLaundry.</p>
            <div style="margin:24px 0;padding:20px;background:#f4f7fb;border-radius:10px;">
              <p><strong>Administrator:</strong> ${safeName}</p>
              <p><strong>Account Email:</strong> ${safeEmail}</p>
              <p><strong>Login Method:</strong> ${safeMethod}</p>
              <p><strong>Date and Time:</strong> ${safeDate}</p>
              <p><strong>Status:</strong> Successful</p>
            </div>
            <p>If you do not recognize this activity, review your administrator account security.</p>
            <hr style="margin:28px 0;border:none;border-top:1px solid #e5eaf1;" />
            <p style="font-size:12px;color:#718096;">EasyLaundry — Laundry service management made simple.</p>
          </div>
        </body>
      </html>
    `,
    text: [
      "EasyLaundry Administrator Sign-In",
      "",
      "An administrator successfully signed in.",
      `Administrator: ${fullName}`,
      `Account Email: ${email}`,
      `Login Method: ${loginMethod}`,
      `Date and Time: ${loginDate}`,
      "Status: Successful",
    ].join("\n"),
  });

  if (error) {
    console.error("Admin login notification failed:", error);
    throw new Error("Unable to send the admin login notification.");
  }

  console.log("Admin login notification sent:", data?.id);
}

export async function sendNewOrderNotification({
  customerName,
  customerEmail,
  orderNumber,
  services,
  pickupAddress,
  pickupDate,
  pickupTimeSlot,
  totalAmount,
  specialInstructions,
}: SendNewOrderNotificationParams): Promise<void> {
  const recipient = getAdminNotificationEmail();

  const safeName = escapeHtml(customerName);
  const safeEmail = escapeHtml(customerEmail);
  const safeOrderNumber = escapeHtml(orderNumber);
  const safeServices = escapeHtml(services);
  const safeAddress = escapeHtml(pickupAddress);
  const safeDate = escapeHtml(pickupDate);
  const safeTimeSlot = escapeHtml(pickupTimeSlot);
  const safeInstructions = escapeHtml(
    specialInstructions?.trim() || "None"
  );

  const formattedAmount = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(totalAmount);

  const safeAmount = escapeHtml(formattedAmount);

  const { data, error } = await getResendClient().emails.send({
    from: getEmailSender(),
    to: [recipient],
    subject: `New EasyLaundry Order: ${orderNumber}`,
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:32px;background:#f4f7fb;font-family:Arial,sans-serif;color:#172033;">
          <div style="max-width:560px;margin:0 auto;padding:36px;background:#ffffff;border-radius:12px;">
            <h1 style="margin:0 0 20px;color:#1769e0;">EasyLaundry</h1>
            <h2>New Customer Order Received</h2>
            <p>A customer has successfully placed a new laundry order.</p>
            <div style="margin:24px 0;padding:20px;background:#f4f7fb;border-radius:10px;">
              <h3>Order Information</h3>
              <p><strong>Order Number:</strong> ${safeOrderNumber}</p>
              <p><strong>Services:</strong> ${safeServices}</p>
              <p><strong>Total Amount:</strong> ${safeAmount}</p>
              <h3>Customer Information</h3>
              <p><strong>Name:</strong> ${safeName}</p>
              <p><strong>Email:</strong> ${safeEmail}</p>
              <h3>Pickup Information</h3>
              <p><strong>Date:</strong> ${safeDate}</p>
              <p><strong>Time Slot:</strong> ${safeTimeSlot}</p>
              <p><strong>Address:</strong> ${safeAddress}</p>
              <p><strong>Special Instructions:</strong> ${safeInstructions}</p>
            </div>
            <p>Please review the new order in your EasyLaundry Admin Dashboard.</p>
            <hr style="margin:28px 0;border:none;border-top:1px solid #e5eaf1;" />
            <p style="font-size:12px;color:#718096;">EasyLaundry — Laundry service management made simple.</p>
          </div>
        </body>
      </html>
    `,
    text: [
      "New EasyLaundry Order Received",
      "",
      `Order Number: ${orderNumber}`,
      `Services: ${services}`,
      `Total Amount: ${formattedAmount}`,
      "",
      `Customer: ${customerName}`,
      `Customer Email: ${customerEmail}`,
      "",
      `Pickup Date: ${pickupDate}`,
      `Pickup Time: ${pickupTimeSlot}`,
      `Pickup Address: ${pickupAddress}`,
      `Special Instructions: ${specialInstructions?.trim() || "None"}`,
    ].join("\n"),
  });

  if (error) {
    console.error("New order notification failed:", error);
    throw new Error("Unable to send the new order notification.");
  }

  console.log("New order notification sent:", data?.id);
}
