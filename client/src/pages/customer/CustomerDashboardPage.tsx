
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

import { ROUTES } from "../../utils/constants";
import "./CustomerDashboardPage.css";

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

const stats = [
  {
    label: "Total Orders",
    value: "24",
    detail: "All your laundry orders",
    icon: Package,
    color: "blue",
  },
  {
    label: "Active Orders",
    value: "02",
    detail: "Currently being processed",
    icon: WashingMachine,
    color: "purple",
  },
  {
    label: "Completed",
    value: "21",
    detail: "Successfully completed",
    icon: CheckCircle2,
    color: "green",
  },
  {
    label: "Upcoming Pickup",
    value: "01",
    detail: "Scheduled pickup",
    icon: CalendarDays,
    color: "orange",
  },
];

const recentOrders = [
  {
    id: "EL-000124",
    service: "Wash & Fold",
    date: "December 1, 2026",
    amount: "₱250.00",
    status: "Washing",
    progress: 55,
    icon: WashingMachine,
  },
  {
    id: "EL-000123",
    service: "Dry Cleaning",
    date: "November 28, 2026",
    amount: "₱420.00",
    status: "Ready for Pickup",
    progress: 90,
    icon: Package,
  },
  {
    id: "EL-000122",
    service: "Wash, Dry & Fold",
    date: "November 25, 2026",
    amount: "₱320.00",
    status: "Completed",
    progress: 100,
    icon: CheckCircle2,
  },
];

function CustomerDashboardPage() {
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
            Good day, Ralph <span>✦</span>
          </h2>

          <p>Track your orders, upcoming pickups, and recent activity.</p>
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
                {stat.value}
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

            <div className="active-order-card">
              <div className="active-order-card__top">
                <div className="active-order-card__service">
                  <span className="active-order-card__icon">
                    <WashingMachine size={22} />
                  </span>

                  <div>
                    <strong>Wash & Fold</strong>
                    <span>Order #EL-000124</span>
                  </div>
                </div>

                <span className="order-status order-status--processing">
                  <span />
                  Washing
                </span>
              </div>

              <div className="active-order-card__progress">
                <div className="active-order-card__progress-label">
                  <span>Order progress</span>
                  <strong>55%</strong>
                </div>

                <div className="active-order-card__progress-track">
                  <motion.span
                    initial={{ width: 0 }}
                    whileInView={{ width: "55%" }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 1,
                      delay: 0.25,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                </div>
              </div>

              <div className="active-order-card__steps">
                <div className="active-order-step active-order-step--done">
                  <span>
                    <CheckCircle2 size={15} />
                  </span>
                  <small>Received</small>
                </div>

                <div className="active-order-step active-order-step--done">
                  <span>
                    <CheckCircle2 size={15} />
                  </span>
                  <small>Confirmed</small>
                </div>

                <div className="active-order-step active-order-step--current">
                  <span>
                    <WashingMachine size={15} />
                  </span>
                  <small>Washing</small>
                </div>

                <div className="active-order-step">
                  <span>
                    <Truck size={15} />
                  </span>
                  <small>Delivery</small>
                </div>
              </div>

              <div className="active-order-card__footer">
                <div>
                  <span>Estimated completion</span>
                  <strong>December 2, 2026</strong>
                </div>

                <MotionLink
                  to="/customer/orders/EL-000124"
                  whileHover={{ x: 3 }}
                  whileTap={{ scale: 0.97 }}
                >
                  Track Order <ArrowRight size={14} />
                </MotionLink>
              </div>
            </div>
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
              {recentOrders.map((order) => {
                const Icon = order.icon;

                return (
                  <MotionLink
                    to={`/customer/orders/${order.id}`}
                    className="recent-order"
                    key={order.id}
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
                      <strong>{order.service}</strong>
                      <span>
                        {order.id} · {order.date}
                      </span>
                    </div>

                    <div className="recent-order__amount">
                      <strong>{order.amount}</strong>

                      <span
                        className={`order-status-text ${
                          order.status === "Completed"
                            ? "order-status-text--success"
                            : order.status === "Washing"
                              ? "order-status-text--processing"
                              : "order-status-text--ready"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>

                    <ChevronRight
                      size={17}
                      className="recent-order__arrow"
                    />
                  </MotionLink>
                );
              })}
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

              <span className="dashboard-pickup-card__status">
                <span />
                Scheduled
              </span>
            </div>

            <div className="dashboard-pickup-card__date">
              <div className="dashboard-pickup-card__date-box">
                <span>DEC</span>
                <strong>03</strong>
                <small>THU</small>
              </div>

              <div className="dashboard-pickup-card__date-info">
                <h3>Your next pickup</h3>

                <div>
                  <Clock3 size={15} />
                  <span>9:00 AM – 11:00 AM</span>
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
                <span>Your registered address</span>
              </div>
            </div>

            <MotionLink
              to={ROUTES.CUSTOMER_ORDERS}
              className="dashboard-pickup-card__link"
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.98 }}
            >
              View pickup details
              <ArrowRight size={15} />
            </MotionLink>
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
              Separate delicate fabrics from regular laundry to help
              keep your clothes in great condition.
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
    </div>
  );
}

export default CustomerDashboardPage;
