
import { useEffect, useRef, useState } from "react";
import { Search, Menu, X, LoaderCircle } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import NotificationDropdown from "../../shared/navigation/NotificationDropdown";
import AccountDropdown from "../../shared/navigation/AccountDropdown";
import {
  searchAdmin,
  type AdminSearchResult,
  type AdminSearchResults,
} from "../../services/admin-search.service";
import { ROUTES } from "../../utils/constants";

import "../../styles/admin/AdminTopbar.css";

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  "/admin/dashboard": {
    title: "Dashboard",
    subtitle: "Monitor your laundry business operations",
  },
  "/admin/users": {
    title: "User Management",
    subtitle: "Manage customer and staff accounts",
  },
  "/admin/services": {
    title: "Service Management",
    subtitle: "Manage laundry services and pricing",
  },
  "/admin/orders": {
    title: "Order Management",
    subtitle: "Monitor and manage customer laundry orders",
  },
  "/admin/schedules": {
    title: "Schedule Management",
    subtitle: "Manage pickups, deliveries, and staff schedules",
  },
  "/admin/payments": {
    title: "Payment Management",
    subtitle: "Monitor transactions and payment records",
  },
  "/admin/settings": {
    title: "Business Settings",
    subtitle: "Manage your laundry business information",
  },
  "/admin/account": {
    title: "My Account",
    subtitle: "Manage your personal account information",
  },
};

const searchGroups: {
  key: keyof AdminSearchResults;
  label: string;
}[] = [
  { key: "users", label: "Customers & Staff" },
  { key: "orders", label: "Orders" },
  { key: "payments", label: "Payments" },
  { key: "services", label: "Services" },
];

function AdminTopbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const searchRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AdminSearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const currentPage = pageTitles[location.pathname] || {
    title: "Admin Portal",
    subtitle: "Welcome to EasyLaundry Administration",
  };

  useEffect(() => {
    const trimmedQuery = query.trim();

    if (trimmedQuery.length < 2) {
      setResults(null);
      setLoading(false);
      setError("");
      return;
    }

    let cancelled = false;

    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const data = await searchAdmin(trimmedQuery);

        if (!cancelled) {
          setResults(data.results);
        }
      } catch (searchError) {
        if (!cancelled) {
          setResults(null);
          setError(
            searchError instanceof Error
              ? searchError.message
              : "Unable to complete the search."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [query]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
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

  function openResult(result: AdminSearchResult) {
    setIsOpen(false);
    setQuery("");
    setResults(null);
    navigate(result.path);
  }

  const resultCount = results
    ? Object.values(results).reduce(
        (total, group) => total + group.length,
        0
      )
    : 0;

  return (
    <header className="admin-topbar">
      <div className="admin-topbar__left">
        <button
          type="button"
          className="admin-topbar__mobile-menu"
          aria-label="Open admin navigation"
          onClick={() =>
            window.dispatchEvent(new Event("open-admin-menu"))
          }
        >
          <Menu size={20} />
        </button>

        <div className="admin-topbar__heading">
          <h1>{currentPage.title}</h1>
          <p>{currentPage.subtitle}</p>
        </div>
      </div>

      <div className="admin-topbar__right">
        <div
          className="admin-topbar__search-wrapper"
          ref={searchRef}
        >
          <label className="admin-topbar__search">
            <Search size={16} />

            <input
              type="search"
              placeholder="Search anything..."
              aria-label="Search customers, staff, orders, payments, and services"
              aria-expanded={isOpen}
              aria-controls="admin-search-results"
              value={query}
              onFocus={() => setIsOpen(true)}
              onChange={(event) => {
                setQuery(event.target.value);
                setIsOpen(true);
              }}
            />

            {query && (
              <button
                type="button"
                className="admin-topbar__search-clear"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  setResults(null);
                  setError("");
                }}
              >
                <X size={14} />
              </button>
            )}
          </label>

          {isOpen && query.trim().length >= 2 && (
            <div
              className="admin-search-dropdown"
              id="admin-search-results"
            >
              {loading && (
                <div className="admin-search-message">
                  <LoaderCircle
                    size={17}
                    className="admin-search-spinner"
                  />
                  Searching records...
                </div>
              )}

              {!loading && error && (
                <div className="admin-search-message admin-search-message--error">
                  {error}
                </div>
              )}

              {!loading && !error && results && resultCount === 0 && (
                <div className="admin-search-message">
                  No matching records found.
                </div>
              )}

              {!loading && !error && results && resultCount > 0 && (
                <>
                  {searchGroups.map((group) => {
                    const items = results[group.key];

                    if (items.length === 0) return null;

                    return (
                      <section
                        className="admin-search-group"
                        key={group.key}
                      >
                        <h3>{group.label}</h3>

                        {items.map((item) => (
                          <button
                            type="button"
                            className="admin-search-result"
                            key={`${group.key}-${item.id}`}
                            onClick={() => openResult(item)}
                          >
                            <span className="admin-search-result__content">
                              <strong>{item.title}</strong>
                              <span>{item.subtitle}</span>
                            </span>

                            {item.status && (
                              <span className="admin-search-result__status">
                                {item.status}
                              </span>
                            )}
                          </button>
                        ))}
                      </section>
                    );
                  })}
                </>
              )}
            </div>
          )}
        </div>

        <NotificationDropdown role="admin" />

        <div className="admin-topbar__divider" />

        <AccountDropdown
          accountPath={ROUTES.ADMIN_ACCOUNT}
          roleLabel="Administrator"
          initialsFallback="AD"
        />
      </div>
    </header>
  );
}

export default AdminTopbar;
