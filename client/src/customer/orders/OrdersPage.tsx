
import { useEffect, useMemo, useState } from "react";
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
import {
  getCustomerOrders,
  type CustomerOrder,
} from "../../services/order.service";
import "../../styles/user/OrdersPage.css";
type OrderStatus =
  | "All Orders"
  | "Awaiting Payment"
  | "Confirmed"
  | "Processing"
  | "Ready for Delivery"
  | "Completed"
  | "Cancelled";

const filters: OrderStatus[] = [
  "All Orders",
  "Awaiting Payment",
  "Confirmed",
  "Processing",
  "Ready for Delivery",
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

function formatDate(dateValue: string): string {
  if (!dateValue) return "Date unavailable";

  const dateOnly = dateValue.split("T")[0];
  const [year, month, day] = dateOnly.split("-").map(Number);

  if (!year || !month || !day) {
    return "Date unavailable";
  }

  return new Date(year, month - 1, day).toLocaleDateString(
    "en-US",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );
}

function formatCurrency(amount: number): string {
  return amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function getStatusClass(status: string): string {
  switch (status) {
    case "Awaiting Payment":
      return "orders-status--pending";

    case "Confirmed":
      return "orders-status--confirmed";

    case "Processing":
      return "orders-status--processing";

    case "Ready for Delivery":
      return "orders-status--ready";

    case "Completed":
      return "orders-status--completed";

    case "Cancelled":
      return "orders-status--cancelled";

    default:
      return "orders-status--pending";
  }
}

function getErrorMessage(error: unknown): string {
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

  return "Unable to retrieve your orders. Please try again.";
}

function OrdersPage() {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [activeFilter, setActiveFilter] =
    useState<OrderStatus>("All Orders");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadOrders() {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const customerOrders = await getCustomerOrders();

        if (isMounted) {
          setOrders(customerOrders);
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(getErrorMessage(error));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesFilter =
        activeFilter === "All Orders" ||
        order.orderStatus === activeFilter;

      const query = searchQuery.toLowerCase().trim();

      const matchesSearch =
        !query ||
        order.orderNumber.toLowerCase().includes(query) ||
        order.serviceName.toLowerCase().includes(query) ||
        order.orderStatus.toLowerCase().includes(query) ||
        (order.paymentStatus ?? "").toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [orders, activeFilter, searchQuery]);

  const totalOrders = orders.length;

  const inProgressOrders = orders.filter(
    (order) =>
      !["Completed", "Cancelled"].includes(order.orderStatus)
  ).length;

  const completedOrders = orders.filter(
    (order) => order.orderStatus === "Completed"
  ).length;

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
            <strong>{isLoading ? "—" : totalOrders}</strong>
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
            <strong>{isLoading ? "—" : inProgressOrders}</strong>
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
            <strong>{isLoading ? "—" : completedOrders}</strong>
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
                <span>{isLoading ? "—" : totalOrders}</span>
              )}
            </motion.button>
          ))}
        </div>

        <div className="orders-list">
          <AnimatePresence mode="popLayout" initial={false}>
            {isLoading ? (
              <motion.div
                className="orders-empty"
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <span>
                  <Clock3 size={22} />
                </span>
                <strong>Loading your orders...</strong>
                <p>Please wait while we retrieve your order history.</p>
              </motion.div>
            ) : errorMessage ? (
              <motion.div
                className="orders-empty"
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <span>
                  <Package size={22} />
                </span>
                <strong>Unable to load orders</strong>
                <p>{errorMessage}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                >
                  Try Again
                </button>
              </motion.div>
            ) : filteredOrders.length > 0 ? (
              filteredOrders.map((order, index) => (
                <motion.article
                  className="orders-item"
                  key={order.orderId}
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
                      <strong>{order.serviceName}</strong>
                      <span
                        className={`orders-status ${getStatusClass(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>
                    </div>

                    <span className="orders-item__reference">
                      {order.orderNumber}
                    </span>

                    <div className="orders-item__meta">
                      <span>
                        <CalendarDays size={13} />
                        {formatDate(order.createdAt)}
                      </span>
                      <span>
                        <Package size={13} />
                        {order.itemCount}{" "}
                        {order.itemCount === 1 ? "item" : "items"}
                      </span>
                      <span>
                        <Truck size={13} />
                        Home Pickup
                      </span>
                    </div>
                  </div>

                  <div className="orders-item__amount">
                    <small>Total Amount</small>
                    <strong>
                      ₱{formatCurrency(order.totalAmount)}
                    </strong>

                    <Link
                      to={`/customer/orders/${order.orderId}`}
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
                <strong>
                  {orders.length === 0
                    ? "No orders yet"
                    : "No orders found"}
                </strong>
                <p>
                  {orders.length === 0
                    ? "Your laundry bookings will appear here once you place an order."
                    : "Try another search term or select a different filter."}
                </p>
                {orders.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setActiveFilter("All Orders");
                    }}
                  >
                    Clear Filters
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="orders-list-footer">
          <span>
            Showing {isLoading ? "—" : filteredOrders.length} of{" "}
            {isLoading ? "—" : totalOrders} orders
          </span>
          <span>Live order data</span>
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
