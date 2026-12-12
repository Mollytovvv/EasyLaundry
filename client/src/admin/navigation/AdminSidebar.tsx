
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Shirt,
  ClipboardList,
  CalendarDays,
  CreditCard,
  Settings,
  Droplets,
  Headset,
  ChevronLeft,
  LogOut,
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import { ROUTES } from "../../utils/constants";
import "../../styles/admin/AdminSidebar.css";

const navigationItems = [
  {
    label: "Dashboard",
    path: ROUTES.ADMIN_DASHBOARD,
    icon: LayoutDashboard,
  },
  {
    label: "User Management",
    path: ROUTES.ADMIN_USERS,
    icon: Users,
  },
  {
    label: "Service Management",
    path: ROUTES.ADMIN_SERVICES,
    icon: Shirt,
  },
  {
    label: "Order Management",
    path: ROUTES.ADMIN_ORDERS,
    icon: ClipboardList,
  },
  {
    label: "Schedule Management",
    path: ROUTES.ADMIN_SCHEDULES,
    icon: CalendarDays,
  },
  {
    label: "Payment Management",
    path: ROUTES.ADMIN_PAYMENTS,
    icon: CreditCard,
  },
];

function AdminSidebar() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  function handleLogout() {
    logout();
    navigate(ROUTES.LOGIN, { replace: true });
  }

  return (
    <aside className="admin-sidebar">
      <Link
        to={ROUTES.ADMIN_DASHBOARD}
        className="admin-sidebar__brand"
      >
        <span className="admin-sidebar__brand-icon">
          <Droplets size={22} />
        </span>

        <div className="admin-sidebar__brand-text">
          <strong>EasyLaundry</strong>
          <span>ADMINISTRATION</span>
        </div>
      </Link>

      <div className="admin-sidebar__section-label">
        MANAGEMENT
      </div>

      <nav className="admin-sidebar__nav">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className={({ isActive }) =>
                `admin-sidebar__link ${
                  isActive ? "admin-sidebar__link--active" : ""
                }`
              }
            >
              <Icon size={18} strokeWidth={1.9} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="admin-sidebar__bottom">
        <NavLink
          to={ROUTES.ADMIN_SETTINGS}
          className={({ isActive }) =>
            `admin-sidebar__settings ${
              isActive ? "admin-sidebar__settings--active" : ""
            }`
          }
        >
          <Settings size={17} />
          <span>Settings</span>
        </NavLink>

        <div className="admin-sidebar__help">
          <div className="admin-sidebar__help-icon">
            <Headset size={19} />
          </div>

          <strong>Need assistance?</strong>

          <p>
            Manage your laundry operations with ease.
          </p>

          <Link to={ROUTES.ADMIN_DASHBOARD}>
            Admin Support
            <ChevronLeft
              size={14}
              className="admin-sidebar__help-arrow"
            />
          </Link>
        </div>

        <button
          type="button"
          className="admin-sidebar__settings"
          onClick={handleLogout}
          style={{
            width: "100%",
            border: 0,
            background: "transparent",
            font: "inherit",
            textAlign: "left",
            cursor: "pointer",
          }}
        >
          <LogOut size={17} />
          <span>Sign Out</span>
        </button>

        <div className="admin-sidebar__version">
          EasyLaundry · Admin Portal
        </div>
      </div>
    </aside>
  );
}

export default AdminSidebar;
