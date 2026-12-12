import { Outlet } from "react-router-dom";

import AdminSidebar from "../admin/navigation/AdminSidebar";
import AdminTopbar from "../admin/navigation/AdminTopbar";
import AdminMobileNavigation from "../admin/navigation/AdminMobileNavigation";
import AdminMobileDrawer from "../admin/navigation/AdminMobileDrawer";
import PageTransition from "../shared/motion/PageTransition";
import "../styles/admin/AdminLayout.css";

function AdminLayout() {
  return (
    <div className="admin-layout">
      <AdminSidebar />

      <AdminMobileDrawer />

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