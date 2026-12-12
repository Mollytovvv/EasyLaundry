import { Search, Menu } from "lucide-react";
import { useLocation } from "react-router-dom";

import NotificationDropdown from "./NotificationDropdown";
import AccountDropdown from "./AccountDropdown";
import { ROUTES } from "../../utils/constants";

import "../../styles/user/Topbar.css";

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  "/customer/dashboard": {
    title: "Overview",
    subtitle: "Your laundry at a glance",
  },
  "/customer/booking": {
    title: "Book a Service",
    subtitle: "Schedule your next laundry service",
  },
  "/customer/booking/confirmation": {
    title: "Booking Confirmation",
    subtitle: "Review your booking details",
  },
  "/customer/orders": {
    title: "My Orders",
    subtitle: "Track and manage your laundry orders",
  },
  "/customer/ai-assistant": {
    title: "AI Laundry Assistant",
    subtitle: "Get help with your laundry needs",
  },
  "/customer/profile": {
    title: "My Account",
    subtitle: "Manage your personal account information",
  },
};

function Topbar() {
  const location = useLocation();

  const currentPage = location.pathname.startsWith("/customer/orders/")
    ? {
        title: "Order Details",
        subtitle: "View your order information and progress",
      }
    : pageTitles[location.pathname] || {
        title: "Customer Portal",
        subtitle: "Welcome to EasyLaundry",
      };

  return (
    <header className="customer-topbar">
      <div className="customer-topbar__left">
        <button
          type="button"
          className="customer-topbar__mobile-menu"
          aria-label="Open navigation"
          onClick={() => window.dispatchEvent(new Event("open-customer-menu"))}
        >
          <Menu size={20} />
        </button>

        <div className="customer-topbar__heading">
          <h1>{currentPage.title}</h1>
          <p>{currentPage.subtitle}</p>
        </div>
      </div>

      <div className="customer-topbar__right">
        <label className="customer-topbar__search">
          <Search size={16} />
          <input
            type="search"
            placeholder="Search anything..."
            aria-label="Search customer portal"
          />
        </label>

        <NotificationDropdown role="customer" />

        <div className="customer-topbar__divider" />

        <AccountDropdown
          accountPath={ROUTES.CUSTOMER_PROFILE}
          roleLabel="Customer"
          initialsFallback="CU"
        />
      </div>
    </header>
  );
}

export default Topbar;
