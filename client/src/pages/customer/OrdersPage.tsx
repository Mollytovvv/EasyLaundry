
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Clock3,
  Package,
  Search,
  Shirt,
  Truck,
} from "lucide-react";
import { ROUTES } from "../../utils/constants";
import "./OrdersPage.css";

type OrderStatus =
  | "All Orders"
  | "Pending"
  | "Processing"
  | "Ready for Pickup"
  | "Completed"
  | "Cancelled";

type Order = {
  id: string;
  service: string;
  date: string;
  amount: number;
  status: Exclude<OrderStatus, "All Orders">;
  quantity: string;
  method: string;
  estimatedCompletion: string;
};

const orders: Order[] = [
  {
    id: "EL-000124",
    service: "Wash & Fold",
    date: "December 1, 2026",
    amount: 250,
    status: "Processing",
    quantity: "5 kg",
    method: "Home Pickup",
    estimatedCompletion: "December 2, 2026",
  },
  {
    id: "EL-000123",
    service: "Dry Cleaning",
    date: "November 28, 2026",
    amount: 420,
    status: "Ready for Pickup",
    quantity: "3 items",
    method: "Store Drop-off",
    estimatedCompletion: "November 30, 2026",
  },
  {
    id: "EL-000122",
    service: "Wash, Dry & Fold",
    date: "November 25, 2026",
    amount: 320,
    status: "Completed",
    quantity: "4 kg",
    method: "Home Pickup",
    estimatedCompletion: "November 26, 2026",
  },
  {
    id: "EL-000121",
    service: "Bedding & Linens",
    date: "November 20, 2026",
    amount: 360,
    status: "Completed",
    quantity: "2 items",
    method: "Home Pickup",
    estimatedCompletion: "November 22, 2026",
  },
  {
    id: "EL-000120",
    service: "Wash & Fold",
    date: "November 16, 2026",
    amount: 195,
    status: "Cancelled",
    quantity: "3 kg",
    method: "Home Pickup",
    estimatedCompletion: "—",
  },
  {
    id: "EL-000119",
    service: "Wash & Fold",
    date: "November 12, 2026",
    amount: 260,
    status: "Pending",
    quantity: "4 kg",
    method: "Home Pickup",
    estimatedCompletion: "November 14, 2026",
  },
];

const filters: OrderStatus[] = [
  "All Orders",
  "Pending",
  "Processing",
  "Ready for Pickup",
  "Completed",
  "Cancelled",
];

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
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

