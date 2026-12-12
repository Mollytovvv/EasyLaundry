import { Outlet } from "react-router-dom";

import Sidebar from "../shared/navigation/Sidebar";
import Topbar from "../shared/navigation/Topbar";
import MobileNavigation from "../shared/navigation/MobileNavigation";
import CustomerMobileDrawer from "../shared/navigation/CustomerMobileDrawer";
import PageTransition from "../shared/motion/PageTransition";
import "../styles/user/CustomerLayout.css";

function CustomerLayout() {
  return (
    <div className="customer-layout">
      <Sidebar />

      <CustomerMobileDrawer />

      <div className="customer-layout__main">
        <Topbar />

        <main className="customer-layout__content">
          <PageTransition>
            <Outlet />
          </PageTransition>
        </main>
      </div>

      <MobileNavigation />
    </div>
  );
}

export default CustomerLayout;