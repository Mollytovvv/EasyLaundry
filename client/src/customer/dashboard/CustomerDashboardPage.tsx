
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  CalendarDays,
  Package,
  Clock3,
  CheckCircle2,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Truck,
  WashingMachine,
  Sparkles,
  MapPin,
  ChevronRight,
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import {
  getCustomerDashboard,
  type CustomerDashboard,
} from "../../services/customer.service";
import { ROUTES } from "../../utils/constants";
import "../../styles/user/CustomerDashboardPage.css";

const MotionLink = motion.create(Link);

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 18,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const orderStages = [
  "Received",
  "Confirmed",
  "Processing",
  "Ready",
];

function getOrderStage(status: string): number {
  switch (status) {
    case "Awaiting Payment":
      return 0;
    case "Confirmed":
      return 1;
    case "Processing":
      return 2;
    case "Ready for Pickup":
    case "Ready for Delivery":
    case "Completed":
      return 3;
    default:
      return 0;
  }
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(amount);
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

function getPickupDateParts(value: string) {
  // SQL date values may arrive as YYYY-MM-DD.
  // Constructing a local date avoids a UTC date shift.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return {
      month: "---",
      day: "--",
      weekday: "---",
    };
  }

  return {
    month: new Intl.DateTimeFormat("en-PH", {
      month: "short",
    })
      .format(date)
      .toUpperCase(),
    day: new Intl.DateTimeFormat("en-PH", {
      day: "2-digit",
    }).format(date),
    weekday: new Intl.DateTimeFormat("en-PH", {
      weekday: "short",
    })
      .format(date)
      .toUpperCase(),
  };
}

function getStatusClass(status: string): string {
  switch (status) {
    case "Completed":
      return "order-status-text--success";

    case "Ready for Pickup":
    case "Ready for Delivery":
      return "order-status-text--ready";

    case "Cancelled":
    case "Rejected":
      return "order-status-text--processing";

    default:
      return "order-status-text--processing";
  }
}

function CustomerDashboardPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [dashboard, setDashboard] = useState<CustomerDashboard | null>(
    null
  );

  const dashboardRef = useRef<CustomerDashboard | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch dashboard data.
  // Initial loads show the loading state; real-time refreshes do not
  // unnecessarily hide the existing dashboard.
  const loadDashboard = useCallback(
    async (showLoading = false) => {
      if (!isAuthenticated || authLoading) return;

      if (showLoading) {
        setIsLoading(true);
      }

      try {
        const data = await getCustomerDashboard();

      dashboardRef.current = data;
      setDashboard(data);
      setError(null);
      } catch (err) {
        console.error("Failed to load customer dashboard:", err);

        // Preserve the currently displayed dashboard if a background
        // refresh fails. Show the error only when no data is available.
        if (!dashboardRef.current) {
          setError(
            "We couldn't load your dashboard information. Please try again."
          );
        }
      } finally {
        if (showLoading) {
          setIsLoading(false);
        }
      }
    },
    [authLoading, isAuthenticated]
  );

  // Initial dashboard load and authentication handling.
  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      dashboardRef.current = null;
      setDashboard(null);
      setIsLoading(false);
      return;
    }

    void loadDashboard(true);
  }, [authLoading, isAuthenticated, loadDashboard]);

  // Refresh dashboard data when the notification socket reports
  // that an order-related notification has arrived.
  useEffect(() => {
    if (authLoading || !isAuthenticated) return;

    const handleOrderUpdated = () => {
      void loadDashboard(false);
    };

    window.addEventListener(
      "easylaundry:order-updated",
      handleOrderUpdated
    );

    return () => {
      window.removeEventListener(
        "easylaundry:order-updated",
        handleOrderUpdated
      );
    };
  }, [authLoading, isAuthenticated, loadDashboard]);

  const stats = [
    {
      label: "Total Orders",
      value: dashboard?.stats.totalOrders ?? 0,
      detail: "All your laundry orders",
      icon: Package,
      color: "blue",
    },
    {
      label: "Active Orders",
      value: dashboard?.stats.activeOrders ?? 0,
      detail: "Currently being processed",
      icon: WashingMachine,
      color: "purple",
    },
    {
      label: "Completed",
      value: dashboard?.stats.completedOrders ?? 0,
      detail: "Successfully completed",
      icon: CheckCircle2,
      color: "green",
    },
    {
      label: "Upcoming Pickup",
      value: dashboard?.stats.upcomingPickups ?? 0,
      detail: "Scheduled pickup",
      icon: CalendarDays,
      color: "orange",
    },
  ];

  const activeOrder = dashboard?.activeOrder ?? null;
  const recentOrders = dashboard?.recentOrders ?? [];
  const upcomingPickup = dashboard?.upcomingPickup ?? null;

  const activeOrderStage = activeOrder
    ? getOrderStage(activeOrder.orderStatus)
    : 0;

  const progressWidth = activeOrder
    ? `${Math.min(
        100,
        Math.max(
          0,
          (activeOrderStage / (orderStages.length - 1)) * 100
        )
      )}%`
    : "0%";

  const pickupDate = upcomingPickup
    ? getPickupDateParts(upcomingPickup.scheduleDate)
    : null;

  return (
    <div className="customer-dashboard">
      {/* WELCOME SECTION */}
      <motion.section
        className="dashboard-welcome"
        variants={itemVariants}
        initial="hidden"
        animate="visible"
      >
        <div>
          <span className="dashboard-welcome__eyebrow">
            TODAY'S ACTIVITY
          </span>

          <h2>
            Good day, {user?.fullName?.split(" ")[0] || "there"}{" "}
            <span>✦</span>
          </h2>

          <p>
            Track your orders, upcoming pickups, and recent activity.
          </p>
        </div>

        <MotionLink
          to={ROUTES.CUSTOMER_BOOKING}
          className="dashboard-book-button"
          whileHover={{ y: -2, scale: 1.015 }}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.18 }}
        >
          <Plus size={17} />
          Book a Service
        </MotionLink>
      </motion.section>

      {/* LOADING / ERROR */}
      {isLoading && (
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          Loading your dashboard...
        </motion.div>
      )}

      {!isLoading && error && (
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={() => void loadDashboard(true)}
          >
            Try again
          </button>
        </motion.div>
      )}

      {!isLoading && !error && dashboard && (
        <>
          {/* STATISTICS */}
          <motion.section
            className="dashboard-stats"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <motion.article
                  className="dashboard-stat-card"
                  key={stat.label}
                  variants={itemVariants}
                  whileHover={{
                    y: -5,
                    transition: { duration: 0.2 },
                  }}
                >
                  <div className="dashboard-stat-card__top">
                    <span>{stat.label}</span>

                    <span
                      className={`dashboard-stat-card__icon dashboard-stat-card__icon--${stat.color}`}
                    >
                      <Icon size={19} />
                    </span>
                  </div>

                  <strong className="dashboard-stat-card__value">
                    {String(stat.value).padStart(2, "0")}
                  </strong>

                  <span className="dashboard-stat-card__detail">
                    {stat.detail}
                  </span>
                </motion.article>
              );
            })}
          </motion.section>

          {/* MAIN DASHBOARD GRID */}
          <div className="dashboard-main-grid">
            <div className="dashboard-main-column">
              {/* ACTIVE ORDER */}
              <motion.section
                className="dashboard-panel dashboard-active-order"
                variants={itemVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
              >
                <div className="dashboard-panel__heading">
                  <div>
                    <span className="dashboard-section-eyebrow">
                      CURRENT ACTIVITY
                    </span>
                    <h3>Active Order</h3>
                  </div>

                  <MotionLink
                    to={ROUTES.CUSTOMER_ORDERS}
                    whileHover={{ x: 3 }}
                    transition={{ duration: 0.18 }}
                  >
                    View all orders <ArrowUpRight size={14} />
                  </MotionLink>
                </div>

                {activeOrder ? (
                  <div className="active-order-card">
                    <div className="active-order-card__top">
                      <div className="active-order-card__service">
                        <span className="active-order-card__icon">
                          <WashingMachine size={22} />
                        </span>

                        <div>
                          <strong>{activeOrder.serviceName}</strong>
                          <span>
                            Order #{activeOrder.orderNumber}
                          </span>
                        </div>
                      </div>

                      <span className="order-status order-status--processing">
                        <span />
                        {activeOrder.orderStatus}
                      </span>
                    </div>

                    <div className="active-order-card__progress">
                      <div className="active-order-card__progress-label">
                        <span>Order progress</span>
                        <strong>{activeOrder.orderStatus}</strong>
                      </div>

                      <div className="active-order-card__progress-track">
                        <motion.span
                          initial={false}
                          animate={{ width: progressWidth }}
                          transition={{
                            duration: 0.8,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                        />
                      </div>
                    </div>

                    <div className="active-order-card__steps">
                      {orderStages.map((stage, index) => {
                        const isCompleted =
                          activeOrder.orderStatus === "Completed";

                        const isDone =
                          isCompleted || activeOrderStage > index;

                        const isCurrent =
                          activeOrderStage === index && !isCompleted;

                        return (
                          <div
                            className={`active-order-step ${
                              isDone
                                ? "active-order-step--done"
                                : isCurrent
                                  ? "active-order-step--current"
                                  : ""
                            }`}
                            key={stage}
                          >
                            <span>
                              {isDone ? (
                                <CheckCircle2 size={15} />
                              ) : index === 2 ? (
                                <WashingMachine size={15} />
                              ) : index === 3 ? (
                                <Truck size={15} />
                              ) : (
                                <Package size={15} />
                              )}
                            </span>

                            <small>{stage}</small>
                          </div>
                        );
                      })}
                    </div>

                    <div className="active-order-card__footer">
                      <div>
                        <span>Order placed</span>
                        <strong>
                          {formatDate(activeOrder.createdAt)}
                        </strong>
                      </div>

                      <MotionLink
                        to={`/customer/orders/${activeOrder.orderNumber}`}
                        whileHover={{ x: 3 }}
                        whileTap={{ scale: 0.97 }}
                      >
                        Track Order <ArrowRight size={14} />
                      </MotionLink>
                    </div>
                  </div>
                ) : (
                  <div className="active-order-card">
                    <div>
                      <strong>No active orders yet</strong>
                      <p>
                        Once you book a laundry service, your order
                        progress will appear here.
                      </p>
                    </div>

                    <MotionLink
                      to={ROUTES.CUSTOMER_BOOKING}
                      whileHover={{ x: 3 }}
                    >
                      Book your first service <ArrowRight size={14} />
                    </MotionLink>
                  </div>
                )}
              </motion.section>

              {/* RECENT ORDERS */}
              <motion.section
                className="dashboard-panel dashboard-recent-orders"
                variants={itemVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
              >
                <div className="dashboard-panel__heading">
                  <div>
                    <span className="dashboard-section-eyebrow">
                      ORDER HISTORY
                    </span>
                    <h3>Recent Orders</h3>
                  </div>

                  <MotionLink
                    to={ROUTES.CUSTOMER_ORDERS}
                    whileHover={{ x: 3 }}
                  >
                    See all <ArrowUpRight size={14} />
                  </MotionLink>
                </div>

                <motion.div
                  className="recent-orders-list"
                  variants={containerVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.1 }}
                >
                  {recentOrders.length > 0 ? (
                    recentOrders.map((order) => {
                      const Icon =
                        order.orderStatus === "Completed"
                          ? CheckCircle2
                          : order.orderStatus === "Ready for Pickup" ||
                              order.orderStatus === "Ready for Delivery"
                            ? Package
                            : WashingMachine;

                      return (
                        <MotionLink
                          to={`/customer/orders/${order.orderNumber}`}
                          className="recent-order"
                          key={order.orderId}
                          variants={itemVariants}
                          whileHover={{
                            x: 4,
                            transition: { duration: 0.18 },
                          }}
                          whileTap={{ scale: 0.99 }}
                        >
                          <span className="recent-order__icon">
                            <Icon size={19} />
                          </span>

                          <div className="recent-order__details">
                            <strong>{order.serviceName}</strong>
                            <span>
                              {order.orderNumber} ·{" "}
                              {formatDate(order.createdAt)}
                            </span>
                          </div>

                          <div className="recent-order__amount">
                            <strong>
                              {formatCurrency(order.totalAmount)}
                            </strong>

                            <span
                              className={`order-status-text ${getStatusClass(
                                order.orderStatus
                              )}`}
                            >
                              {order.orderStatus}
                            </span>
                          </div>

                          <ChevronRight
                            size={17}
                            className="recent-order__arrow"
                          />
                        </MotionLink>
                      );
                    })
                  ) : (
                    <div>
                      <strong>No orders to display</strong>
                      <p>
                        Your recent laundry orders will appear here
                        after you book a service.
                      </p>
                    </div>
                  )}
                </motion.div>
              </motion.section>
            </div>

            {/* RIGHT COLUMN */}
            <aside className="dashboard-side-column">
              {/* QUICK ACTIONS */}
              <motion.section
                className="dashboard-panel dashboard-quick-actions"
                variants={itemVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
              >
                <div className="dashboard-panel__heading">
                  <div>
                    <span className="dashboard-section-eyebrow">
                      SHORTCUTS
                    </span>
                    <h3>Quick Actions</h3>
                  </div>
                </div>

                <MotionLink
                  to={ROUTES.CUSTOMER_BOOKING}
                  className="quick-action"
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="quick-action__icon quick-action__icon--blue">
                    <CalendarDays size={19} />
                  </span>

                  <span>
                    <strong>Book Laundry</strong>
                    <small>Schedule a new service</small>
                  </span>

                  <ChevronRight size={16} />
                </MotionLink>

                <MotionLink
                  to={ROUTES.CUSTOMER_ORDERS}
                  className="quick-action"
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="quick-action__icon quick-action__icon--purple">
                    <Package size={19} />
                  </span>

                  <span>
                    <strong>Track Orders</strong>
                    <small>Check your order progress</small>
                  </span>

                  <ChevronRight size={16} />
                </MotionLink>

                <MotionLink
                  to={ROUTES.CUSTOMER_AI_ASSISTANT}
                  className="quick-action"
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="quick-action__icon quick-action__icon--cyan">
                    <Sparkles size={19} />
                  </span>

                  <span>
                    <strong>Ask AI Assistant</strong>
                    <small>Get laundry recommendations</small>
                  </span>

                  <ChevronRight size={16} />
                </MotionLink>
              </motion.section>

              {/* UPCOMING PICKUP */}
              <motion.section
                className="dashboard-pickup-card"
                variants={itemVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
              >
                <div className="dashboard-pickup-card__header">
                  <span className="dashboard-pickup-card__eyebrow">
                    UPCOMING PICKUP
                  </span>

                  {upcomingPickup && (
                    <span className="dashboard-pickup-card__status">
                      <span />
                      {upcomingPickup.scheduleStatus}
                    </span>
                  )}
                </div>

                {upcomingPickup && pickupDate ? (
                  <>
                    <div className="dashboard-pickup-card__date">
                      <div className="dashboard-pickup-card__date-box">
                        <span>{pickupDate.month}</span>
                        <strong>{pickupDate.day}</strong>
                        <small>{pickupDate.weekday}</small>
                      </div>

                      <div className="dashboard-pickup-card__date-info">
                        <h3>Your next pickup</h3>

                        <div>
                          <Clock3 size={15} />
                          <span>{upcomingPickup.timeSlot}</span>
                        </div>
                      </div>
                    </div>

                    <div className="dashboard-pickup-card__divider" />

                    <div className="dashboard-pickup-card__address">
                      <span className="dashboard-pickup-card__address-icon">
                        <MapPin size={16} />
                      </span>

                      <div>
                        <strong>Pickup address</strong>
                        <span>{upcomingPickup.address}</span>
                      </div>
                    </div>

                    <MotionLink
                      to={`/customer/orders/${upcomingPickup.orderNumber}`}
                      className="dashboard-pickup-card__link"
                      whileHover={{ x: 3 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      View pickup details
                      <ArrowRight size={15} />
                    </MotionLink>
                  </>
                ) : (
                  <div className="dashboard-pickup-card__date-info">
                    <h3>No upcoming pickup</h3>
                    <p>
                      Your scheduled pickups will appear here once
                      you place an order.
                    </p>
                    <MotionLink
                      to={ROUTES.CUSTOMER_BOOKING}
                      whileHover={{ x: 3 }}
                    >
                      Book a service <ArrowRight size={14} />
                    </MotionLink>
                  </div>
                )}
              </motion.section>

              {/* PROMOTIONAL CARD */}
              <motion.section
                className="dashboard-promo-card"
                variants={itemVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
              >
                <div className="dashboard-promo-card__sparkle">
                  <Sparkles size={18} />
                </div>

                <span>SMART LAUNDRY TIP</span>

                <h3>Take better care of your clothes.</h3>

                <p>
                  Separate delicate fabrics from regular laundry to
                  help keep your clothes in great condition.
                </p>

                <MotionLink
                  to={ROUTES.CUSTOMER_AI_ASSISTANT}
                  whileHover={{ x: 3 }}
                >
                  Ask the AI Assistant <ArrowRight size={14} />
                </MotionLink>
              </motion.section>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}

export default CustomerDashboardPage;