function OrdersPage() {
  const [activeFilter, setActiveFilter] = useState<OrderStatus>("All Orders");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesFilter =
        activeFilter === "All Orders" || order.status === activeFilter;

      const query = searchQuery.toLowerCase().trim();

      const matchesSearch =
        !query ||
        order.id.toLowerCase().includes(query) ||
        order.service.toLowerCase().includes(query) ||
        order.status.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchQuery]);

  const statusClass = (status: Order["status"]) => {
    switch (status) {
      case "Pending":
        return "orders-status--pending";
      case "Processing":
        return "orders-status--processing";
      case "Ready for Pickup":
        return "orders-status--ready";
      case "Completed":
        return "orders-status--completed";
      case "Cancelled":
        return "orders-status--cancelled";
    }
  };

  return (
    <div className="orders-page">
      <motion.div
        className="orders-page__heading"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <motion.div variants={itemVariants}>
          <span className="orders-eyebrow">ORDER MANAGEMENT</span>
          <h2>My Orders</h2>
          <p>View and keep track of all your laundry bookings.</p>
        </motion.div>

        <motion.div
          variants={itemVariants}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
        >
          <Link
            to={ROUTES.CUSTOMER_BOOKING}
            className="orders-new-booking"
          >
            <Package size={16} />
            Book a Service
          </Link>
        </motion.div>
      </motion.div>

      <motion.div
        className="orders-overview"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          className="orders-overview__card"
          variants={itemVariants}
          whileHover={{ y: -5 }}
        >
          <span className="orders-overview__icon orders-overview__icon--blue">
            <Package size={19} />
          </span>
          <div>
            <small>Total Orders</small>
            <strong>24</strong>
          </div>
        </motion.div>

        <motion.div
          className="orders-overview__card"
          variants={itemVariants}
          whileHover={{ y: -5 }}
        >
          <span className="orders-overview__icon orders-overview__icon--purple">
            <Clock3 size={19} />
          </span>
          <div>
            <small>In Progress</small>
            <strong>02</strong>
          </div>
        </motion.div>

        <motion.div
          className="orders-overview__card"
          variants={itemVariants}
          whileHover={{ y: -5 }}
        >
          <span className="orders-overview__icon orders-overview__icon--green">
            <Package size={19} />
          </span>
          <div>
            <small>Completed</small>
            <strong>21</strong>
          </div>
        </motion.div>
      </motion.div>

      <motion.section
        className="orders-list-panel"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.15 }}
      >
        <div className="orders-list-panel__heading">
          <div>
            <h3>Order History</h3>
            <p>Review your recent and past laundry orders.</p>
          </div>

          <div className="orders-search">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search orders..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              aria-label="Search orders"
            />
          </div>
        </div>

        <div className="orders-filters">
          {filters.map((filter) => (
            <motion.button
              type="button"
              key={filter}
              className={
                activeFilter === filter ? "orders-filter--active" : ""
              }
              onClick={() => setActiveFilter(filter)}
              whileTap={{ scale: 0.95 }}
              whileHover={{ y: -1 }}
              transition={{ duration: 0.15 }}
            >
              {filter}
              {filter === "All Orders" && (
                <span>{orders.length}</span>
              )}
            </motion.button>
          ))}
        </div>

        <div className="orders-list">
          <AnimatePresence mode="popLayout" initial={false}>
            {filteredOrders.length > 0 ? (
              filteredOrders.map((order, index) => (
                <motion.article
                  className="orders-item"
                  key={order.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{
                    duration: 0.25,
                    delay: index * 0.035,
                    layout: { duration: 0.25 },
                  }}
                  whileHover={{ x: 3 }}
                >
                  <div className="orders-item__icon">
                    <Shirt size={21} />
                  </div>

                  <div className="orders-item__main">
                    <div className="orders-item__title">
                      <strong>{order.service}</strong>
                      <span className={`orders-status ${statusClass(order.status)}`}>
                        {order.status}
                      </span>
                    </div>

                    <span className="orders-item__reference">
                      {order.id}
                    </span>

                    <div className="orders-item__meta">
                      <span>
                        <CalendarDays size={13} />
                        {order.date}
                      </span>
                      <span>
                        <Package size={13} />
                        {order.quantity}
                      </span>
                      <span>
                        <Truck size={13} />
                        {order.method}
                      </span>
                    </div>
                  </div>

                  <div className="orders-item__amount">
                    <small>Total Amount</small>
                    <strong>₱{order.amount.toFixed(2)}</strong>

                    <Link
                      to={`/customer/orders/${order.id}`}
                      className="orders-item__details"
                    >
                      View Details
                      <ChevronRight size={14} />
                    </Link>
                  </div>
                </motion.article>
              ))
            ) : (
              <motion.div
                className="orders-empty"
                key="empty"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.2 }}
              >
                <span>
                  <Search size={22} />
                </span>
                <strong>No orders found</strong>
                <p>Try another search term or select a different filter.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveFilter("All Orders");
                  }}
                >
                  Clear Filters
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="orders-list-footer">
          <span>
            Showing {filteredOrders.length} of {orders.length} sample orders
          </span>
          <span>Sample data</span>
        </div>
      </motion.section>

      <motion.div
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.99 }}
      >
        <Link
          to={ROUTES.CUSTOMER_BOOKING}
          className="orders-booking-prompt"
        >
          <span className="orders-booking-prompt__icon">
            <Package size={20} />
          </span>
          <span>
            <strong>Need another laundry service?</strong>
            <small>Schedule your next laundry pickup in just a few steps.</small>
          </span>
          <ArrowRight size={18} />
        </Link>
      </motion.div>
    </div>
  );
}

export default OrdersPage;
