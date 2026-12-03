
import { useMemo, useState } from "react";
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

import "./UserManagementPage.css";

type UserRole = "Customer" | "Staff" | "Admin";
type UserStatus = "Active" | "Inactive" | "Pending Verification";

type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  joined: string;
};

const mockUsers: User[] = [
  {
    id: "USR-001",
    name: "Maria Santos",
    email: "maria.santos@email.com",
    phone: "0917 123 4567",
    role: "Customer",
    status: "Active",
    joined: "Nov 28, 2026",
  },
  {
    id: "USR-002",
    name: "John Reyes",
    email: "john.reyes@email.com",
    phone: "0918 234 5678",
    role: "Customer",
    status: "Active",
    joined: "Nov 25, 2026",
  },
  {
    id: "USR-003",
    name: "Angela Cruz",
    email: "angela.cruz@email.com",
    phone: "0919 345 6789",
    role: "Customer",
    status: "Pending Verification",
    joined: "Nov 24, 2026",
  },
  {
    id: "USR-004",
    name: "Mark Garcia",
    email: "mark.garcia@email.com",
    phone: "0920 456 7890",
    role: "Staff",
    status: "Active",
    joined: "Nov 20, 2026",
  },
  {
    id: "USR-005",
    name: "Sofia Mendoza",
    email: "sofia.mendoza@email.com",
    phone: "0921 567 8901",
    role: "Customer",
    status: "Inactive",
    joined: "Nov 18, 2026",
  },
  {
    id: "USR-006",
    name: "Daniel Torres",
    email: "daniel.torres@email.com",
    phone: "0922 678 9012",
    role: "Staff",
    status: "Active",
    joined: "Nov 15, 2026",
  },
  {
    id: "USR-007",
    name: "Isabella Flores",
    email: "isabella.flores@email.com",
    phone: "0923 789 0123",
    role: "Customer",
    status: "Active",
    joined: "Nov 12, 2026",
  },
  {
    id: "USR-008",
    name: "Robert Lim",
    email: "robert.lim@email.com",
    phone: "0924 890 1234",
    role: "Admin",
    status: "Active",
    joined: "Nov 10, 2026",
  },
  {
    id: "USR-009",
    name: "Patricia Ramos",
    email: "patricia.ramos@email.com",
    phone: "0925 901 2345",
    role: "Customer",
    status: "Pending Verification",
    joined: "Nov 08, 2026",
  },
  {
    id: "USR-010",
    name: "Kevin Bautista",
    email: "kevin.bautista@email.com",
    phone: "0926 012 3456",
    role: "Staff",
    status: "Inactive",
    joined: "Nov 05, 2026",
  },
];

const roleFilters = ["All Users", "Customers", "Staff", "Admins"];

const statusFilters: UserStatus[] = [
  "Active",
  "Inactive",
  "Pending Verification",
];

function formatStatus(status: string) {
  return status.toLowerCase().replaceAll(" ", "-");
}

function UserManagementPage() {
  const [users, setUsers] = useState<User[]>(mockUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState("All Users");
  const [selectedStatus, setSelectedStatus] = useState("All Statuses");
  const [openActionId, setOpenActionId] = useState<string | null>(null);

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
        user.id.toLowerCase().includes(query) ||
        user.phone.toLowerCase().includes(query);

      const roleMap: Record<string, UserRole | null> = {
        "All Users": null,
        Customers: "Customer",
        Staff: "Staff",
        Admins: "Admin",
      };

      const matchesRole =
        roleMap[selectedRole] === null ||
        user.role === roleMap[selectedRole];

      const matchesStatus =
        selectedStatus === "All Statuses" ||
        user.status === selectedStatus;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, selectedRole, selectedStatus]);

  const handleStatusChange = (userId: string) => {
    setUsers((currentUsers) =>
      currentUsers.map((user) => {
        if (user.id !== userId) {
          return user;
        }

        // Email verification must happen before account activation.
        if (user.status === "Pending Verification") {
          return user;
        }

        // Administrative accounts are managed separately.
        if (user.role === "Admin") {
          return user;
        }

        return {
          ...user,
          status: user.status === "Active" ? "Inactive" : "Active",
        };
      })
    );

    setOpenActionId(null);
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
                <strong>{stat.value}</strong>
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
            {filteredUsers.length} of {users.length} users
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
              {filteredUsers.map((user) => {
                const isPending =
                  user.status === "Pending Verification";
                const isAdmin = user.role === "Admin";

                return (
                  <tr key={user.id}>
                    <td>
                      <div className="user-management__user">
                        <div className="user-management__avatar">
                          {user.name
                            .split(" ")
                            .map((part) => part[0])
                            .slice(0, 2)
                            .join("")}
                        </div>

                        <div className="user-management__user-info">
                          <strong>{user.name}</strong>
                          <span>{user.id}</span>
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
                          {user.phone}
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
                      {user.joined}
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
                          aria-expanded={openActionId === user.id}
                          onClick={() =>
                            setOpenActionId(
                              openActionId === user.id ? null : user.id
                            )
                          }
                        >
                          <MoreHorizontal size={19} />
                        </button>

                        {openActionId === user.id && (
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
                                onClick={() => handleStatusChange(user.id)}
                              >
                                {user.status === "Active"
                                  ? (
                                    <>
                                      <UserX size={14} />
                                      Deactivate account
                                    </>
                                  )
                                  : (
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
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="user-management__table-footer">
          <span>
            Showing {filteredUsers.length} of {users.length} accounts
          </span>
        </div>
      </section>
    </div>
  );
}

export default UserManagementPage;
