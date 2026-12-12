
import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Package,
  Bot,
  UserRound,
  Droplets,
  ChevronLeft,
  LogOut,
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import { ROUTES } from "../../utils/constants";
import "../../styles/user/Sidebar.css";

const navigationItems = [
  {
    label: "Overview",
    path: ROUTES.CUSTOMER_DASHBOARD,
    icon: LayoutDashboard,
  },
  {
    label: "Book a Service",
    path: ROUTES.CUSTOMER_BOOKING,
    icon: CalendarDays,
  },
  {
    label: "My Orders",
    path: ROUTES.CUSTOMER_ORDERS,
    icon: Package,
  },
  {
    label: "AI Assistant",
    path: ROUTES.CUSTOMER_AI_ASSISTANT,
    icon: Bot,
  },
  {
    label: "My Profile",
    path: ROUTES.CUSTOMER_PROFILE,
    icon: UserRound,
  },
];

function Sidebar() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  function handleLogout() {
    logout();
    navigate(ROUTES.LOGIN, { replace: true });
  }

  return (
    <aside className="customer-sidebar">
      <div className="customer-sidebar__brand">
        <span className="customer-sidebar__brand-icon">
          <Droplets size={22} />
        </span>

        <div className="customer-sidebar__brand-text">
          <strong>EasyLaundry</strong>
          <span>LAUNDRY MANAGEMENT</span>
        </div>
      </div>

      <div className="customer-sidebar__section-label">
        WORKSPACE
      </div>

      <nav className="customer-sidebar__nav">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className={({ isActive }) =>
                `customer-sidebar__link ${
                  isActive ? "customer-sidebar__link--active" : ""
                }`
              }
            >
              <Icon size={18} strokeWidth={1.9} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="customer-sidebar__bottom">
        <div className="customer-sidebar__help">
          <div className="customer-sidebar__help-icon">
            <Droplets size={19} />
          </div>

          <strong>Need assistance?</strong>
          <p>We're here to help with your laundry needs.</p>

          <Link to={ROUTES.CUSTOMER_AI_ASSISTANT}>
            Ask our AI Assistant
            <ChevronLeft
              size={14}
              className="customer-sidebar__help-arrow"
            />
          </Link>
        </div>

        <button
          type="button"
          className="customer-sidebar__settings"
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

        <div className="customer-sidebar__version">
          EasyLaundry Â· Customer Portal
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
