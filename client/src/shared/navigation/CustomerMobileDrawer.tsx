import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Droplets,
  LayoutDashboard,
  CalendarDays,
  Package,
  Bot,
  UserRound,
  ChevronLeft,
  LogOut,
  X,
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import { ROUTES } from "../../utils/constants";
import "./MobileDrawer.css";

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

function CustomerMobileDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    const openDrawer = () => setIsOpen(true);

    window.addEventListener("open-customer-menu", openDrawer);

    return () => {
      window.removeEventListener("open-customer-menu", openDrawer);
    };
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function handleLogout() {
    setIsOpen(false);
    logout();
    navigate(ROUTES.LOGIN, { replace: true });
  }

  if (!isOpen) return null;

  return (
    <>
      <button
        type="button"
        className="mobile-drawer-overlay"
        aria-label="Close navigation menu"
        onClick={() => setIsOpen(false)}
      />

      <aside
        className="mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Customer navigation"
      >
        <div className="mobile-drawer__header">
          <Link
            to={ROUTES.CUSTOMER_DASHBOARD}
            className="mobile-drawer__brand"
            onClick={() => setIsOpen(false)}
          >
            <span className="mobile-drawer__brand-icon">
              <Droplets size={22} />
            </span>

            <span className="mobile-drawer__brand-text">
              <strong>EasyLaundry</strong>
              <span>LAUNDRY MANAGEMENT</span>
            </span>
          </Link>

          <button
            type="button"
            className="mobile-drawer__close"
            aria-label="Close navigation"
            onClick={() => setIsOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <div className="mobile-drawer__section-label">
          WORKSPACE
        </div>

        <nav className="mobile-drawer__nav">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `mobile-drawer__link ${
                    isActive ? "mobile-drawer__link--active" : ""
                  }`
                }
              >
                <Icon size={19} strokeWidth={1.9} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="mobile-drawer__bottom">
          <div className="mobile-drawer__help">
            <div className="mobile-drawer__help-icon">
              <Droplets size={19} />
            </div>

            <strong>Need assistance?</strong>
            <p>We're here to help with your laundry needs.</p>

            <Link
              to={ROUTES.CUSTOMER_AI_ASSISTANT}
              onClick={() => setIsOpen(false)}
            >
              Ask our AI Assistant
              <ChevronLeft size={14} />
            </Link>
          </div>

          <button
            type="button"
            className="mobile-drawer__logout"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            <span>Sign Out</span>
          </button>

          <div className="mobile-drawer__version">
            EasyLaundry · Customer Portal
          </div>
        </div>
      </aside>
    </>
  );
}

export default CustomerMobileDrawer;