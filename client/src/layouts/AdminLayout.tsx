
import { Outlet } from "react-router-dom";

import AdminSidebar from "../components/navigation/AdminSidebar";
import AdminTopbar from "../components/navigation/AdminTopbar";
import AdminMobileNavigation from "../components/navigation/AdminMobileNavigation";
import PageTransition from "../components/motion/PageTransition";

import "./AdminLayout.css";

function AdminLayout() {
  return (
    <div className="admin-layout">
      <AdminSidebar />

      <div className="admin-layout__main">
        <AdminTopbar />

        <main className="admin-layout__content">
          <PageTransition>
            <Outlet />
          </PageTransition>
        </main>
      </div>

      <AdminMobileNavigation />
    </div>
  );
}

export default AdminLayout;
