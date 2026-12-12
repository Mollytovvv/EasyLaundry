import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Droplets,
  LayoutDashboard,
  Users,
  Shirt,
  ClipboardList,
  CalendarDays,
  CreditCard,
  Settings,
  Headset,
  ChevronLeft,
  LogOut,
  X,
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import { ROUTES } from "../../utils/constants";
import "../../shared/navigation/MobileDrawer.css";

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

function AdminMobileDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    const openDrawer = () => setIsOpen(true);

    window.addEventListener("open-admin-menu", openDrawer);

    return () => {
      window.removeEventListener("open-admin-menu", openDrawer);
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
        aria-label="Close admin navigation menu"
        onClick={() => setIsOpen(false)}
      />

      <aside
        className="mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Admin navigation"
      >
        <div className="mobile-drawer__header">
          <Link
            to={ROUTES.ADMIN_DASHBOARD}
            className="mobile-drawer__brand"
            onClick={() => setIsOpen(false)}
          >
            <span className="mobile-drawer__brand-icon">
              <Droplets size={22} />
            </span>

            <span className="mobile-drawer__brand-text">
              <strong>EasyLaundry</strong>
              <span>ADMINISTRATION</span>
            </span>
          </Link>

          <button
            type="button"
            className="mobile-drawer__close"
            aria-label="Close admin navigation"
            onClick={() => setIsOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <div className="mobile-drawer__section-label">
          MANAGEMENT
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

          <NavLink
            to={ROUTES.ADMIN_SETTINGS}
            onClick={() => setIsOpen(false)}
            className={({ isActive }) =>
              `mobile-drawer__link ${
                isActive ? "mobile-drawer__link--active" : ""
              }`
            }
          >
            <Settings size={19} strokeWidth={1.9} />
            <span>Settings</span>
          </NavLink>
        </nav>

        <div className="mobile-drawer__bottom">
          <div className="mobile-drawer__help">
            <div className="mobile-drawer__help-icon">
              <Headset size={19} />
            </div>

            <strong>Need assistance?</strong>
            <p>Manage your laundry operations with ease.</p>

            <Link
              to={ROUTES.ADMIN_DASHBOARD}
              onClick={() => setIsOpen(false)}
            >
              Admin Support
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
            EasyLaundry · Admin Portal
          </div>
        </div>
      </aside>
    </>
  );
}

export default AdminMobileDrawer;