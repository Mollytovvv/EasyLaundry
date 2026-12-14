
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  Shirt,
  Truck,
} from "lucide-react";

import {
  getCustomerOrderDetails,
  type CustomerOrderDetails,
} from "../../services/order.service";

import { ROUTES } from "../../utils/constants";
import "../../styles/user/OrderDetailsPage.css";

function formatDate(dateValue: string | Date | null | undefined): string {
  if (!dateValue) return "Not available";

  const dateOnly = String(dateValue).split("T")[0];
  const [year, month, day] = dateOnly.split("-").map(Number);

  if (!year || !month || !day) return "Not available";

  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatDateTime(
  dateValue: string | Date | null | undefined
): string {
  if (!dateValue) return "Not available";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatCurrency(
  amount: number | string | null | undefined
): string {
  const value = Number(amount);

  if (!Number.isFinite(value)) return "0.00";

  return value.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function getStatusClass(status: string): string {
  switch (status) {
    case "Awaiting Payment":
    case "Confirmed":
      return "order-details-status--awaiting-payment";
    case "Processing":
      return "order-details-status--processing";
    case "Ready for Pickup":
    case "Ready for Delivery":
      return "order-details-status--ready-for-delivery";
    case "Completed":
      return "order-details-status--completed";
    case "Cancelled":
      return "order-details-status--cancelled";
    default:
      return "order-details-status--awaiting-payment";
  }
}

function getProgress(status: string): number {
  switch (status) {
    case "Awaiting Payment":
      return 10;
    case "Confirmed":
      return 25;
    case "Processing":
      return 55;
    case "Ready for Pickup":
    case "Ready for Delivery":
      return 85;
    case "Completed":
      return 100;
    case "Cancelled":
      return 0;
    default:
      return 0;
  }
}

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null) {
    const apiError = error as {
      response?: {
        data?: {
          message?: string;
        };
      };
      message?: string;
    };

    return (
      apiError.response?.data?.message ||
      apiError.message ||
      "Unable to retrieve this order. Please try again."
    );
  }

  return "Unable to retrieve this order. Please try again.";
}

function OrderDetailsPage() {
  const { orderId } = useParams<{ orderId: string }>();

  const [order, setOrder] = useState<CustomerOrderDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadOrderDetails(showLoading = false) {
      if (showLoading) {
        setIsLoading(true);
        setErrorMessage("");
      }

      const numericOrderId = Number(orderId);

      if (
        !orderId ||
        !Number.isSafeInteger(numericOrderId) ||
        numericOrderId <= 0
      ) {
        if (active) {
          setErrorMessage("The order reference is invalid.");
          setIsLoading(false);
        }
        return;
      }

      try {
        const result = await getCustomerOrderDetails(numericOrderId);

        if (!active) return;

        if (!result || Number(result.orderId) !== numericOrderId) {
          setErrorMessage("The requested order could not be found.");
          setOrder(null);
          return;
        }

        setOrder({
          ...result,
          items: Array.isArray(result.items) ? result.items : [],
          statusHistory: Array.isArray(result.statusHistory)
            ? result.statusHistory
            : [],
        });

        setErrorMessage("");
      } catch (error) {
        console.error("Order details loading failed:", error);

        if (active) {
          setErrorMessage(getErrorMessage(error));
        }
      } finally {
        if (active && showLoading) {
          setIsLoading(false);
        }
      }
    }

    const handleOrderUpdate = () => {
      void loadOrderDetails();
    };

    void loadOrderDetails(true);

    window.addEventListener(
      "easylaundry:order-updated",
      handleOrderUpdate
    );

    return () => {
      active = false;

      window.removeEventListener(
        "easylaundry:order-updated",
        handleOrderUpdate
      );
    };
  }, [orderId]);

  if (isLoading) {
    return (
      <div className="order-not-found">
        <span>
          <Clock3 size={25} />
        </span>
        <h2>Loading Order Details</h2>
        <p>Please wait while we retrieve your order information.</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="order-not-found">
        <span>
          <Package size={25} />
        </span>
        <h2>Unable to Load Order</h2>
        <p>
          {errorMessage ||
            "We couldn't find an order matching this reference number."}
        </p>
        <Link to={ROUTES.CUSTOMER_ORDERS}>
          <ArrowLeft size={15} />
          Back to My Orders
        </Link>
      </div>
    );
  }

  const orderStatus = order.orderStatus || "Awaiting Payment";
  const progress = getProgress(orderStatus);

  const items = Array.isArray(order.items) ? order.items : [];
  const statusHistory = Array.isArray(order.statusHistory)
    ? order.statusHistory
    : [];

  const pickupAddress =
    order.pickupSchedule?.address ||
    order.pickupAddress ||
    "Not available";

  const pickupDate =
    order.pickupSchedule?.scheduleDate || order.pickupDate;

  const pickupTime =
    order.pickupSchedule?.timeSlot ||
    order.pickupTimeSlot ||
    "Not available";

  const pickupStatus =
    order.pickupSchedule?.scheduleStatus || "Not scheduled";

  const paymentStatus =
    order.payment?.paymentStatus ||
    order.paymentStatus ||
    "Unpaid";

  const itemCount = Number(order.itemCount ?? items.length);

  return (
    <div className="order-details-page">
      <div className="order-details-heading">
        <div>
          <Link
            to={ROUTES.CUSTOMER_ORDERS}
            className="order-details-back"
          >
            <ArrowLeft size={15} />
            Back to My Orders
          </Link>

          <span className="order-details-eyebrow">
            ORDER INFORMATION
          </span>

          <h2>Order Details</h2>

          <p>
            Review the status and information of your laundry order.
          </p>
        </div>

        <span
          className={`order-details-status ${getStatusClass(orderStatus)}`}
        >
          <span />
          {orderStatus}
        </span>
      </div>

      <div className="order-details-reference">
        <div className="order-details-reference__icon">
          <Package size={21} />
        </div>

        <div>
          <small>ORDER REFERENCE</small>
          <strong>{order.orderNumber || "Not available"}</strong>
        </div>

        <div className="order-details-reference__date">
          <small>BOOKING DATE</small>
          <strong>{formatDate(order.createdAt)}</strong>
        </div>
      </div>

      <div className="order-details-layout">
        <div className="order-details-main">
          <section className="order-details-panel">
            <div className="order-details-panel__heading">
              <div>
                <h3>Order Progress</h3>
                <p>Follow the progress of your laundry.</p>
              </div>

              <span className="order-details-progress-value">
                {progress}%
              </span>
            </div>

            <div className="order-details-progress-track">
              <span style={{ width: `${progress}%` }} />
            </div>

            <div className="order-timeline">
              {orderStatus === "Cancelled" ? (
                <div className="order-timeline__item order-timeline__item--current">
                  <div className="order-timeline__marker">!</div>
                  <div className="order-timeline__content">
                    <strong>Order Cancelled</strong>
                    <small>This order has been cancelled.</small>
                  </div>
                </div>
              ) : statusHistory.length > 0 ? (
                statusHistory.map((history, index) => {
                  const isLatest = index === statusHistory.length - 1;

                  return (
                    <div
                      className={`order-timeline__item ${
                        isLatest
                          ? "order-timeline__item--current"
                          : "order-timeline__item--done"
                      }`}
                      key={history.historyId ?? index}
                    >
                      <div className="order-timeline__marker">
                        {isLatest ? index + 1 : <Check size={14} />}
                      </div>

                      <div className="order-timeline__content">
                        <strong>
                          {history.newStatus || "Status updated"}
                        </strong>

                        <small>
                          {history.notes || "Order status updated."}
                        </small>

                        <small>
                          {formatDateTime(history.changedAt)}
                          {history.changedByName
                            ? ` · ${history.changedByName}`
                            : ""}
                        </small>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="order-timeline__item order-timeline__item--current">
                  <div className="order-timeline__marker">1</div>
                  <div className="order-timeline__content">
                    <strong>{orderStatus}</strong>
                    <small>Current order status.</small>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="order-details-panel">
            <div className="order-details-panel__heading">
              <div>
                <h3>Service Details</h3>
                <p>
                  Information about your selected laundry services.
                </p>
              </div>
            </div>

            {items.length > 0 ? (
              items.map((item, index) => (
                <div
                  className="order-service-detail"
                  key={item.orderItemId ?? index}
                >
                  <span className="order-service-detail__icon">
                    <Shirt size={23} />
                  </span>

                  <div>
                    <strong>
                      {item.serviceName || "Laundry Service"}
                    </strong>
                    <small>
                      {item.quantity ?? 0} {item.unit || "unit"} × ₱
                      {formatCurrency(item.unitPrice)}
                    </small>
                  </div>

                  <strong>₱{formatCurrency(item.lineTotal)}</strong>
                </div>
              ))
            ) : (
              <p>No individual service items were found.</p>
            )}

            <div className="order-info-grid">
              <div>
                <small>Service Type</small>
                <strong>{order.serviceName || "Laundry Service"}</strong>
              </div>

              <div>
                <small>Total Items</small>
                <strong>
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </strong>
              </div>

              <div>
                <small>Special Instructions</small>
                <strong>
                  {order.specialInstructions || "None provided"}
                </strong>
              </div>
            </div>
          </section>

          <section className="order-details-panel">
            <div className="order-details-panel__heading">
              <div>
                <h3>Pickup Information</h3>
                <p>
                  Your selected pickup and delivery details.
                </p>
              </div>
            </div>

            {[
              {
                icon: <MapPin size={18} />,
                label: "Pickup Address",
                value: pickupAddress,
              },
              {
                icon: <CalendarDays size={18} />,
                label: "Scheduled Date",
                value: formatDate(pickupDate),
              },
              {
                icon: <Clock3 size={18} />,
                label: "Scheduled Time",
                value: pickupTime,
              },
              {
                icon: <Truck size={18} />,
                label: "Schedule Status",
                value: pickupStatus,
              },
            ].map((detail) => (
              <div
                className="order-pickup-detail"
                key={detail.label}
              >
                <span>{detail.icon}</span>
                <div>
                  <small>{detail.label}</small>
                  <strong>{detail.value}</strong>
                </div>
              </div>
            ))}
          </section>
        </div>

        <aside className="order-details-sidebar">
          <section className="order-payment-panel">
            <h3>Payment Summary</h3>

            <div className="order-payment-row">
              <span>Subtotal</span>
              <strong>₱{formatCurrency(order.subtotal)}</strong>
            </div>

            <div className="order-payment-total">
              <span>Total Amount</span>
              <strong>₱{formatCurrency(order.totalAmount)}</strong>
            </div>

            <div className="order-payment-row">
              <span>Payment Method</span>
              <strong>
                {order.payment?.paymentMethod || "GCash"}
              </strong>
            </div>

            <div className="order-payment-method">
              <CheckCircle2 size={16} />
              <span>Payment status: {paymentStatus}</span>
            </div>

            {(paymentStatus === "Unpaid" ||
              paymentStatus === "Rejected") && (
              <Link
                to="/customer/booking/payment"
                state={{ orderId: order.orderId }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "100%",
                  padding: "13px 16px",
                  marginTop: "18px",
                  borderRadius: "10px",
                  background: "#2563eb",
                  color: "#ffffff",
                  fontWeight: 600,
                  textDecoration: "none",
                  textAlign: "center",
                }}
              >
                {paymentStatus === "Rejected"
                  ? "Resubmit Payment Receipt"
                  : "Proceed to Payment"}
              </Link>
            )}

            {order.payment?.submittedAt && (
              <div className="order-payment-row">
                <span>Receipt Submitted</span>
                <strong>
                  {formatDateTime(order.payment.submittedAt)}
                </strong>
              </div>
            )}

            {paymentStatus === "Unpaid" && (
              <p>
                Payment has not yet been submitted. Your order details
                remain available while payment is pending.
              </p>
            )}
          </section>

          <section className="order-support-panel">
            <span>
              <Truck size={19} />
            </span>

            <h4>Need assistance?</h4>

            <p>
              Have a question about this order? Our AI Laundry Assistant
              can help.
            </p>

            <Link to={ROUTES.CUSTOMER_AI_ASSISTANT}>
              Get Assistance
              <ArrowLeft size={14} />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default OrderDetailsPage;
