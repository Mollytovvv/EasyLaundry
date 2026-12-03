
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "motion/react";

import CustomerLayout from "./layouts/CustomerLayout";
import AdminLayout from "./layouts/AdminLayout";

import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import VerifyEmailPage from "./pages/auth/VerifyEmailPage";

import CustomerDashboardPage from "./pages/customer/CustomerDashboardPage";
import BookingPage from "./pages/customer/BookingPage";
import BookingDetailsPage from "./pages/customer/BookingDetailsPage";
import GCashPaymentPage from "./pages/customer/GCashPaymentPage";
import BookingConfirmationPage from "./pages/customer/BookingConfirmationPage";
import OrdersPage from "./pages/customer/OrdersPage";
import OrderDetailsPage from "./pages/customer/OrderDetailsPage";
import AIAssistantPage from "./pages/customer/AIAssistantPage";
import ProfilePage from "./pages/customer/ProfilePage";

import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import UserManagementPage from "./pages/admin/UserManagementPage";
import ServiceManagementPage from "./pages/admin/ServiceManagementPage";
import OrderManagementPage from "./pages/admin/OrderManagementPage";
import ScheduleManagementPage from "./pages/admin/ScheduleManagementPage";
import PaymentManagementPage from "./pages/admin/PaymentManagementPage";

import { ROUTES } from "./utils/constants";

import "./App.css";

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          {/* Authentication */}
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
          <Route
            path={ROUTES.FORGOT_PASSWORD}
            element={<ForgotPasswordPage />}
          />
          <Route
            path={ROUTES.VERIFY_EMAIL}
            element={<VerifyEmailPage />}
          />

          {/* Customer Workspace */}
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
              element={<BookingPage />}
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
              element={<ProfilePage />}
            />
          </Route>

          {/* Admin Workspace */}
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
          </Route>

          {/* Redirect unknown routes */}
          <Route
            path="*"
            element={
              <Navigate
                to={ROUTES.CUSTOMER_DASHBOARD}
                replace
              />
            }
          />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
