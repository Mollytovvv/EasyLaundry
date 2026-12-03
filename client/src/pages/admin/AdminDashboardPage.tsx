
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
} from "lucide-react";

import { Link } from "react-router-dom";
import { ROUTES } from "../../utils/constants";

import "./AdminDashboardPage.css";

type OrderStatus =
  | "Awaiting Payment"
  | "Confirmed"
  | "Processing"
  | "Ready for Delivery"
  | "Completed"
  | "Cancelled";

type PaymentStatus =
  | "Unpaid"
  | "For Verification"
  | "Verified"
  | "Rejected"
  | "Refunded";

const statistics = [
  {
    label: "Total Customers",
    value: "1,248",
    change: "+12.5%",
    description: "Compared to last month",
    trend: "up",
    icon: Users,
    color: "blue",
  },
  {
    label: "Total Orders",
    value: "386",
    change: "+8.2%",
    description: "Compared to last month",
    trend: "up",
    icon: ClipboardList,
    color: "purple",
  },
  {
    label: "Verified Revenue",
    value: "₱84,250",
    change: "+15.3%",
    description: "Confirmed payments only",
    trend: "up",
    icon: Wallet,
    color: "green",
  },
  {
    label: "Payments for Verification",
    value: "12",
    change: "-4.5%",
    description: "Awaiting admin review",
    trend: "down",
    icon: ShieldCheck,
    color: "orange",
  },
];

const recentOrders: {
  id: string;
  customer: string;
  service: string;
  date: string;
  amount: string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
}[] = [
  {
    id: "EL-2026-001",
    customer: "Maria Santos",
    service: "Regular Wash & Fold",
    date: "Dec 02, 2026",
    amount: "₱250.00",
    paymentStatus: "Verified",
    orderStatus: "Processing",
  },
  {
    id: "EL-2026-002",
    customer: "John Reyes",
    service: "Dry Cleaning",
    date: "Dec 02, 2026",
    amount: "₱450.00",
    paymentStatus: "For Verification",
    orderStatus: "Awaiting Payment",
  },
  {
    id: "EL-2026-003",
    customer: "Angela Cruz",
    service: "Premium Wash & Fold",
    date: "Dec 01, 2026",
    amount: "₱350.00",
    paymentStatus: "Verified",
    orderStatus: "Completed",
  },
  {
    id: "EL-2026-004",
    customer: "Mark Garcia",
    service: "Wash & Iron",
    date: "Dec 01, 2026",
    amount: "₱180.00",
    paymentStatus: "Verified",
    orderStatus: "Ready for Delivery",
  },
  {
    id: "EL-2026-005",
    customer: "Sofia Mendoza",
    service: "Regular Wash & Fold",
    date: "Nov 30, 2026",
    amount: "₱300.00",
    paymentStatus: "Unpaid",
    orderStatus: "Awaiting Payment",
  },
];

const orderStatuses = [
  {
    label: "Awaiting Payment",
    count: 24,
    color: "orange",
    percentage: 6,
  },
  {
    label: "Confirmed",
    count: 42,
    color: "blue",
    percentage: 11,
  },
  {
    label: "Processing",
    count: 38,
    color: "purple",
    percentage: 10,
  },
  {
    label: "Ready for Delivery",
    count: 17,
    color: "green",
    percentage: 4,
  },
  {
    label: "Completed",
    count: 252,
    color: "green",
    percentage: 65,
  },
  {
    label: "Cancelled",
    count: 13,
    color: "orange",
    percentage: 4,
  },
];

const servicePerformance = [
  {
    name: "Regular Wash & Fold",
    orders: 148,
    percentage: 85,
  },
  {
    name: "Premium Wash & Fold",
    orders: 112,
    percentage: 68,
  },
  {
    name: "Dry Cleaning",
    orders: 76,
    percentage: 46,
  },
  {
    name: "Wash & Iron",
    orders: 50,
    percentage: 30,
  },
];

