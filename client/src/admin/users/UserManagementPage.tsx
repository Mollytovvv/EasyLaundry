
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserRound,
  UserCheck,
  UserX,
  Search,
  SlidersHorizontal,
  Mail,
  Phone,
  MoreHorizontal,
  ShieldCheck,
  Clock3,
} from "lucide-react";

import {
  getAdminUsers,
  updateAdminUserStatus,
  type AdminUser,
  type AdminUserRole,
  type AdminUserStatus,
} from "../../services/admin-user.service";

import SuccessModal from "../../shared/components/SuccessModal";
import "../../styles/admin/UserManagementPage.css";

const roleFilters = ["All Users", "Customers", "Staff", "Admins"];

const statusFilters: AdminUserStatus[] = [
  "Active",
  "Inactive",
  "Pending Verification",
];

const roleMap: Record<string, AdminUserRole | null> = {
  "All Users": null,
  Customers: "Customer",
  Staff: "Staff",
  Admins: "Admin",
};

function formatStatus(status: string) {
  return status.toLowerCase().replaceAll(" ", "-");
}

function formatJoinedDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function getErrorMessage(error: unknown, fallback: string) {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string;
          };
        };
      }
    ).response;

    if (response?.data?.message) {
      return response.data.message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

function UserManagementPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState("All Users");
  const [selectedStatus, setSelectedStatus] = useState("All Statuses");
  const [openActionId, setOpenActionId] = useState<number | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [updatedUser, setUpdatedUser] = useState<{
    name: string;
    email: string;
    status: AdminUserStatus;
  } | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadUsers() {
      try {
        setIsLoading(true);
        setLoadError("");

        const data = await getAdminUsers();

        if (isMounted) {
          setUsers(data);
        }
      } catch (error) {
        if (isMounted) {
          setLoadError(
            getErrorMessage(error, "Unable to retrieve user accounts.")
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadUsers();

    return () => {
      isMounted = false;
    };
  }, []);

  const statistics = useMemo(
    () => [
      {
        label: "Total Users",
        value: users.length,
        icon: Users,
        color: "blue",
      },
      {
        label: "Customers",
        value: users.filter((user) => user.role === "Customer").length,
        icon: UserRound,
        color: "purple",
      },
      {
        label: "Active Accounts",
        value: users.filter((user) => user.status === "Active").length,
        icon: UserCheck,
        color: "green",
      },
      {
        label: "Pending Verification",
        value: users.filter(
          (user) => user.status === "Pending Verification"
        ).length,
        icon: Clock3,
        color: "orange",
      },
    ],
    [users]
  );

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const query = searchQuery.trim().toLowerCase();

      const matchesSearch =
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.userCode.toLowerCase().includes(query) ||
        (user.phone ?? "").toLowerCase().includes(query);

      const selectedRoleValue = roleMap[selectedRole];

      const matchesRole =
        selectedRoleValue === null ||
        user.role === selectedRoleValue;

      const matchesStatus =
        selectedStatus === "All Statuses" ||
        user.status === selectedStatus;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, selectedRole, selectedStatus]);

  const handleStatusChange = async (user: AdminUser) => {
    if (
      user.role === "Admin" ||
      user.status === "Pending Verification" ||
      updatingUserId !== null
    ) {
      return;
    }

    const newStatus: AdminUserStatus =
      user.status === "Active" ? "Inactive" : "Active";

    try {
      setActionError("");
      setUpdatingUserId(user.userId);

      await updateAdminUserStatus(user.userId, newStatus);

      setUsers((currentUsers) =>
        currentUsers.map((currentUser) =>
          currentUser.userId === user.userId
            ? { ...currentUser, status: newStatus }
            : currentUser
        )
      );

      setUpdatedUser({
        name: user.name,
        email: user.email,
        status: newStatus,
      });

      setOpenActionId(null);
      setShowSuccessModal(true);
    } catch (error) {
      setActionError(
        getErrorMessage(error, "Unable to update this account.")
      );
    } finally {
      setUpdatingUserId(null);
    }
  };

  return (
    <div className="user-management">
      {/* Page Introduction */}
      <section className="user-management__intro">
        <div>
          <span className="user-management__eyebrow">
            ACCOUNT ADMINISTRATION
          </span>

          <h2>User Management</h2>

          <p>
            View, monitor, and manage customer and staff accounts.
          </p>
        </div>
      </section>

      {/* Statistics */}
      <section className="user-management__statistics">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              className="user-management__stat-card"
              key={stat.label}
            >
              <div
                className={`user-management__stat-icon user-management__stat-icon--${stat.color}`}
              >
                <Icon size={20} />
              </div>

              <div className="user-management__stat-content">
                <span>{stat.label}</span>
                <strong>{isLoading ? "—" : stat.value}</strong>
              </div>
            </article>
          );
        })}
      </section>

      {/* User Management Panel */}
      <section className="user-management__panel">
        <div className="user-management__panel-header">
          <div>
            <h3>All Accounts</h3>
            <p>
              Manage registered users and monitor email verification.
            </p>
          </div>

          <span className="user-management__total">
            {isLoading
              ? "Loading users..."
              : `${filteredUsers.length} of ${users.length} users`}
          </span>
        </div>

        {/* Filters */}
        <div className="user-management__toolbar">
          <div className="user-management__search">
            <Search size={17} />

            <input
              type="search"
              placeholder="Search by name, email, phone, or ID..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <div className="user-management__status-filter">
            <SlidersHorizontal size={15} />

            <select
              value={selectedStatus}
              onChange={(event) => setSelectedStatus(event.target.value)}
              aria-label="Filter by account status"
            >
              <option value="All Statuses">All Statuses</option>

              {statusFilters.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Role Tabs */}
        <div className="user-management__tabs">
          {roleFilters.map((role) => (
            <button
              type="button"
              key={role}
              className={`user-management__tab ${
                selectedRole === role
                  ? "user-management__tab--active"
                  : ""
              }`}
              onClick={() => {
                setSelectedRole(role);
                setOpenActionId(null);
              }}
            >
              {role}
            </button>
          ))}
        </div>

        {/* Error Messages */}
        {loadError && (
          <div role="alert">
            Unable to load accounts: {loadError}
          </div>
        )}

        {actionError && (
          <div role="alert">
            {actionError}
          </div>
        )}

        {/* Users Table */}
        <div className="user-management__table-wrapper">
          <table className="user-management__table">
            <thead>
              <tr>
                <th>User</th>
                <th>Contact Information</th>
                <th>Role</th>
                <th>Date Joined</th>
                <th>Account Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6}>
                    <div className="user-management__empty">
                      <Users size={28} />
                      <strong>Loading accounts...</strong>
                      <span>
                        Retrieving registered users from the database.
                      </span>
                    </div>
                  </td>
                </tr>
              ) : loadError ? (
                <tr>
                  <td colSpan={6}>
                    <div className="user-management__empty">
                      <Users size={28} />
                      <strong>Unable to load users</strong>
                      <span>
                        Check the server connection and try again.
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {filteredUsers.map((user) => {
                    const isPending =
                      user.status === "Pending Verification";

                    const isAdmin = user.role === "Admin";

                    const isUpdating =
                      updatingUserId === user.userId;

                    return (
                      <tr key={user.userId}>
                        <td>
                          <div className="user-management__user">
                            <div className="user-management__avatar">
                              {getInitials(user.name)}
                            </div>

                            <div className="user-management__user-info">
                              <strong>{user.name}</strong>
                              <span>{user.userCode}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="user-management__contact">
                            <span>
                              <Mail size={13} />
                              {user.email}
                            </span>

                            <span>
                              <Phone size={13} />
                              {user.phone || "Not provided"}
                            </span>
                          </div>
                        </td>

                        <td>
                          <span
                            className={`user-management__role user-management__role--${user.role.toLowerCase()}`}
                          >
                            {user.role}
                          </span>
                        </td>

                        <td className="user-management__date">
                          {formatJoinedDate(user.joined)}
                        </td>

                        <td>
                          <span
                            className={`user-management__status user-management__status--${formatStatus(user.status)}`}
                          >
                            <span />
                            {user.status}
                          </span>
                        </td>

                        <td>
                          <div className="user-management__actions">
                            <button
                              type="button"
                              className="user-management__action-button"
                              aria-label={`Actions for ${user.name}`}
                              aria-expanded={
                                openActionId === user.userId
                              }
                              onClick={() =>
                                setOpenActionId(
                                  openActionId === user.userId
                                    ? null
                                    : user.userId
                                )
                              }
                            >
                              <MoreHorizontal size={19} />
                            </button>

                            {openActionId === user.userId && (
                              <div className="user-management__action-menu">
                                {isPending ? (
                                  <button type="button" disabled>
                                    <Clock3 size={14} />
                                    Awaiting email verification
                                  </button>
                                ) : isAdmin ? (
                                  <button type="button" disabled>
                                    <ShieldCheck size={14} />
                                    Admin account managed separately
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={updatingUserId !== null}
                                    onClick={() =>
                                      handleStatusChange(user)
                                    }
                                  >
                                    {isUpdating ? (
                                      "Updating..."
                                    ) : user.status === "Active" ? (
                                      <>
                                        <UserX size={14} />
                                        Deactivate account
                                      </>
                                    ) : (
                                      <>
                                        <UserCheck size={14} />
                                        Activate account
                                      </>
                                    )}
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan={6}>
                        <div className="user-management__empty">
                          <Users size={28} />
                          <strong>No users found</strong>
                          <span>
                            Try changing your search or filter criteria.
                          </span>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="user-management__table-footer">
          <span>
            {isLoading
              ? "Loading accounts..."
              : `Showing ${filteredUsers.length} of ${users.length} accounts`}
          </span>
        </div>
      </section>

      {/* Account Status Success Modal */}
      <SuccessModal
        open={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title={
          updatedUser?.status === "Active"
            ? "Account Activated Successfully!"
            : "Account Deactivated Successfully!"
        }
        description={
          updatedUser?.status === "Active"
            ? "The user account has been successfully activated."
            : "The user account has been successfully deactivated."
        }
        buttonText="Continue"
        details={
          updatedUser && (
            <div className="user-management__success-details">
              <div>
                <span>Account Name</span>
                <strong>{updatedUser.name}</strong>
              </div>

              <div>
                <span>Email Address</span>
                <strong>{updatedUser.email}</strong>
              </div>

              <div>
                <span>Account Status</span>
                <strong>{updatedUser.status}</strong>
              </div>
            </div>
          )
        }
      />
    </div>
  );
}

export default UserManagementPage;
