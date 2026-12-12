
import { useEffect, useState } from "react";

import {
  Users,
  ClipboardList,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
  Clock3,
  Truck,
  WashingMachine,
  PackageCheck,
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

import { Link } from "react-router-dom";
import { ROUTES } from "../../utils/constants";

import {
  getAdminDashboard,
  type AdminDashboardData,
} from "../../services/admin-dashboard.service";

import "../../styles/admin/AdminDashboardPage.css";

const TIME_ZONE = "Asia/Manila";

function formatStatus(status: string) {
  return status.toLowerCase().replaceAll(" ", "-");
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatDate(date: string) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-PH", {
    timeZone: TIME_ZONE,
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(parsedDate);
}

function formatToday() {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());
}

function formatPercentage(value: number) {
  return `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;
}

function getProgressWidth(value: number) {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(100, Math.max(0, value));
}

function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const data = await getAdminDashboard();

        if (isMounted) {
          setDashboard(data);
        }
      } catch (err) {
        console.error("Failed to load admin dashboard:", err);

        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load dashboard data."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, [reloadCount]);

  const today = formatToday();

  if (loading) {
    return (
      <div className="admin-dashboard">
        <section className="admin-dashboard__welcome">
          <div>
            <span className="admin-dashboard__eyebrow">
              ADMINISTRATION OVERVIEW
            </span>

            <h2>Welcome back, Admin!</h2>
            <p>Loading your dashboard data...</p>
          </div>
        </section>

        <div className="admin-dashboard__loading">
          <RefreshCw size={20} className="admin-dashboard__loading-icon" />
          <span>Preparing your dashboard...</span>
        </div>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="admin-dashboard">
        <section className="admin-dashboard__welcome">
          <div>
            <span className="admin-dashboard__eyebrow">
              ADMINISTRATION OVERVIEW
            </span>

            <h2>Welcome back, Admin!</h2>
            <p>Here's what's happening with your laundry business today.</p>
          </div>

          <div className="admin-dashboard__date">
            <Clock3 size={16} />
            <span>{today}</span>
          </div>
        </section>

        <section className="admin-dashboard__error">
          <div className="admin-dashboard__error-icon">
            <RefreshCw size={22} />
          </div>

          <h3>Unable to Load Dashboard</h3>

          <p>
            {error || "We couldn't retrieve your dashboard data."}
          </p>

          <button
            type="button"
            className="admin-dashboard__retry-button"
            onClick={() => setReloadCount((count) => count + 1)}
          >
            <RefreshCw size={15} />
            Try Again
          </button>
        </section>
      </div>
    );
  }

  const {
    statistics,
    recentOrders,
    orderStatuses,
    servicePerformance,
    upcomingSchedules,
  } = dashboard;

  const statisticCards = [
    {
      label: "Total Customers",
      value: statistics.totalCustomers.toLocaleString("en-PH"),
      change: statistics.customerChange,
      description: "Compared to last month",
      icon: Users,
      color: "blue",
    },
    {
      label: "Total Orders",
      value: statistics.totalOrders.toLocaleString("en-PH"),
      change: statistics.orderChange,
      description: "Compared to last month",
      icon: ClipboardList,
      color: "purple",
    },
    {
      label: "Verified Revenue",
      value: formatCurrency(statistics.verifiedRevenue),
      change: statistics.revenueChange,
      description: "Verified payments compared to last month",
      icon: Wallet,
      color: "green",
    },
    {
      label: "Payments for Verification",
      value: statistics.pendingPayments.toLocaleString("en-PH"),
      description: "Awaiting admin review",
      icon: ShieldCheck,
      color: "orange",
    },
  ];

  const statusColors: Record<string, string> = {
    "Awaiting Payment": "orange",
    Confirmed: "blue",
    Processing: "purple",
    "Ready for Delivery": "green",
    Completed: "green",
    Cancelled: "red",
  };

  return (
    <div className="admin-dashboard">
      <section className="admin-dashboard__welcome">
        <div>
          <span className="admin-dashboard__eyebrow">
            ADMINISTRATION OVERVIEW
          </span>

          <h2>Welcome back, Admin!</h2>

          <p>
            Here's what's happening with your laundry business today.
          </p>
        </div>

        <div className="admin-dashboard__date">
          <Clock3 size={16} />
          <span>{today}</span>
        </div>
      </section>

      <section className="admin-dashboard__statistics">
        {statisticCards.map((stat) => {
          const Icon = stat.icon;
          const hasChange = stat.change !== undefined;
          const isPositive = hasChange && stat.change >= 0;
          const TrendIcon = isPositive ? ArrowUpRight : ArrowDownRight;

          return (
            <article
              className="admin-dashboard__stat-card"
              key={stat.label}
            >
              <div className="admin-dashboard__stat-top">
                <div
                  className={`admin-dashboard__stat-icon admin-dashboard__stat-icon--${stat.color}`}
                >
                  <Icon size={20} />
                </div>

                {hasChange && (
                  <span
                    className={`admin-dashboard__stat-change admin-dashboard__stat-change--${
                      isPositive ? "up" : "down"
                    }`}
                  >
                    <TrendIcon size={13} />
                    {formatPercentage(stat.change)}
                  </span>
                )}
              </div>

              <div className="admin-dashboard__stat-value">
                {stat.value}
              </div>

              <div className="admin-dashboard__stat-label">
                {stat.label}
              </div>

              <p className="admin-dashboard__stat-description">
                {stat.description}
              </p>
            </article>
          );
        })}
      </section>

      <section className="admin-dashboard__main-grid">
        <article className="admin-dashboard__panel admin-dashboard__recent-orders">
          <div className="admin-dashboard__panel-header">
            <div>
              <h3>Recent Orders</h3>
              <p>Latest customer laundry orders</p>
            </div>

            <Link
              to={ROUTES.ADMIN_ORDERS}
              className="admin-dashboard__view-link"
            >
              View all
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="admin-dashboard__table-wrapper">
            <table className="admin-dashboard__table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Order Status</th>
                </tr>
              </thead>

              <tbody>
                {recentOrders.length > 0 ? (
                  recentOrders.map((order) => (
                    <tr key={order.orderId}>
                      <td>
                        <span className="admin-dashboard__order-id">
                          {order.orderNumber}
                        </span>
                      </td>

                      <td>
                        <span className="admin-dashboard__customer-name">
                          {order.customerName}
                        </span>

                        <small className="admin-dashboard__order-date">
                          {formatDate(order.createdAt)}
                        </small>
                      </td>

                      <td>{order.serviceName}</td>

                      <td className="admin-dashboard__amount">
                        {formatCurrency(order.totalAmount)}
                      </td>

                      <td>
                        <span
                          className={`admin-dashboard__status admin-dashboard__status--${formatStatus(
                            order.paymentStatus
                          )}`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`admin-dashboard__status admin-dashboard__status--${formatStatus(
                            order.orderStatus
                          )}`}
                        >
                          {order.orderStatus}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6}>
                      <div className="admin-dashboard__table-empty">
                        No recent orders found.
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </article>

        <article className="admin-dashboard__panel admin-dashboard__order-status">
          <div className="admin-dashboard__panel-header">
            <div>
              <h3>Order Overview</h3>
              <p>Current order distribution</p>
            </div>

            <div className="admin-dashboard__panel-icon">
              <PackageCheck size={19} />
            </div>
          </div>

          <div className="admin-dashboard__status-total">
            <strong>{statistics.totalOrders.toLocaleString("en-PH")}</strong>
            <span>Total orders</span>
          </div>

          <div className="admin-dashboard__status-list">
            {orderStatuses.length > 0 ? (
              orderStatuses.map((status) => {
                const color = statusColors[status.label] || "blue";

                return (
                  <div
                    className="admin-dashboard__status-item"
                    key={status.label}
                  >
                    <div className="admin-dashboard__status-info">
                      <span
                        className={`admin-dashboard__status-dot admin-dashboard__status-dot--${color}`}
                      />

                      <span>{status.label}</span>

                      <strong>{status.count}</strong>
                    </div>

                    <div className="admin-dashboard__progress-track">
                      <div
                        className={`admin-dashboard__progress-fill admin-dashboard__progress-fill--${color}`}
                        style={{
                          width: `${getProgressWidth(status.percentage)}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="admin-dashboard__empty-message">
                No order status data available.
              </p>
            )}
          </div>

          <Link
            to={ROUTES.ADMIN_ORDERS}
            className="admin-dashboard__panel-footer-link"
          >
            Manage orders
            <ArrowRight size={15} />
          </Link>
        </article>
      </section>

      <section className="admin-dashboard__bottom-grid">
        <article className="admin-dashboard__panel admin-dashboard__service-performance">
          <div className="admin-dashboard__panel-header">
            <div>
              <h3>Service Performance</h3>
              <p>Orders by laundry service</p>
            </div>

            <div className="admin-dashboard__panel-icon">
              <WashingMachine size={19} />
            </div>
          </div>

          <div className="admin-dashboard__service-list">
            {servicePerformance.length > 0 ? (
              servicePerformance.map((service) => (
                <div
                  className="admin-dashboard__service-item"
                  key={service.name}
                >
                  <div className="admin-dashboard__service-info">
                    <strong>{service.name}</strong>
                    <span>{service.orders} orders</span>
                  </div>

                  <div className="admin-dashboard__progress-track">
                    <div
                      className="admin-dashboard__progress-fill admin-dashboard__progress-fill--blue"
                      style={{
                        width: `${getProgressWidth(service.percentage)}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="admin-dashboard__empty-message">
                No service performance data available.
              </p>
            )}
          </div>

          <Link
            to={ROUTES.ADMIN_SERVICES}
            className="admin-dashboard__panel-footer-link"
          >
            Manage services
            <ArrowRight size={15} />
          </Link>
        </article>

        <article className="admin-dashboard__panel admin-dashboard__upcoming">
          <div className="admin-dashboard__panel-header">
            <div>
              <h3>Upcoming Schedules</h3>
              <p>Today's pickup and delivery activities</p>
            </div>

            <div className="admin-dashboard__panel-icon">
              <Truck size={19} />
            </div>
          </div>

          <div className="admin-dashboard__schedule-list">
            {upcomingSchedules.length > 0 ? (
              upcomingSchedules.map((schedule) => (
                <div
                  className="admin-dashboard__schedule-item"
                  key={schedule.scheduleId}
                >
                  <div className="admin-dashboard__schedule-time">
                    <span>{schedule.timeSlot}</span>
                  </div>

                  <div className="admin-dashboard__schedule-details">
                    <strong>{schedule.customerName}</strong>

                    <span>
                      {schedule.scheduleType} · {schedule.address}
                    </span>
                  </div>

                  <span
                    className={`admin-dashboard__schedule-status ${
                      schedule.scheduleStatus === "In Progress"
                        ? "admin-dashboard__schedule-status--progress"
                        : ""
                    }`}
                  >
                    {schedule.scheduleStatus === "In Progress" ? (
                      <Clock3 size={12} />
                    ) : (
                      <CheckCircle2 size={12} />
                    )}

                    {schedule.scheduleStatus}
                  </span>
                </div>
              ))
            ) : (
              <p className="admin-dashboard__empty-message">
                No pickup or delivery schedules for today.
              </p>
            )}
          </div>

          <Link
            to={ROUTES.ADMIN_SCHEDULES}
            className="admin-dashboard__panel-footer-link"
          >
            View schedules
            <ArrowRight size={15} />
          </Link>
        </article>
      </section>

      <section className="admin-dashboard__panel admin-dashboard__payment-verification">
        <div className="admin-dashboard__panel-header">
          <div>
            <h3>Payment Verification</h3>
            <p>
              Review submitted GCash receipts before confirming orders.
            </p>
          </div>

          <div className="admin-dashboard__panel-icon">
            <ShieldCheck size={19} />
          </div>
        </div>

        <div className="admin-dashboard__status-total">
          <strong>{statistics.pendingPayments}</strong>
          <span>Payments awaiting verification</span>
        </div>

        <Link
          to={ROUTES.ADMIN_PAYMENTS}
          className="admin-dashboard__panel-footer-link"
        >
          Open payment verification
          <ArrowRight size={15} />
        </Link>
      </section>
    </div>
  );
}

export default AdminDashboardPage;
