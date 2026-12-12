import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  LogOut,
  UserRound,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../contexts/AuthContext";
import { ROUTES } from "../../utils/constants";

import "./AccountDropdown.css";

interface AccountDropdownProps {
  accountPath: string;
  roleLabel: string;
  initialsFallback: string;
}

function getInitials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function AccountDropdown({
  accountPath,
  roleLabel,
  initialsFallback,
}: AccountDropdownProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const fullName = user?.fullName || roleLabel;
  const initials = getInitials(fullName) || initialsFallback;

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function handleAccountClick() {
    setIsOpen(false);
    navigate(accountPath);
  }

  function handleSignOut() {
    setIsOpen(false);
    logout();
    navigate(ROUTES.LOGIN, { replace: true });
  }

  return (
    <div className="account-dropdown" ref={dropdownRef}>
      <button
        type="button"
        className={`account-dropdown__trigger ${
          isOpen ? "account-dropdown__trigger--active" : ""
        }`}
        aria-label="Open account menu"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span className="account-dropdown__avatar">
          {initials}
        </span>

        <span className="account-dropdown__profile-info">
          <strong>{fullName}</strong>
          <small>{roleLabel}</small>
        </span>

        <ChevronDown
          className={`account-dropdown__chevron ${
            isOpen ? "account-dropdown__chevron--open" : ""
          }`}
          size={15}
        />
      </button>

      {isOpen && (
        <div
          className="account-dropdown__menu"
          role="menu"
          aria-label="Account options"
        >
          <div className="account-dropdown__menu-header">
            <strong>{fullName}</strong>
            <span>{user?.email || ""}</span>
          </div>

          <button
            type="button"
            className="account-dropdown__menu-item"
            role="menuitem"
            onClick={handleAccountClick}
          >
            <UserRound size={17} />
            <span>My Account</span>
          </button>

          <div className="account-dropdown__menu-divider" />

          <button
            type="button"
            className="account-dropdown__menu-item account-dropdown__menu-item--danger"
            role="menuitem"
            onClick={handleSignOut}
          >
            <LogOut size={17} />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default AccountDropdown;
