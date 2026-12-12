
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Package,
  Bot,
  UserRound,
} from "lucide-react";
import { ROUTES } from "../../utils/constants";
import "../../styles/user/MobileNavigation.css";
const items = [
  { label: "Home", path: ROUTES.CUSTOMER_DASHBOARD, icon: LayoutDashboard },
  { label: "Book", path: ROUTES.CUSTOMER_BOOKING, icon: CalendarDays },
  { label: "Orders", path: ROUTES.CUSTOMER_ORDERS, icon: Package },
  { label: "Assistant", path: ROUTES.CUSTOMER_AI_ASSISTANT, icon: Bot },
  { label: "Profile", path: ROUTES.CUSTOMER_PROFILE, icon: UserRound },
];

function MobileNavigation() {
  return (
    <nav className="mobile-navigation">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.path}
            to={item.path}
            end
            className={({ isActive }) =>
              `mobile-navigation__item ${
                isActive ? "mobile-navigation__item--active" : ""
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

export default MobileNavigation;
