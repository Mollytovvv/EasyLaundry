
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";

import { AuthProvider, useAuth } from "./contexts/AuthContext";

import CustomerLayout from "./layouts/CustomerLayout";
import AdminLayout from "./layouts/AdminLayout";

import LoginPage from "./auth/LoginPage";
import RegisterPage from "./auth/RegisterPage";
import ForgotPasswordPage from "./auth/ForgotPasswordPage";
import ResetPasswordPage from "./auth/ResetPasswordPage";
import VerifyEmailPage from "./auth/VerifyEmailPage";

import CustomerDashboardPage from "./customer/dashboard/CustomerDashboardPage";
import CustomerBookingPage from "./customer/booking/CustomerBookingPage";
import BookingDetailsPage from "./customer/booking/BookingDetailsPage";
import GCashPaymentPage from "./customer/payments/GCashPaymentPage";
import BookingConfirmationPage from "./customer/booking/BookingConfirmationPage";
import OrdersPage from "./customer/orders/OrdersPage";
import OrderDetailsPage from "./customer/orders/OrderDetailsPage";
import AIAssistantPage from "./customer/ai-assistant/AIAssistantPage";

import AdminDashboardPage from "./admin/dashboard/AdminDashboardPage";
import UserManagementPage from "./admin/users/UserManagementPage";
import ServiceManagementPage from "./admin/services/ServiceManagementPage";
import OrderManagementPage from "./admin/orders/OrderManagementPage";
import ScheduleManagementPage from "./admin/schedules/ScheduleManagementPage";
import PaymentManagementPage from "./admin/payments/PaymentManagementPage";
import AdminSettingsPage from "./admin/settings/AdminSettingsPage";

import AccountPage from "./shared/account/AccountPage";
import StaffPortalUnavailablePage from "./staff/StaffPortalUnavailablePage";

import { ROUTES } from "./utils/constants";

import "./App.css";

interface RequireAuthProps {
  allowedRoles: string[];
  children?: ReactNode;
}

function getDashboardRoute(role: string) {
  switch (role.toLowerCase()) {
    case "admin":
      return ROUTES.ADMIN_DASHBOARD;

    case "staff":
      return ROUTES.STAFF_DASHBOARD;

    case "customer":
      return ROUTES.CUSTOMER_DASHBOARD;

    default:
      return ROUTES.LOGIN;
  }
}

function SessionLoading() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <p>Checking your session...</p>
    </div>
  );
}

function RequireAuth({ allowedRoles }: RequireAuthProps) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  const userRole = user.role.toLowerCase();

  if (
    !allowedRoles.some(
      (role) => role.toLowerCase() === userRole
    )
  ) {
    return (
      <Navigate
        to={getDashboardRoute(user.role)}
        replace
      />
    );
  }

  return <Outlet />;
}

function AppRoutes() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <SessionLoading />;
  }

  const defaultRoute =
    isAuthenticated && user
      ? getDashboardRoute(user.role)
      : ROUTES.LOGIN;

  return (
    <Routes>
      {/* Authentication */}
      <Route path={ROUTES.LOGIN} element={<LoginPage />} />

      <Route path={ROUTES.REGISTER} element={<RegisterPage />} />

      <Route
        path={ROUTES.FORGOT_PASSWORD}
        element={<ForgotPasswordPage />}
      />

      <Route
        path={ROUTES.RESET_PASSWORD}
        element={<ResetPasswordPage />}
      />

      <Route
        path={ROUTES.VERIFY_EMAIL}
        element={<VerifyEmailPage />}
      />

      {/* Customer Authentication Guard */}
      <Route element={<RequireAuth allowedRoles={["customer"]} />}>
        <Route path="/" element={<CustomerLayout />}>
          <Route
            index
            element={
              <Navigate
                to={ROUTES.CUSTOMER_DASHBOARD}
                replace
              />
            }
          />

          <Route
            path={ROUTES.CUSTOMER_DASHBOARD}
            element={<CustomerDashboardPage />}
          />

          <Route
            path={ROUTES.CUSTOMER_BOOKING}
            element={<CustomerBookingPage />}
          />

          <Route
            path="/customer/booking/details"
            element={<BookingDetailsPage />}
          />

          <Route
            path="/customer/booking/payment"
            element={<GCashPaymentPage />}
          />

          <Route
            path={ROUTES.BOOKING_CONFIRMATION}
            element={<BookingConfirmationPage />}
          />

          <Route
            path={ROUTES.CUSTOMER_ORDERS}
            element={<OrdersPage />}
          />

          <Route
            path={ROUTES.CUSTOMER_ORDER_DETAILS}
            element={<OrderDetailsPage />}
          />

          <Route
            path={ROUTES.CUSTOMER_AI_ASSISTANT}
            element={<AIAssistantPage />}
          />

          <Route
            path={ROUTES.CUSTOMER_PROFILE}
            element={<AccountPage />}
          />
        </Route>
      </Route>

      {/* Admin Authentication Guard */}
      <Route element={<RequireAuth allowedRoles={["admin"]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route
            index
            element={
              <Navigate
                to={ROUTES.ADMIN_DASHBOARD}
                replace
              />
            }
          />

          <Route
            path="dashboard"
            element={<AdminDashboardPage />}
          />

          <Route
            path="users"
            element={<UserManagementPage />}
          />

          <Route
            path="services"
            element={<ServiceManagementPage />}
          />

          <Route
            path="orders"
            element={<OrderManagementPage />}
          />

          <Route
            path="schedules"
            element={<ScheduleManagementPage />}
          />

          <Route
            path="payments"
            element={<PaymentManagementPage />}
          />

          <Route
            path="settings"
            element={<AdminSettingsPage />}
          />

          <Route
            path={ROUTES.ADMIN_ACCOUNT}
            element={<AccountPage />}
          />
        </Route>
      </Route>

      {/* Staff Authentication Guard */}
      <Route element={<RequireAuth allowedRoles={["staff"]} />}>
        <Route
          path="/staff/*"
          element={<StaffPortalUnavailablePage />}
        />
      </Route>
      {/* Redirect unknown routes */}
      <Route
        path="*"
        element={<Navigate to={defaultRoute} replace />}
      />
    </Routes>
  );
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
