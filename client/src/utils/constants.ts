
export const APP_NAME = "EasyLaundry";

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgot-password",
  RESET_PASSWORD: "/reset-password",
  VERIFY_EMAIL: "/verify-email",

  CUSTOMER_DASHBOARD: "/customer/dashboard",
  CUSTOMER_BOOKING: "/customer/booking",
  BOOKING_CONFIRMATION: "/customer/booking/confirmation",
  CUSTOMER_ORDERS: "/customer/orders",
  CUSTOMER_ORDER_DETAILS: "/customer/orders/:orderId",
  CUSTOMER_AI_ASSISTANT: "/customer/ai-assistant",
  CUSTOMER_PROFILE: "/customer/profile",

  STAFF_DASHBOARD: "/staff/dashboard",
  STAFF_ORDERS: "/staff/orders",
  STAFF_SCHEDULE: "/staff/schedule",

  ADMIN_DASHBOARD: "/admin/dashboard",
  ADMIN_USERS: "/admin/users",
  ADMIN_SERVICES: "/admin/services",
  ADMIN_ORDERS: "/admin/orders",
  ADMIN_SCHEDULES: "/admin/schedules",
  ADMIN_PAYMENTS: "/admin/payments",
  ADMIN_SETTINGS: "/admin/settings",
  ADMIN_ACCOUNT: "/admin/account",
} as const;

export const USER_ROLES = {
  CUSTOMER: "customer",
  STAFF: "staff",
  ADMIN: "admin",
} as const;

export const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Picked Up",
  "Washing",
  "Drying",
  "Ready for Delivery",
  "Out for Delivery",
  "Completed",
  "Cancelled",
] as const;
