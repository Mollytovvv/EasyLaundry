
import { useMemo, useState } from "react";
import {
  ClipboardList,
  Clock3,
  CheckCircle2,
  XCircle,
  Search,
  Eye,
  MoreHorizontal,
  X,
  Package,
  CalendarDays,
  MapPin,
  UserRound,
  Phone,
  PhilippinePeso,
} from "lucide-react";

import "./OrderManagementPage.css";

type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Picked Up"
  | "Washing"
  | "Drying"
  | "Ready for Delivery"
  | "Out for Delivery"
  | "Completed"
  | "Cancelled";

type LaundryOrder = {
  id: string;
  customer: string;
  email: string;
  phone: string;
  service: string;
  weight: number;
  amount: number;
  paymentMethod: string;
  paymentStatus: "Paid" | "Unpaid";
  status: OrderStatus;
  pickupDate: string;
  deliveryDate: string;
  address: string;
  createdAt: string;
};

const orderStatuses: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Picked Up",
  "Washing",
  "Drying",
  "Ready for Delivery",
  "Out for Delivery",
  "Completed",
  "Cancelled",
];

const initialOrders: LaundryOrder[] = [
  {
    id: "ORD-2026-001",
    customer: "Maria Santos",
    email: "maria.santos@email.com",
    phone: "0917 123 4567",
    service: "Wash & Fold",
    weight: 5,
    amount: 250,
    paymentMethod: "GCash",
    paymentStatus: "Paid",
    status: "Washing",
    pickupDate: "Dec 01, 2026",
    deliveryDate: "Dec 02, 2026",
    address: "123 Sampaguita Street, Makati City",
    createdAt: "Dec 01, 2026",
  },
  {
    id: "ORD-2026-002",
    customer: "John Reyes",
    email: "john.reyes@email.com",
    phone: "0918 234 5678",
    service: "Wash, Dry & Fold",
    weight: 8,
    amount: 520,
    paymentMethod: "Cash on Delivery",
    paymentStatus: "Unpaid",
    status: "Pending",
    pickupDate: "Dec 01, 2026",
    deliveryDate: "Dec 02, 2026",
    address: "45 Mabini Street, Pasig City",
    createdAt: "Dec 01, 2026",
  },
  {
    id: "ORD-2026-003",
    customer: "Angela Cruz",
    email: "angela.cruz@email.com",
    phone: "0919 345 6789",
    service: "Dry Cleaning",
    weight: 3,
    amount: 360,
    paymentMethod: "GCash",
    paymentStatus: "Paid",
    status: "Confirmed",
    pickupDate: "Dec 02, 2026",
    deliveryDate: "Dec 04, 2026",
    address: "88 Bonifacio Avenue, Quezon City",
    createdAt: "Nov 30, 2026",
  },
  {
    id: "ORD-2026-004",
    customer: "Sofia Mendoza",
    email: "sofia.mendoza@email.com",
    phone: "0921 567 8901",
    service: "Ironing Service",
    weight: 4,
    amount: 100,
    paymentMethod: "Cash",
    paymentStatus: "Paid",
    status: "Ready for Delivery",
    pickupDate: "Nov 30, 2026",
    deliveryDate: "Dec 01, 2026",
    address: "17 Rizal Street, Mandaluyong City",
    createdAt: "Nov 29, 2026",
  },
  {
    id: "ORD-2026-005",
    customer: "Daniel Torres",
    email: "daniel.torres@email.com",
    phone: "0922 678 9012",
    service: "Blanket Cleaning",
    weight: 2,
    amount: 300,
    paymentMethod: "GCash",
    paymentStatus: "Paid",
    status: "Completed",
    pickupDate: "Nov 27, 2026",
    deliveryDate: "Nov 29, 2026",
    address: "22 Aurora Boulevard, Pasay City",
    createdAt: "Nov 26, 2026",
  },
  {
    id: "ORD-2026-006",
    customer: "Isabella Flores",
    email: "isabella.flores@email.com",
    phone: "0923 789 0123",
    service: "Wash & Fold",
    weight: 6,
    amount: 300,
    paymentMethod: "Cash on Delivery",
    paymentStatus: "Unpaid",
    status: "Picked Up",
    pickupDate: "Dec 01, 2026",
    deliveryDate: "Dec 02, 2026",
    address: "56 Taft Avenue, Manila City",
    createdAt: "Dec 01, 2026",
  },
  {
    id: "ORD-2026-007",
    customer: "Patricia Ramos",
    email: "patricia.ramos@email.com",
    phone: "0925 901 2345",
    service: "Wash, Dry & Fold",
    weight: 7,
    amount: 455,
    paymentMethod: "GCash",
    paymentStatus: "Paid",
    status: "Drying",
    pickupDate: "Nov 30, 2026",
    deliveryDate: "Dec 02, 2026",
    address: "31 Ortigas Avenue, Pasig City",
    createdAt: "Nov 30, 2026",
  },
  {
    id: "ORD-2026-008",
    customer: "Kevin Bautista",
    email: "kevin.bautista@email.com",
    phone: "0926 012 3456",
    service: "Dry Cleaning",
    weight: 2,
    amount: 240,
    paymentMethod: "Cash",
    paymentStatus: "Unpaid",
    status: "Cancelled",
    pickupDate: "Nov 28, 2026",
    deliveryDate: "Nov 30, 2026",
    address: "19 Shaw Boulevard, Mandaluyong City",
    createdAt: "Nov 27, 2026",
  },
];