const upcomingSchedules = [
  {
    time: "09:00 AM",
    customer: "Maria Santos",
    type: "Pickup",
    address: "Makati City",
    status: "Scheduled",
  },
  {
    time: "10:30 AM",
    customer: "John Reyes",
    type: "Delivery",
    address: "Taguig City",
    status: "Scheduled",
  },
  {
    time: "01:00 PM",
    customer: "Angela Cruz",
    type: "Pickup",
    address: "Pasay City",
    status: "In Progress",
  },
];

function formatStatus(status: string) {
  return status.toLowerCase().replaceAll(" ", "-");
}

function AdminDashboardPage() {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="admin-dashboard">
      {/* Page Introduction */}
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

      {/* Statistics */}
      <section className="admin-dashboard__statistics">
        {statistics.map((stat) => {
          const Icon = stat.icon;
          const TrendIcon =
            stat.trend === "up" ? ArrowUpRight : ArrowDownRight;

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

                <span
                  className={`admin-dashboard__stat-change admin-dashboard__stat-change--${stat.trend}`}
                >
                  <TrendIcon size={13} />
                  {stat.change}
                </span>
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

      {/* Main Dashboard Grid */}
      <section className="admin-dashboard__main-grid">
        {/* Recent Orders */}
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
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <span className="admin-dashboard__order-id">
                        {order.id}
                      </span>
                    </td>

                    <td>
                      <span className="admin-dashboard__customer-name">
                        {order.customer}
                      </span>
                      <small className="admin-dashboard__order-date">
                        {order.date}
                      </small>
                    </td>

                    <td>{order.service}</td>

                    <td className="admin-dashboard__amount">
                      {order.amount}
                    </td>

                    <td>
                      <span
                        className={`admin-dashboard__status admin-dashboard__status--${formatStatus(order.paymentStatus)}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-dashboard__status admin-dashboard__status--${formatStatus(order.orderStatus)}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        {/* Order Status */}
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
            <strong>386</strong>
            <span>Total orders</span>
          </div>

          <div className="admin-dashboard__status-list">
            {orderStatuses.map((status) => (
              <div
                className="admin-dashboard__status-item"
                key={status.label}
              >
                <div className="admin-dashboard__status-info">
                  <span
                    className={`admin-dashboard__status-dot admin-dashboard__status-dot--${status.color}`}
                  />
                  <span>{status.label}</span>
                  <strong>{status.count}</strong>
                </div>

                <div className="admin-dashboard__progress-track">
                  <div
                    className={`admin-dashboard__progress-fill admin-dashboard__progress-fill--${status.color}`}
                    style={{ width: `${status.percentage}%` }}
                  />
                </div>
              </div>
            ))}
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

      {/* Bottom Dashboard Grid */}
      <section className="admin-dashboard__bottom-grid">
        {/* Service Performance */}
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
            {servicePerformance.map((service) => (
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
                    style={{ width: `${service.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <Link
            to={ROUTES.ADMIN_SERVICES}
            className="admin-dashboard__panel-footer-link"
          >
            Manage services
            <ArrowRight size={15} />
          </Link>
        </article>

        {/* Upcoming Schedules */}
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
            {upcomingSchedules.map((schedule) => (
              <div
                className="admin-dashboard__schedule-item"
                key={`${schedule.customer}-${schedule.time}`}
              >
                <div className="admin-dashboard__schedule-time">
                  <span>{schedule.time}</span>
                </div>

                <div className="admin-dashboard__schedule-details">
                  <strong>{schedule.customer}</strong>
                  <span>
                    {schedule.type} · {schedule.address}
                  </span>
                </div>

                <span
                  className={`admin-dashboard__schedule-status ${
                    schedule.status === "In Progress"
                      ? "admin-dashboard__schedule-status--progress"
                      : ""
                  }`}
                >
                  {schedule.status === "In Progress" ? (
                    <Clock3 size={12} />
                  ) : (
                    <CheckCircle2 size={12} />
                  )}
                  {schedule.status}
                </span>
              </div>
            ))}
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

      {/* Payment Verification Shortcut */}
      <section className="admin-dashboard__panel">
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
          <strong>12</strong>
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
