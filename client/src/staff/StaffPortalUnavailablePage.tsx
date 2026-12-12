import { useNavigate } from "react-router-dom";
import { ArrowLeft, LogOut, ShieldCheck } from "lucide-react";

import { useAuth } from "../contexts/AuthContext";
import { ROUTES } from "../utils/constants";

import "../styles/user/StaffPortalUnavailablePage.css";

function StaffPortalUnavailablePage() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  function handleLogout() {
    logout();
    navigate(ROUTES.LOGIN, { replace: true });
  }

  return (
    <main className="staff-unavailable">
      <section className="staff-unavailable__card">
        <div className="staff-unavailable__icon">
          <ShieldCheck size={30} />
        </div>

        <p className="staff-unavailable__eyebrow">
          EASYLAUNDRY STAFF PORTAL
        </p>

        <h1>Staff portal coming soon</h1>

        <p className="staff-unavailable__description">
          Hello, {user?.fullName || "Staff member"}. Your staff
          account is recognized, but the staff portal is not
          available yet.
        </p>

        <p className="staff-unavailable__note">
          Staff dashboard, order operations, and schedule
          management are still under development. Please check
          back when these features become available.
        </p>

        <button
          type="button"
          className="staff-unavailable__button"
          onClick={handleLogout}
        >
          <LogOut size={17} />
          Sign out
        </button>

        <button
          type="button"
          className="staff-unavailable__back"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={15} />
          Go back
        </button>
      </section>
    </main>
  );
}

export default StaffPortalUnavailablePage;
