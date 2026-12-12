
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  XCircle,
  Search,
  Truck,
  Package,
  RefreshCw,
} from "lucide-react";

import {
  getAdminSchedules,
  type AdminSchedule,
} from "../../services/admin-schedule.service";

import "../../styles/admin/ScheduleManagementPage.css";

const fulfillmentStatuses = [
  "Awaiting Payment",
  "Confirmed",
  "Processing",
  "Ready for Delivery",
  "Completed",
  "Cancelled",
];

function formatDate(date: string) {
  if (!date) return "—";

  const dateKey = date.slice(0, 10);
  const parsedDate = new Date(`${dateKey}T00:00:00+08:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(parsedDate);
}

function formatTime(time: string) {
  if (!time) return "—";

  const [hours, minutes] = time.slice(0, 5).split(":").map(Number);

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return "—";
  }

  const parsedTime = new Date(
    `2000-01-01T${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00+08:00`
  );

  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(parsedTime);
}

function getErrorMessage(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = error.response;

    if (
      typeof response === "object" &&
      response !== null &&
      "data" in response
    ) {
      const data = response.data;

      if (
        typeof data === "object" &&
        data !== null &&
        "message" in data &&
        typeof data.message === "string"
      ) {
        return data.message;
      }
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

function ScheduleManagementPage() {
  const [schedules, setSchedules] = useState<AdminSchedule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pageError, setPageError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All Types");
  const [selectedStatus, setSelectedStatus] = useState("All Statuses");
  const [selectedDate, setSelectedDate] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadSchedules() {
      try {
        setIsLoading(true);
        setPageError("");

        const data = await getAdminSchedules();

        if (isMounted) {
          setSchedules(data);
        }
      } catch (error) {
        if (isMounted) {
          setPageError(getErrorMessage(error));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadSchedules();

    return () => {
      isMounted = false;
    };
  }, []);

  const statistics = useMemo(
    () => [
      {
        label: "Total Schedules",
        value: schedules.length,
        icon: CalendarDays,
        color: "blue",
      },
      {
        label: "Processing",
        value: schedules.filter(
          (schedule) => schedule.status === "Processing"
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
    const query = searchQuery.toLowerCase().trim();

    return schedules
      .filter((schedule) => {
        const matchesSearch =
          schedule.scheduleCode.toLowerCase().includes(query) ||
          schedule.orderNumber.toLowerCase().includes(query) ||
          schedule.customerName.toLowerCase().includes(query) ||
          schedule.address.toLowerCase().includes(query);

        const matchesType =
          selectedType === "All Types" ||
          schedule.type === selectedType;

        const matchesStatus =
          selectedStatus === "All Statuses" ||
          schedule.status === selectedStatus;

        const matchesDate =
          !selectedDate ||
          schedule.date.slice(0, 10) === selectedDate;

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

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedType("All Types");
    setSelectedStatus("All Statuses");
    setSelectedDate("");
  };

  const handleRefresh = async () => {
    if (isLoading || isRefreshing) return;

    try {
      setIsRefreshing(true);
      setPageError("");

      const data = await getAdminSchedules();

      setSchedules(data);
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setIsRefreshing(false);
    }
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
            Monitor customer pickup and delivery schedules, appointments,
            and order fulfillment progress.
          </p>
        </div>

        <button
          type="button"
          className="schedule-management__add-button"
          onClick={() => void handleRefresh()}
          disabled={isLoading || isRefreshing}
        >
          <RefreshCw
            size={16}
            className={isRefreshing ? "schedule-management__refresh-icon" : ""}
          />
          {isRefreshing ? "Refreshing..." : "Refresh Schedules"}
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
                <strong>{isLoading ? "—" : stat.value}</strong>
              </div>
            </article>
          );
        })}
      </section>

      {/* Schedule Management Panel */}
      <section className="schedule-management__panel">
        <div className="schedule-management__panel-header">
          <div>
            <h3>Pickup & Delivery Schedules</h3>
            <p>
              View customer appointments and monitor their current order
              status. Order status changes are managed in Order Management.
            </p>
          </div>

          <span className="schedule-management__total">
            {isLoading
              ? "Loading schedules..."
              : `${filteredSchedules.length} of ${schedules.length} schedules`}
          </span>
        </div>

        {/* Error Message */}
        {pageError && (
          <div
            className="schedule-management__form-error"
            role="alert"
            style={{ margin: "0 23px 16px" }}
          >
            {pageError}
          </div>
        )}

        {/* Filters */}
        <div className="schedule-management__toolbar">
          <div className="schedule-management__search">
            <Search size={17} />

            <input
              type="search"
              placeholder="Search schedule, order, customer, or address..."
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
            aria-label="Filter by order status"
          >
            <option>All Statuses</option>

            {fulfillmentStatuses.map((status) => (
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
                <th>Address</th>
                <th>Order Status</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6}>
                    <div className="schedule-management__empty">
                      <CalendarDays size={30} />
                      <strong>Loading schedules...</strong>
                      <span>
                        Retrieving schedule records from the database.
                      </span>
                    </div>
                  </td>
                </tr>
              ) : pageError && schedules.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="schedule-management__empty">
                      <CalendarDays size={30} />
                      <strong>Unable to load schedules</strong>
                      <span>
                        Check the server connection and refresh the page.
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {filteredSchedules.map((schedule) => (
                    <tr key={schedule.scheduleId}>
                      <td>
                        <div className="schedule-management__schedule-id">
                          <strong>{schedule.scheduleCode}</strong>
                          <span>{schedule.orderNumber}</span>
                        </div>
                      </td>

                      <td>
                        <strong className="schedule-management__customer">
                          {schedule.customerName}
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
                        <div className="schedule-management__datetime">
                          <strong>{schedule.address}</strong>
                          <span>{schedule.orderNumber}</span>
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
                    </tr>
                  ))}

                  {filteredSchedules.length === 0 && (
                    <tr>
                      <td colSpan={6}>
                        <div className="schedule-management__empty">
                          <CalendarDays size={30} />
                          <strong>No schedules found</strong>
                          <span>
                            {schedules.length === 0
                              ? "There are currently no schedule records."
                              : "Try changing your search or filter criteria."}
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
        <div className="schedule-management__table-footer">
          <span>
            {isLoading
              ? "Loading schedules..."
              : `Showing ${filteredSchedules.length} of ${schedules.length} schedules`}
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
    </div>
  );
}

export default ScheduleManagementPage;
