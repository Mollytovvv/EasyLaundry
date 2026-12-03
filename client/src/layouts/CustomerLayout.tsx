
import { Outlet } from "react-router-dom";

import Sidebar from "../components/navigation/Sidebar";
import Topbar from "../components/navigation/Topbar";
import MobileNavigation from "../components/navigation/MobileNavigation";
import PageTransition from "../components/motion/PageTransition";

import "./CustomerLayout.css";

function CustomerLayout() {
  return (
    <div className="customer-layout">
      <Sidebar />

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
