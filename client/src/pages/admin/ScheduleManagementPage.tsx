
import { useMemo, useState, type FormEvent } from "react";
import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  XCircle,
  Search,
  Plus,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  UserRound,
  Truck,
  Package,
} from "lucide-react";

import "./ScheduleManagementPage.css";

type ScheduleType = "Pickup" | "Delivery";

type ScheduleStatus =
  | "Scheduled"
  | "In Progress"
  | "Completed"
  | "Cancelled";

type LaundrySchedule = {
  id: string;
  orderId: string;
  customer: string;
  type: ScheduleType;
  date: string;
  time: string;
  address: string;
  assignedStaff: string;
  status: ScheduleStatus;
};

type ScheduleFormData = {
  orderId: string;
  customer: string;
  type: ScheduleType;
  date: string;
  time: string;
  address: string;
  assignedStaff: string;
  status: ScheduleStatus;
};

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const initialSchedules: LaundrySchedule[] = [
  {
    id: "SCH-001",
    orderId: "ORD-2026-001",
    customer: "Maria Santos",
    type: "Pickup",
    date: "2026-12-01",
    time: "09:00",
    address: "123 Sampaguita Street, Makati City",
    assignedStaff: "Mark Garcia",
    status: "Completed",
  },
  {
    id: "SCH-002",
    orderId: "ORD-2026-002",
    customer: "John Reyes",
    type: "Pickup",
    date: "2026-12-01",
    time: "10:30",
    address: "45 Mabini Street, Pasig City",
    assignedStaff: "Daniel Torres",
    status: "Scheduled",
  },
  {
    id: "SCH-003",
    orderId: "ORD-2026-004",
    customer: "Sofia Mendoza",
    type: "Delivery",
    date: "2026-12-01",
    time: "13:00",
    address: "17 Rizal Street, Mandaluyong City",
    assignedStaff: "Mark Garcia",
    status: "In Progress",
  },
  {
    id: "SCH-004",
    orderId: "ORD-2026-006",
    customer: "Isabella Flores",
    type: "Pickup",
    date: "2026-12-01",
    time: "14:30",
    address: "56 Taft Avenue, Manila City",
    assignedStaff: "Daniel Torres",
    status: "Scheduled",
  },
  {
    id: "SCH-005",
    orderId: "ORD-2026-003",
    customer: "Angela Cruz",
    type: "Pickup",
    date: "2026-12-02",
    time: "09:30",
    address: "88 Bonifacio Avenue, Quezon City",
    assignedStaff: "Mark Garcia",
    status: "Scheduled",
  },
  {
    id: "SCH-006",
    orderId: "ORD-2026-001",
    customer: "Maria Santos",
    type: "Delivery",
    date: "2026-12-02",
    time: "15:00",
    address: "123 Sampaguita Street, Makati City",
    assignedStaff: "Daniel Torres",
    status: "Scheduled",
  },
  {
    id: "SCH-007",
    orderId: "ORD-2026-005",
    customer: "Daniel Torres",
    type: "Delivery",
    date: "2026-11-29",
    time: "11:00",
    address: "22 Aurora Boulevard, Pasay City",
    assignedStaff: "Mark Garcia",
    status: "Completed",
  },
  {
    id: "SCH-008",
    orderId: "ORD-2026-008",
    customer: "Kevin Bautista",
    type: "Pickup",
    date: "2026-11-30",
    time: "10:00",
    address: "19 Shaw Boulevard, Mandaluyong City",
    assignedStaff: "Unassigned",
    status: "Cancelled",
  },
];

const staffMembers = [
  "Mark Garcia",
  "Daniel Torres",
  "Unassigned",
];

const emptyForm: ScheduleFormData = {
  orderId: "",
  customer: "",
  type: "Pickup",
  date: getLocalDate(),
  time: "09:00",
  address: "",
  assignedStaff: "Unassigned",
  status: "Scheduled",
};

const scheduleStatuses: ScheduleStatus[] = [
  "Scheduled",
  "In Progress",
  "Completed",
  "Cancelled",
];

