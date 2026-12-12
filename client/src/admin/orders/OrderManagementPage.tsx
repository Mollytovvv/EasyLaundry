
import { useEffect, useMemo, useState } from "react";
import {
  ClipboardList,
  Clock3,
  CheckCircle2,
  XCircle,
  Search,
  Eye,
  X,
  Package,
  CalendarDays,
  MapPin,
  UserRound,
  Phone,
  PhilippinePeso,
  Save,
  RotateCcw,
} from "lucide-react";

import {
  getAdminOrders,
  updateAdminOrderStatus,
  type AdminOrder,
  type AdminOrderStatus,
} from "../../services/admin-order.service";

import SuccessModal from "../../shared/components/SuccessModal";

import "../../styles/admin/OrderManagementPage.css";

const orderStatuses: AdminOrderStatus[] = [
  "Awaiting Payment",
  "Confirmed",
  "Processing",
  "Ready for Pickup",
  "Ready for Delivery",
  "Completed",
  "Cancelled",
];

function getAvailableStatuses(
  currentStatus: AdminOrderStatus
): AdminOrderStatus[] {
  return orderStatuses.filter((status) => status !== currentStatus);
}

function formatCurrency(amount: number) {
  return `₱${amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(date: string | null) {
  if (!date) return "Not scheduled";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not scheduled";

  return parsedDate.toLocaleDateString("en-PH", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function formatStatus(status: string) {
  return status.toLowerCase().replaceAll(" ", "-");
}

function getPaymentStatusClass(status: string) {
  return status.toLowerCase().replaceAll(" ", "-");
}

function OrderManagementPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All Statuses");
  const [selectedPayment, setSelectedPayment] = useState("All Payments");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [pendingStatus, setPendingStatus] = useState<AdminOrderStatus | "">("");
  const [updatingOrder, setUpdatingOrder] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  const [statusSuccess, setStatusSuccess] = useState<{
    orderNumber: string;
    status: AdminOrderStatus;
  } | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadOrders() {
      try {
        setLoading(true);
        setError("");

        const data = await getAdminOrders();

        if (isMounted) {
          setOrders(data);

          setSelectedOrder((currentOrder) => {
            if (!currentOrder) return null;

            return (
              data.find(
                (order) => order.orderId === currentOrder.orderId
              ) ?? null
            );
          });
        }
      } catch (err) {
        console.error("Failed to load admin orders:", err);

        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to retrieve orders."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadOrders();

    return () => {
      isMounted = false;
    };
  }, [reloadCount]);

  const statistics = useMemo(
    () => [
      {
        label: "Total Orders",
        value: orders.length,
        icon: ClipboardList,
        color: "blue",
      },
      {
        label: "Pending Orders",
        value: orders.filter(
          (order) => order.orderStatus === "Awaiting Payment"
        ).length,
        icon: Clock3,
        color: "orange",
      },
      {
        label: "Completed Orders",
        value: orders.filter(
          (order) => order.orderStatus === "Completed"
        ).length,
        icon: CheckCircle2,
        color: "green",
      },
      {
        label: "Cancelled Orders",
        value: orders.filter(
          (order) => order.orderStatus === "Cancelled"
        ).length,
        icon: XCircle,
        color: "red",
      },
    ],
    [orders]
  );

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const query = searchQuery.trim().toLowerCase();

      const matchesSearch =
        order.orderNumber.toLowerCase().includes(query) ||
        order.customerName.toLowerCase().includes(query) ||
        order.customerEmail.toLowerCase().includes(query) ||
        order.serviceName.toLowerCase().includes(query);

      const matchesStatus =
        selectedStatus === "All Statuses" ||
        order.orderStatus === selectedStatus;

      const matchesPayment =
        selectedPayment === "All Payments" ||
        order.paymentStatus === selectedPayment;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, searchQuery, selectedStatus, selectedPayment]);

  const handleSaveStatus = async () => {
    if (!selectedOrder || !pendingStatus || updatingOrder) return;

    try {
      setUpdatingOrder(true);
      setActionError("");

      await updateAdminOrderStatus(
        selectedOrder.orderId,
        pendingStatus
      );

      const updatedStatus = pendingStatus;
      const updatedOrderNumber = selectedOrder.orderNumber;

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.orderId === selectedOrder.orderId
            ? { ...order, orderStatus: updatedStatus }
            : order
        )
      );

      setSelectedOrder(null);
      setPendingStatus("");

      setStatusSuccess({
        orderNumber: updatedOrderNumber,
        status: updatedStatus,
      });
    } catch (err) {
      console.error("Failed to update order status:", err);

      setActionError(
        err instanceof Error
          ? err.message
          : "Unable to update order status."
      );
    } finally {
      setUpdatingOrder(false);
    }
  };

  const handleCloseModal = () => {
    if (updatingOrder) return;

    setSelectedOrder(null);
    setPendingStatus("");
    setActionError("");
  };

  if (loading) {
    return (
      <div className="order-management">
        <section className="order-management__intro">
          <div>
            <span className="order-management__eyebrow">
              LAUNDRY OPERATIONS
            </span>
            <h2>Order Management</h2>
            <p>Loading customer orders...</p>
          </div>
        </section>
      </div>
    );
  }

  if (error) {
    return (
      <div className="order-management">
        <section className="order-management__intro">
          <div>
            <span className="order-management__eyebrow">
              LAUNDRY OPERATIONS
            </span>
            <h2>Order Management</h2>
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setReloadCount((count) => count + 1)}
              style={{
                marginTop: "16px",
                padding: "10px 16px",
                border: "none",
                borderRadius: "8px",
                background: "var(--color-primary)",
                color: "#fff",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try Again
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="order-management">
      <section className="order-management__intro">
        <div>
          <span className="order-management__eyebrow">
            LAUNDRY OPERATIONS
          </span>

          <h2>Order Management</h2>

          <p>
            Monitor customer orders and manage their processing status.
          </p>
        </div>
      </section>

      <section className="order-management__statistics">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              className="order-management__stat-card"
              key={stat.label}
            >
              <div
                className={`order-management__stat-icon order-management__stat-icon--${stat.color}`}
              >
                <Icon size={20} />
              </div>

              <div className="order-management__stat-content">
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
              </div>
            </article>
          );
        })}
      </section>

      <section className="order-management__panel">
        <div className="order-management__panel-header">
          <div>
            <h3>All Orders</h3>
            <p>View and manage customer laundry orders.</p>
          </div>

          <span className="order-management__total">
            {filteredOrders.length} of {orders.length} orders
          </span>
        </div>

        <div className="order-management__toolbar">
          <div className="order-management__search">
            <Search size={17} />

            <input
              type="search"
              placeholder="Search order ID, customer, or service..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <select
            className="order-management__filter"
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            aria-label="Filter by order status"
          >
            <option>All Statuses</option>

            {orderStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            className="order-management__filter"
            value={selectedPayment}
            onChange={(event) => setSelectedPayment(event.target.value)}
            aria-label="Filter by payment status"
          >
            <option>All Payments</option>
            <option>Unpaid</option>
            <option>For Verification</option>
            <option>Verified</option>
            <option>Rejected</option>
            <option>Refunded</option>
          </select>
        </div>

        <div className="order-management__table-wrapper">
          <table className="order-management__table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Service</th>
                <th>Order Date</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.orderId}>
                  <td>
                    <strong className="order-management__order-id">
                      {order.orderNumber}
                    </strong>
                  </td>

                  <td>
                    <div className="order-management__customer">
                      <div className="order-management__avatar">
                        {order.customerName
                          .split(" ")
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()}
                      </div>

                      <strong>{order.customerName}</strong>
                    </div>
                  </td>

                  <td>{order.serviceName}</td>

                  <td className="order-management__date">
                    {formatDate(order.createdAt)}
                  </td>

                  <td>
                    <strong className="order-management__amount">
                      {formatCurrency(order.totalAmount)}
                    </strong>
                  </td>

                  <td>
                    <span
                      className={`order-management__payment order-management__payment--${getPaymentStatusClass(
                        order.paymentStatus
                      )}`}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`order-management__status order-management__status--${formatStatus(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus}
                    </span>
                  </td>

                  <td>
                    <div className="order-management__actions">
                      <button
                        type="button"
                        className="order-management__action-button"
                        aria-label={`View ${order.orderNumber}`}
                        onClick={() => {
                          setSelectedOrder(order);
                          setPendingStatus("");
                          setActionError("");
                        }}
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={8}>
                    <div className="order-management__empty">
                      <ClipboardList size={30} />
                      <strong>No orders found</strong>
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

        <div className="order-management__table-footer">
          <span>
            Showing {filteredOrders.length} of {orders.length} orders
          </span>

          <div className="order-management__pagination">
            <button type="button" disabled>
              Previous
            </button>

            <span>1</span>

            <button type="button" disabled>
              Next
            </button>
          </div>
        </div>
      </section>

      {selectedOrder && (
        <div
          className="order-management__modal-overlay"
          onClick={handleCloseModal}
        >
          <section
            className="order-management__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="order-management__modal-header">
              <div>
                <span className="order-management__eyebrow">
                  ORDER DETAILS
                </span>

                <h3 id="order-modal-title">
                  {selectedOrder.orderNumber}
                </h3>

                <p>
                  Review customer order information and fulfillment status.
                </p>
              </div>

              <button
                type="button"
                className="order-management__modal-close"
                onClick={handleCloseModal}
                aria-label="Close order details"
                disabled={updatingOrder}
              >
                <X size={19} />
              </button>
            </div>

            <div className="order-management__detail-section">
              <h4>
                <UserRound size={16} />
                Customer Information
              </h4>

              <div className="order-management__detail-grid">
                <div>
                  <span>Customer Name</span>
                  <strong>{selectedOrder.customerName}</strong>
                </div>

                <div>
                  <span>Email Address</span>
                  <strong>{selectedOrder.customerEmail}</strong>
                </div>

                <div>
                  <span>Contact Number</span>
                  <strong>
                    <Phone size={13} />
                    {selectedOrder.customerPhone || "Not provided"}
                  </strong>
                </div>

                <div>
                  <span>Pickup Address</span>
                  <strong>
                    <MapPin size={13} />
                    {selectedOrder.pickupAddress}
                  </strong>
                </div>
              </div>
            </div>

            <div className="order-management__detail-section">
              <h4>
                <Package size={16} />
                Service Information
              </h4>

              <div className="order-management__detail-grid">
                <div>
                  <span>Service</span>
                  <strong>{selectedOrder.serviceName}</strong>
                </div>

                <div>
                  <span>Total Quantity</span>
                  <strong>{selectedOrder.weight}</strong>
                </div>

                <div>
                  <span>Order Date</span>
                  <strong>
                    <CalendarDays size={13} />
                    {formatDate(selectedOrder.createdAt)}
                  </strong>
                </div>

                <div>
                  <span>Pickup Date</span>
                  <strong>{formatDate(selectedOrder.pickupDate)}</strong>
                </div>

                <div>
                  <span>Pickup Time</span>
                  <strong>
                    {selectedOrder.pickupTimeSlot || "Not scheduled"}
                  </strong>
                </div>

                <div>
                  <span>Expected Delivery</span>
                  <strong>{formatDate(selectedOrder.deliveryDate)}</strong>
                </div>

                <div>
                  <span>Payment Method</span>
                  <strong>
                    {selectedOrder.paymentMethod || "Not available"}
                  </strong>
                </div>
              </div>
            </div>

            <div className="order-management__payment-summary">
              <div>
                <span>
                  <PhilippinePeso size={15} />
                  Order Total
                </span>

                <strong>
                  {formatCurrency(selectedOrder.totalAmount)}
                </strong>
              </div>

              <span
                className={`order-management__payment order-management__payment--${getPaymentStatusClass(
                  selectedOrder.paymentStatus
                )}`}
              >
                {selectedOrder.paymentStatus}
              </span>
            </div>

            <div className="order-management__status-update">
              <label htmlFor="order-status-select">
                Update Order Status
              </label>

              <select
                id="order-status-select"
                value={pendingStatus || selectedOrder.orderStatus}
                disabled={updatingOrder}
                onChange={(event) => {
                  setActionError("");
                  setPendingStatus(
                    event.target.value as AdminOrderStatus
                  );
                }}
              >
                <option value={selectedOrder.orderStatus}>
                  Current: {selectedOrder.orderStatus}
                </option>

                {getAvailableStatuses(selectedOrder.orderStatus).map(
                  (status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  )
                )}
              </select>

              <span>
                Administrators can change an order to any status. Changes
                are recorded in the order status history.
              </span>

              {pendingStatus &&
                pendingStatus !== selectedOrder.orderStatus && (
                  <div
                    className="order-management__pending-status"
                    style={{
                      marginTop: "12px",
                      padding: "12px",
                      borderRadius: "8px",
                      background:
                        "var(--color-background-secondary, #F4F6F8)",
                    }}
                  >
                    <strong>Pending status change</strong>
                    <p style={{ margin: "5px 0 0" }}>
                      {selectedOrder.orderStatus} → {pendingStatus}
                    </p>
                    <span>
                      This change will not take effect until you save it.
                    </span>
                  </div>
                )}

              {actionError && (
                <span role="alert" style={{ color: "#D64545" }}>
                  {actionError}
                </span>
              )}
            </div>

            <div className="order-management__modal-footer">
              {pendingStatus &&
                pendingStatus !== selectedOrder.orderStatus && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setPendingStatus("");
                        setActionError("");
                      }}
                      disabled={updatingOrder}
                    >
                      <RotateCcw size={15} />
                      Discard
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleSaveStatus()}
                      disabled={updatingOrder}
                      style={{
                        background: "var(--color-primary)",
                        color: "#fff",
                        border: "none",
                      }}
                    >
                      <Save size={15} />
                      {updatingOrder ? "Saving..." : "Save Status"}
                    </button>
                  </>
                )}

              <button
                type="button"
                onClick={handleCloseModal}
                disabled={updatingOrder}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}

      <SuccessModal
        open={Boolean(statusSuccess)}
        onClose={() => setStatusSuccess(null)}
        title="Order Status Updated!"
        description="The customer order status has been successfully updated."
        buttonText="Continue"
        details={
          statusSuccess && (
            <div className="order-management__success-details">
              <div>
                <span>Order Number</span>
                <strong>{statusSuccess.orderNumber}</strong>
              </div>

              <div>
                <span>New Order Status</span>
                <strong>{statusSuccess.status}</strong>
              </div>
            </div>
          )
        }
      />
    </div>
  );
}

export default OrderManagementPage;