function formatCurrency(amount: number) {
  return `₱${amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function OrderManagementPage() {
  const [orders, setOrders] = useState<LaundryOrder[]>(initialOrders);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All Statuses");
  const [selectedPayment, setSelectedPayment] = useState("All Payments");
  const [selectedOrder, setSelectedOrder] = useState<LaundryOrder | null>(
    null
  );
  const [openActionId, setOpenActionId] = useState<string | null>(null);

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
        value: orders.filter((order) => order.status === "Pending").length,
        icon: Clock3,
        color: "orange",
      },
      {
        label: "Completed Orders",
        value: orders.filter((order) => order.status === "Completed").length,
        icon: CheckCircle2,
        color: "green",
      },
      {
        label: "Cancelled Orders",
        value: orders.filter((order) => order.status === "Cancelled").length,
        icon: XCircle,
        color: "red",
      },
    ],
    [orders]
  );

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const query = searchQuery.toLowerCase();

      const matchesSearch =
        order.id.toLowerCase().includes(query) ||
        order.customer.toLowerCase().includes(query) ||
        order.service.toLowerCase().includes(query);

      const matchesStatus =
        selectedStatus === "All Statuses" ||
        order.status === selectedStatus;

      const matchesPayment =
        selectedPayment === "All Payments" ||
        order.paymentStatus === selectedPayment;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, searchQuery, selectedStatus, selectedPayment]);

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId ? { ...order, status } : order
      )
    );

    setSelectedOrder((currentOrder) =>
      currentOrder?.id === orderId
        ? { ...currentOrder, status }
        : currentOrder
    );

    setOpenActionId(null);
  };

  const updatePaymentStatus = (orderId: string) => {
    setOrders((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId
          ? {
              ...order,
              paymentStatus:
                order.paymentStatus === "Paid" ? "Unpaid" : "Paid",
            }
          : order
      )
    );

    setSelectedOrder((currentOrder) =>
      currentOrder?.id === orderId
        ? {
            ...currentOrder,
            paymentStatus:
              currentOrder.paymentStatus === "Paid" ? "Unpaid" : "Paid",
          }
        : currentOrder
    );

    setOpenActionId(null);
  };

  return (
    <div className="order-management">
      {/* Page Introduction */}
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

      {/* Statistics */}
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

      {/* Orders Panel */}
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

        {/* Filters */}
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
              <option key={status}>{status}</option>
            ))}
          </select>

          <select
            className="order-management__filter"
            value={selectedPayment}
            onChange={(event) => setSelectedPayment(event.target.value)}
            aria-label="Filter by payment status"
          >
            <option>All Payments</option>
            <option>Paid</option>
            <option>Unpaid</option>
          </select>
        </div>

        {/* Orders Table */}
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
                <tr key={order.id}>
                  <td>
                    <strong className="order-management__order-id">
                      {order.id}
                    </strong>
                  </td>

                  <td>
                    <div className="order-management__customer">
                      <div className="order-management__avatar">
                        {order.customer
                          .split(" ")
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join("")}
                      </div>

                      <strong>{order.customer}</strong>
                    </div>
                  </td>

                  <td>{order.service}</td>

                  <td className="order-management__date">
                    {order.createdAt}
                  </td>

                  <td>
                    <strong className="order-management__amount">
                      {formatCurrency(order.amount)}
                    </strong>
                  </td>

                  <td>
                    <span
                      className={`order-management__payment order-management__payment--${order.paymentStatus.toLowerCase()}`}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`order-management__status order-management__status--${order.status.toLowerCase().replaceAll(" ", "-")}`}
                    >
                      {order.status}
                    </span>
                  </td>

                  <td>
                    <div className="order-management__actions">
                      <button
                        type="button"
                        className="order-management__action-button"
                        aria-label={`View ${order.id}`}
                        onClick={() => {
                          setSelectedOrder(order);
                          setOpenActionId(null);
                        }}
                      >
                        <Eye size={16} />
                      </button>

                      <div className="order-management__action-wrapper">
                        <button
                          type="button"
                          className="order-management__action-button"
                          aria-label={`More actions for ${order.id}`}
                          aria-expanded={openActionId === order.id}
                          onClick={() =>
                            setOpenActionId(
                              openActionId === order.id ? null : order.id
                            )
                          }
                        >
                          <MoreHorizontal size={18} />
                        </button>

                        {openActionId === order.id && (
                          <div className="order-management__action-menu">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedOrder(order);
                                setOpenActionId(null);
                              }}
                            >
                              View order details
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                updatePaymentStatus(order.id)
                              }
                            >
                              Mark as{" "}
                              {order.paymentStatus === "Paid"
                                ? "Unpaid"
                                : "Paid"}
                            </button>
                          </div>
                        )}
                      </div>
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

        {/* Table Footer */}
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

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="order-management__modal-overlay"
          onClick={() => setSelectedOrder(null)}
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

                <h3 id="order-modal-title">{selectedOrder.id}</h3>

                <p>Review order information and update its status.</p>
              </div>

              <button
                type="button"
                className="order-management__modal-close"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                <X size={19} />
              </button>
            </div>

            {/* Customer Details */}
            <div className="order-management__detail-section">
              <h4>
                <UserRound size={16} />
                Customer Information
              </h4>

              <div className="order-management__detail-grid">
                <div>
                  <span>Customer Name</span>
                  <strong>{selectedOrder.customer}</strong>
                </div>

                <div>
                  <span>Email Address</span>
                  <strong>{selectedOrder.email}</strong>
                </div>

                <div>
                  <span>Contact Number</span>
                  <strong>
                    <Phone size={13} />
                    {selectedOrder.phone}
                  </strong>
                </div>

                <div>
                  <span>Delivery Address</span>
                  <strong>
                    <MapPin size={13} />
                    {selectedOrder.address}
                  </strong>
                </div>
              </div>
            </div>

            {/* Service Details */}
            <div className="order-management__detail-section">
              <h4>
                <Package size={16} />
                Service Information
              </h4>

              <div className="order-management__detail-grid">
                <div>
                  <span>Service</span>
                  <strong>{selectedOrder.service}</strong>
                </div>

                <div>
                  <span>Laundry Weight</span>
                  <strong>{selectedOrder.weight} kg</strong>
                </div>

                <div>
                  <span>Order Date</span>
                  <strong>
                    <CalendarDays size={13} />
                    {selectedOrder.createdAt}
                  </strong>
                </div>

                <div>
                  <span>Pickup Date</span>
                  <strong>{selectedOrder.pickupDate}</strong>
                </div>

                <div>
                  <span>Expected Delivery</span>
                  <strong>{selectedOrder.deliveryDate}</strong>
                </div>

                <div>
                  <span>Payment Method</span>
                  <strong>{selectedOrder.paymentMethod}</strong>
                </div>
              </div>
            </div>

            {/* Payment Summary */}
            <div className="order-management__payment-summary">
              <div>
                <span>
                  <PhilippinePeso size={15} />
                  Order Total
                </span>

                <strong>{formatCurrency(selectedOrder.amount)}</strong>
              </div>

              <span
                className={`order-management__payment order-management__payment--${selectedOrder.paymentStatus.toLowerCase()}`}
              >
                {selectedOrder.paymentStatus}
              </span>
            </div>

            {/* Status Update */}
            <div className="order-management__status-update">
              <label htmlFor="order-status-select">
                Update Order Status
              </label>

              <select
                id="order-status-select"
                value={selectedOrder.status}
                onChange={(event) =>
                  updateOrderStatus(
                    selectedOrder.id,
                    event.target.value as OrderStatus
                  )
                }
              >
                {orderStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="order-management__modal-footer">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default OrderManagementPage;
