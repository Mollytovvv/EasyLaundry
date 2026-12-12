
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Shirt,
  ClipboardList,
  CalendarDays,
  CreditCard,
} from "lucide-react";

import { ROUTES } from "../../utils/constants";
import "../../styles/admin/AdminMobileNavigation.css";
const items = [
  {
    label: "Home",
    path: ROUTES.ADMIN_DASHBOARD,
    icon: LayoutDashboard,
  },
  {
    label: "Users",
    path: ROUTES.ADMIN_USERS,
    icon: Users,
  },
  {
    label: "Services",
    path: ROUTES.ADMIN_SERVICES,
    icon: Shirt,
  },
  {
    label: "Orders",
    path: ROUTES.ADMIN_ORDERS,
    icon: ClipboardList,
  },
  {
    label: "Schedules",
    path: ROUTES.ADMIN_SCHEDULES,
    icon: CalendarDays,
  },
  {
    label: "Payments",
    path: ROUTES.ADMIN_PAYMENTS,
    icon: CreditCard,
  },
];

function AdminMobileNavigation() {
  return (
    <nav className="admin-mobile-navigation">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.path}
            to={item.path}
            end
            className={({ isActive }) =>
              `admin-mobile-navigation__item ${
                isActive
                  ? "admin-mobile-navigation__item--active"
                  : ""
              }`
            }
          >
            <Icon size={19} strokeWidth={1.9} />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

export default AdminMobileNavigation;