function formatDate(date: string) {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-PH", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function formatTime(time: string) {
  if (!time) return "—";

  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-PH", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function ScheduleManagementPage() {
  const [schedules, setSchedules] =
    useState<LaundrySchedule[]>(initialSchedules);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All Types");
  const [selectedStatus, setSelectedStatus] = useState("All Statuses");
  const [selectedDate, setSelectedDate] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingScheduleId, setEditingScheduleId] = useState<string | null>(
    null
  );

  const [formData, setFormData] = useState<ScheduleFormData>(emptyForm);
  const [formError, setFormError] = useState("");
  const [openActionId, setOpenActionId] = useState<string | null>(null);

  const editingSchedule = schedules.find(
    (schedule) => schedule.id === editingScheduleId
  );

  const isTerminalSchedule =
    editingSchedule?.status === "Completed" ||
    editingSchedule?.status === "Cancelled";

  const statistics = useMemo(
    () => [
      {
        label: "Total Schedules",
        value: schedules.length,
        icon: CalendarDays,
        color: "blue",
      },
      {
        label: "Scheduled",
        value: schedules.filter(
          (schedule) => schedule.status === "Scheduled"
        ).length,
        icon: Clock3,
        color: "orange",
      },
      {
        label: "Completed",
        value: schedules.filter(
          (schedule) => schedule.status === "Completed"
        ).length,
        icon: CheckCircle2,
        color: "green",
      },
      {
        label: "Cancelled",
        value: schedules.filter(
          (schedule) => schedule.status === "Cancelled"
        ).length,
        icon: XCircle,
        color: "red",
      },
    ],
    [schedules]
  );

  const filteredSchedules = useMemo(() => {
    return schedules
      .filter((schedule) => {
        const query = searchQuery.toLowerCase().trim();

        const matchesSearch =
          schedule.id.toLowerCase().includes(query) ||
          schedule.orderId.toLowerCase().includes(query) ||
          schedule.customer.toLowerCase().includes(query) ||
          schedule.assignedStaff.toLowerCase().includes(query) ||
          schedule.address.toLowerCase().includes(query);

        const matchesType =
          selectedType === "All Types" ||
          schedule.type === selectedType;

        const matchesStatus =
          selectedStatus === "All Statuses" ||
          schedule.status === selectedStatus;

        const matchesDate =
          !selectedDate || schedule.date === selectedDate;

        return (
          matchesSearch &&
          matchesType &&
          matchesStatus &&
          matchesDate
        );
      })
      .sort((a, b) => {
        const dateComparison = a.date.localeCompare(b.date);

        if (dateComparison !== 0) return dateComparison;

        return a.time.localeCompare(b.time);
      });
  }, [
    schedules,
    searchQuery,
    selectedType,
    selectedStatus,
    selectedDate,
  ]);

  const openAddForm = () => {
    setEditingScheduleId(null);
    setFormData({
      ...emptyForm,
      date: getLocalDate(),
    });
    setFormError("");
    setIsFormOpen(true);
    setOpenActionId(null);
  };

  const openEditForm = (schedule: LaundrySchedule) => {
    setEditingScheduleId(schedule.id);

    setFormData({
      orderId: schedule.orderId,
      customer: schedule.customer,
      type: schedule.type,
      date: schedule.date,
      time: schedule.time,
      address: schedule.address,
      assignedStaff: schedule.assignedStaff,
      status: schedule.status,
    });

    setFormError("");
    setIsFormOpen(true);
    setOpenActionId(null);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingScheduleId(null);
    setFormData({
      ...emptyForm,
      date: getLocalDate(),
    });
    setFormError("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedOrderId = formData.orderId.trim().toUpperCase();
    const normalizedCustomer = formData.customer.trim();
    const normalizedAddress = formData.address.trim();

    if (
      !normalizedOrderId ||
      !normalizedCustomer ||
      !normalizedAddress ||
      !formData.date ||
      !formData.time
    ) {
      setFormError("Please complete all required schedule fields.");
      return;
    }

    const duplicateSchedule = schedules.some((schedule) => {
      if (schedule.id === editingScheduleId) return false;

      return (
        schedule.orderId.toLowerCase() === normalizedOrderId.toLowerCase() &&
        schedule.type === formData.type &&
        schedule.date === formData.date &&
        schedule.time === formData.time &&
        schedule.status !== "Cancelled"
      );
    });

    if (duplicateSchedule) {
      setFormError(
        "A schedule with this order, type, date, and time already exists."
      );
      return;
    }

    if (isTerminalSchedule && editingSchedule) {
      setSchedules((currentSchedules) =>
        currentSchedules.map((schedule) =>
          schedule.id === editingScheduleId
            ? {
                ...schedule,
                orderId: normalizedOrderId,
                customer: normalizedCustomer,
                type: formData.type,
                date: formData.date,
                time: formData.time,
                address: normalizedAddress,
                assignedStaff: formData.assignedStaff,
              }
            : schedule
        )
      );
    } else if (editingScheduleId) {
      setSchedules((currentSchedules) =>
        currentSchedules.map((schedule) =>
          schedule.id === editingScheduleId
            ? {
                ...schedule,
                ...formData,
                orderId: normalizedOrderId,
                customer: normalizedCustomer,
                address: normalizedAddress,
              }
            : schedule
        )
      );
    } else {
      const nextNumber =
        Math.max(
          0,
          ...schedules.map((schedule) =>
            Number(schedule.id.replace("SCH-", ""))
          )
        ) + 1;

      const newSchedule: LaundrySchedule = {
        id: `SCH-${String(nextNumber).padStart(3, "0")}`,
        ...formData,
        orderId: normalizedOrderId,
        customer: normalizedCustomer,
        address: normalizedAddress,
      };

      setSchedules((currentSchedules) => [
        ...currentSchedules,
        newSchedule,
      ]);
    }

    closeForm();
  };

  const updateScheduleStatus = (
    scheduleId: string,
    status: ScheduleStatus
  ) => {
    setSchedules((currentSchedules) =>
      currentSchedules.map((schedule) => {
        if (schedule.id !== scheduleId) return schedule;

        if (
          schedule.status === "Completed" ||
          schedule.status === "Cancelled"
        ) {
          return schedule;
        }

        return { ...schedule, status };
      })
    );

    setOpenActionId(null);
  };

  const handleDelete = (schedule: LaundrySchedule) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete schedule ${schedule.id}?`
    );

    if (!confirmed) return;

    setSchedules((currentSchedules) =>
      currentSchedules.filter((item) => item.id !== schedule.id)
    );

    setOpenActionId(null);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedType("All Types");
    setSelectedStatus("All Statuses");
    setSelectedDate("");
  };

  return (
    <div className="schedule-management">
      {/* Page Introduction */}
      <section className="schedule-management__intro">
        <div>
          <span className="schedule-management__eyebrow">
            LAUNDRY OPERATIONS
          </span>

          <h2>Schedule Management</h2>

          <p>
            Organize customer pickups, deliveries, and staff assignments.
          </p>
        </div>

        <button
          type="button"
          className="schedule-management__add-button"
          onClick={openAddForm}
        >
          <Plus size={17} />
          Add Schedule
        </button>
      </section>

      {/* Statistics */}
      <section className="schedule-management__statistics">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              className="schedule-management__stat-card"
              key={stat.label}
            >
              <div
                className={`schedule-management__stat-icon schedule-management__stat-icon--${stat.color}`}
              >
                <Icon size={20} />
              </div>

              <div className="schedule-management__stat-content">
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
              </div>
            </article>
          );
        })}
      </section>

      {/* Schedule Panel */}
      <section className="schedule-management__panel">
        <div className="schedule-management__panel-header">
          <div>
            <h3>Pickup & Delivery Schedules</h3>
            <p>Review appointments and manage staff assignments.</p>
          </div>

          <span className="schedule-management__total">
            {filteredSchedules.length} of {schedules.length} schedules
          </span>
        </div>

        {/* Filters */}
        <div className="schedule-management__toolbar">
          <div className="schedule-management__search">
            <Search size={17} />

            <input
              type="search"
              placeholder="Search schedule, order, customer, or staff..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <select
            className="schedule-management__filter"
            value={selectedType}
            onChange={(event) => setSelectedType(event.target.value)}
            aria-label="Filter by schedule type"
          >
            <option>All Types</option>
            <option>Pickup</option>
            <option>Delivery</option>
          </select>

          <select
            className="schedule-management__filter"
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            aria-label="Filter by schedule status"
          >
            <option>All Statuses</option>

            {scheduleStatuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>

          <input
            className="schedule-management__date-filter"
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
            aria-label="Filter by schedule date"
          />
        </div>

        {/* Schedule Table */}
        <div className="schedule-management__table-wrapper">
          <table className="schedule-management__table">
            <thead>
              <tr>
                <th>Schedule</th>
                <th>Customer</th>
                <th>Type</th>
                <th>Date & Time</th>
                <th>Assigned Staff</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredSchedules.map((schedule) => (
                <tr key={schedule.id}>
                  <td>
                    <div className="schedule-management__schedule-id">
                      <strong>{schedule.id}</strong>
                      <span>{schedule.orderId}</span>
                    </div>
                  </td>

                  <td>
                    <strong className="schedule-management__customer">
                      {schedule.customer}
                    </strong>
                  </td>

                  <td>
                    <span
                      className={`schedule-management__type schedule-management__type--${schedule.type.toLowerCase()}`}
                    >
                      {schedule.type === "Pickup" ? (
                        <Package size={13} />
                      ) : (
                        <Truck size={13} />
                      )}

                      {schedule.type}
                    </span>
                  </td>

                  <td>
                    <div className="schedule-management__datetime">
                      <strong>{formatDate(schedule.date)}</strong>
                      <span>{formatTime(schedule.time)}</span>
                    </div>
                  </td>

                  <td>
                    <div className="schedule-management__staff">
                      <div className="schedule-management__staff-avatar">
                        <UserRound size={14} />
                      </div>

                      <span>{schedule.assignedStaff}</span>
                    </div>
                  </td>

                  <td>
                    <span
                      className={`schedule-management__status schedule-management__status--${schedule.status.toLowerCase().replaceAll(" ", "-")}`}
                    >
                      <span />
                      {schedule.status}
                    </span>
                  </td>

                  <td>
                    <div className="schedule-management__actions">
                      <button
                        type="button"
                        className="schedule-management__action-button"
                        aria-label={`Edit ${schedule.id}`}
                        onClick={() => openEditForm(schedule)}
                      >
                        <Pencil size={15} />
                      </button>

                      <div className="schedule-management__action-wrapper">
                        <button
                          type="button"
                          className="schedule-management__action-button"
                          aria-label={`More actions for ${schedule.id}`}
                          aria-expanded={openActionId === schedule.id}
                          onClick={() =>
                            setOpenActionId(
                              openActionId === schedule.id
                                ? null
                                : schedule.id
                            )
                          }
                        >
                          <MoreHorizontal size={18} />
                        </button>

                        {openActionId === schedule.id && (
                          <div className="schedule-management__action-menu">
                            <strong>Update Status</strong>

                            {scheduleStatuses.map((status) => (
                              <button
                                type="button"
                                key={status}
                                disabled={
                                  schedule.status === status ||
                                  schedule.status === "Completed" ||
                                  schedule.status === "Cancelled"
                                }
                                onClick={() =>
                                  updateScheduleStatus(
                                    schedule.id,
                                    status
                                  )
                                }
                              >
                                {status}
                              </button>
                            ))}

                            <button
                              type="button"
                              className="schedule-management__delete-action"
                              onClick={() => handleDelete(schedule)}
                            >
                              <Trash2 size={13} />
                              Delete Schedule
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredSchedules.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className="schedule-management__empty">
                      <CalendarDays size={30} />
                      <strong>No schedules found</strong>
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
        <div className="schedule-management__table-footer">
          <span>
            Showing {filteredSchedules.length} of {schedules.length} schedules
          </span>

          <button
            type="button"
            className="schedule-management__clear-filter"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>
      </section>

      {/* Add / Edit Schedule Modal */}
      {isFormOpen && (
        <div
          className="schedule-management__modal-overlay"
          onClick={closeForm}
        >
          <section
            className="schedule-management__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="schedule-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="schedule-management__modal-header">
              <div>
                <span className="schedule-management__eyebrow">
                  SCHEDULE PLANNER
                </span>

                <h3 id="schedule-modal-title">
                  {editingScheduleId
                    ? "Edit Schedule"
                    : "Create New Schedule"}
                </h3>

                <p>
                  Enter the appointment and assignment details.
                </p>
              </div>

              <button
                type="button"
                className="schedule-management__modal-close"
                onClick={closeForm}
                aria-label="Close modal"
              >
                <X size={19} />
              </button>
            </div>

            <form
              className="schedule-management__form"
              onSubmit={handleSubmit}
            >
              <div className="schedule-management__form-row">
                <label>
                  Order ID
                  <input
                    type="text"
                    value={formData.orderId}
                    onChange={(event) => {
                      setFormData({
                        ...formData,
                        orderId: event.target.value,
                      });
                      setFormError("");
                    }}
                    placeholder="e.g. ORD-2026-009"
                    required
                  />
                </label>

                <label>
                  Customer Name
                  <input
                    type="text"
                    value={formData.customer}
                    onChange={(event) => {
                      setFormData({
                        ...formData,
                        customer: event.target.value,
                      });
                      setFormError("");
                    }}
                    placeholder="Enter customer name"
                    required
                  />
                </label>
              </div>

              <div className="schedule-management__form-row">
                <label>
                  Schedule Type
                  <select
                    value={formData.type}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        type: event.target.value as ScheduleType,
                      })
                    }
                  >
                    <option value="Pickup">Pickup</option>
                    <option value="Delivery">Delivery</option>
                  </select>
                </label>

                <label>
                  Schedule Status
                  <select
                    value={formData.status}
                    disabled={Boolean(isTerminalSchedule)}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        status: event.target.value as ScheduleStatus,
                      })
                    }
                  >
                    {scheduleStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {isTerminalSchedule && (
                <p className="schedule-management__form-notice">
                  Completed and cancelled schedules cannot be reopened or
                  assigned a different status.
                </p>
              )}

              <div className="schedule-management__form-row">
                <label>
                  Date
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(event) => {
                      setFormData({
                        ...formData,
                        date: event.target.value,
                      });
                      setFormError("");
                    }}
                    required
                  />
                </label>

                <label>
                  Time
                  <input
                    type="time"
                    value={formData.time}
                    onChange={(event) => {
                      setFormData({
                        ...formData,
                        time: event.target.value,
                      });
                      setFormError("");
                    }}
                    required
                  />
                </label>
              </div>

              <label>
                Pickup / Delivery Address
                <textarea
                  value={formData.address}
                  onChange={(event) => {
                    setFormData({
                      ...formData,
                      address: event.target.value,
                    });
                    setFormError("");
                  }}
                  placeholder="Enter complete address"
                  rows={3}
                  required
                />
              </label>

              <label>
                Assigned Staff
                <select
                  value={formData.assignedStaff}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      assignedStaff: event.target.value,
                    })
                  }
                >
                  {staffMembers.map((staff) => (
                    <option key={staff} value={staff}>
                      {staff}
                    </option>
                  ))}
                </select>
              </label>

              {formError && (
                <p className="schedule-management__form-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="schedule-management__form-actions">
                <button
                  type="button"
                  className="schedule-management__cancel-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="schedule-management__save-button"
                >
                  <CalendarDays size={15} />
                  {editingScheduleId
                    ? "Save Changes"
                    : "Create Schedule"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default ScheduleManagementPage;
