
import { Bell, Search, ChevronDown, Menu } from "lucide-react";
import { useLocation } from "react-router-dom";

import "./AdminTopbar.css";

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  "/admin/dashboard": {
    title: "Dashboard",
    subtitle: "Monitor your laundry business operations",
  },
  "/admin/users": {
    title: "User Management",
    subtitle: "Manage customer and staff accounts",
  },
  "/admin/services": {
    title: "Service Management",
    subtitle: "Manage laundry services and pricing",
  },
  "/admin/orders": {
    title: "Order Management",
    subtitle: "Monitor and manage customer laundry orders",
  },
  "/admin/schedules": {
    title: "Schedule Management",
    subtitle: "Manage pickups, deliveries, and staff schedules",
  },
  "/admin/payments": {
    title: "Payment Management",
    subtitle: "Monitor transactions and payment records",
  },
};

function AdminTopbar() {
  const location = useLocation();

  const currentPage = pageTitles[location.pathname] || {
    title: "Admin Portal",
    subtitle: "Welcome to EasyLaundry Administration",
  };

  return (
    <header className="admin-topbar">
      <div className="admin-topbar__left">
        <button
          type="button"
          className="admin-topbar__mobile-menu"
          aria-label="Open admin navigation"
          onClick={() =>
            window.dispatchEvent(new Event("open-admin-menu"))
          }
        >
          <Menu size={20} />
        </button>

        <div className="admin-topbar__heading">
          <h1>{currentPage.title}</h1>
          <p>{currentPage.subtitle}</p>
        </div>
      </div>

      <div className="admin-topbar__right">
        <label className="admin-topbar__search">
          <Search size={16} />
          <input
            type="search"
            placeholder="Search anything..."
            aria-label="Search admin portal"
          />
        </label>

        <button
          type="button"
          className="admin-topbar__notification"
          aria-label="Notifications"
        >
          <Bell size={19} />
          <span />
        </button>

        <div className="admin-topbar__divider" />

        <button
          type="button"
          className="admin-topbar__profile"
          aria-label="Admin profile"
        >
          <span className="admin-topbar__avatar">RM</span>

          <span className="admin-topbar__profile-info">
            <strong>Ralph Molina</strong>
            <small>Administrator</small>
          </span>

          <ChevronDown size={15} />
        </button>
      </div>
    </header>
  );
}

export default AdminTopbar;
