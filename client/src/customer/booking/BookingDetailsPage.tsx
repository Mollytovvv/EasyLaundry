
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Info,
  Mail,
  MapPin,
  MessageSquare,
  Package,
  Phone,
  UserRound,
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";
import Button from "../../shared/components/Button";
import api from "../../services/api";
import { ROUTES } from "../../utils/constants";
import "../../styles/user/BookingDetailsPage.css";
type SelectedService = {
  id: number;
  name: string;
  price: number;
  unit: string;
  quantity: number;
};

type BookingFormData = {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  pickupDate: string;
  pickupTime: string;
  instructions: string;
};

type BookingDetailsState = {
  selectedServices?: SelectedService[];
  subtotal?: number;
};

type CreatedOrder = {
  orderId: number;
  orderNumber: string;
  orderStatus: string;
  subtotal: number;
  totalAmount: number;
  paymentId: number;
};

type CreateOrderResponse = {
  success: boolean;
  message: string;
  data: {
    order: CreatedOrder;
  };
};

const PICKUP_TIME_SLOTS = [
  "8:00 AM – 10:00 AM",
  "10:00 AM – 12:00 PM",
  "1:00 PM – 3:00 PM",
  "3:00 PM – 5:00 PM",
];

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 2,
  }).format(amount);
}

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getApiErrorMessage(error: unknown): string {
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

  return "Unable to create your order. Please check your connection and try again.";
}

function BookingDetailsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const bookingState = (location.state as BookingDetailsState | null) ?? {};
  const selectedServices = bookingState.selectedServices ?? [];

  const calculatedSubtotal = selectedServices.reduce(
    (total, service) => total + service.price * service.quantity,
    0
  );

  const subtotal = bookingState.subtotal ?? calculatedSubtotal;

  const [bookingDetails, setBookingDetails] =
    useState<BookingFormData | null>(null);

  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasSelectedServices = selectedServices.length > 0;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (!user) {
      setErrorMessage(
        "Your account information could not be loaded. Please sign in again."
      );
      return;
    }

    if (!hasSelectedServices) {
      setErrorMessage(
        "Please select at least one laundry service before continuing."
      );
      return;
    }

    const formData = new FormData(event.currentTarget);

    const details: BookingFormData = {
      fullName: user.fullName,
      email: user.email,
      phone: String(formData.get("phone") ?? "").trim(),
      address: String(formData.get("address") ?? "").trim(),
      pickupDate: String(formData.get("pickupDate") ?? ""),
      pickupTime: String(formData.get("pickupTime") ?? ""),
      instructions: String(formData.get("instructions") ?? "").trim(),
    };

    setBookingDetails(details);
  }

  async function handleContinueToPayment() {
    if (!bookingDetails || !hasSelectedServices || isSubmitting) {
      return;
    }

    if (!user) {
      setErrorMessage(
        "Your account information could not be loaded. Please sign in again."
      );
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await api.post<CreateOrderResponse>(
        "/customer/orders",
        {
          selectedServices: selectedServices.map((service) => ({
            serviceId: service.id,
            quantity: service.quantity,
          })),
          pickupAddress: bookingDetails.address,
          pickupDate: bookingDetails.pickupDate,
          pickupTimeSlot: bookingDetails.pickupTime,
          specialInstructions: bookingDetails.instructions,
        }
      );

      const createdOrder = response.data.data.order;

      navigate("/customer/booking/payment", {
        state: {
          selectedServices,
          subtotal: createdOrder.subtotal,
          bookingDetails,
          order: createdOrder,
          orderId: createdOrder.orderId,
          orderNumber: createdOrder.orderNumber,
          paymentId: createdOrder.paymentId,
        },
      });
    } catch (error) {
      console.error("Create customer order error:", error);
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!hasSelectedServices) {
    return (
      <div className="booking-details">
        <div className="booking-details__empty">
          <div className="booking-details__empty-icon">
            <Package size={30} />
          </div>

          <h1>No services selected</h1>

          <p>
            Please return to the service selection page and choose
            the laundry services you want to book.
          </p>

          <Link
            to={ROUTES.CUSTOMER_BOOKING}
            className="booking-details__back-link"
          >
            <ArrowLeft size={16} />
            Back to Laundry Services
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-details">
      <div className="booking-details__header">
        <div>
          <span className="booking-details__eyebrow">
            BOOKING INFORMATION
          </span>

          <h1>Pickup Details</h1>

          <p>
            Tell us where and when you would like us to pick up
            your laundry.
          </p>
        </div>

        <div className="booking-details__header-icon">
          <MapPin size={28} />
        </div>
      </div>

      <div className="booking-details__steps">
        <div className="booking-details__step booking-details__step--completed">
          <span>
            <CheckCircle2 size={15} />
          </span>
          <div>
            <strong>Services</strong>
            <small>Selection complete</small>
          </div>
        </div>

        <div className="booking-details__step-line" />

        <div className="booking-details__step booking-details__step--active">
          <span>2</span>
          <div>
            <strong>Pickup Details</strong>
            <small>Current step</small>
          </div>
        </div>

        <div className="booking-details__step-line" />

        <div className="booking-details__step">
          <span>3</span>
          <div>
            <strong>Payment</strong>
            <small>GCash</small>
          </div>
        </div>
      </div>

      <div className="booking-details__layout">
        <section className="booking-details__form-section">
          {bookingDetails ? (
            <div className="booking-details__review">
              <div className="booking-details__review-icon">
                <CheckCircle2 size={27} />
              </div>

              <h2>Pickup details completed</h2>

              <p>
                Review your information below before proceeding to
                payment.
              </p>

              <div className="booking-details__review-group">
                <h3>Contact Information</h3>

                <div>
                  <UserRound size={16} />
                  <span>{bookingDetails.fullName}</span>
                </div>

                <div>
                  <Mail size={16} />
                  <span>{bookingDetails.email}</span>
                </div>

                <div>
                  <Phone size={16} />
                  <span>{bookingDetails.phone}</span>
                </div>
              </div>

              <div className="booking-details__review-group">
                <h3>Pickup Schedule</h3>

                <div>
                  <MapPin size={16} />
                  <span>{bookingDetails.address}</span>
                </div>

                <div>
                  <CalendarDays size={16} />
                  <span>{bookingDetails.pickupDate}</span>
                </div>

                <div>
                  <Clock3 size={16} />
                  <span>{bookingDetails.pickupTime}</span>
                </div>
              </div>

              {bookingDetails.instructions && (
                <div className="booking-details__review-group">
                  <h3>Special Instructions</h3>
                  <p>{bookingDetails.instructions}</p>
                </div>
              )}

              {errorMessage && (
                <p
                  className="booking-details__error"
                  role="alert"
                >
                  {errorMessage}
                </p>
              )}

              <div className="booking-details__review-actions">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setErrorMessage("");
                    setBookingDetails(null);
                  }}
                  disabled={isSubmitting}
                >
                  Edit Details
                </Button>

                <Button
                  type="button"
                  onClick={handleContinueToPayment}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    "Creating Order..."
                  ) : (
                    <>
                      Continue to Payment
                      <ArrowRight size={16} />
                    </>
                  )}
                </Button>
              </div>

              <p className="booking-details__demo-note">
                Your order will be saved securely before proceeding
                to GCash payment.
              </p>
            </div>
          ) : (
            <>
              <div className="booking-details__section-heading">
                <div>
                  <h2>Customer Information</h2>
                  <p>
                    Your account details are used for customer identification.
                  </p>
                </div>
              </div>

              <form
                className="booking-details__form"
                onSubmit={handleSubmit}
              >
                <div className="booking-details__field">
                  <label htmlFor="fullName">Full Name</label>

                  <div className="booking-details__input-wrapper">
                    <UserRound size={17} />

                    <input
                      id="fullName"
                      type="text"
                      value={user?.fullName ?? ""}
                      readOnly
                      required
                    />
                  </div>

                  <small>
                    Retrieved from your authenticated account.
                  </small>
                </div>

                <div className="booking-details__field">
                  <label htmlFor="email">Email Address</label>

                  <div className="booking-details__input-wrapper">
                    <Mail size={17} />

                    <input
                      id="email"
                      type="email"
                      value={user?.email ?? ""}
                      readOnly
                      required
                    />
                  </div>
                </div>

                <div className="booking-details__field">
                  <label htmlFor="phone">Mobile Number</label>

                  <div className="booking-details__input-wrapper">
                    <Phone size={17} />

                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="09XX XXX XXXX"
                      autoComplete="tel"
                      pattern="09[0-9]{9}"
                      title="Enter a valid 11-digit Philippine mobile number starting with 09."
                      maxLength={11}
                      required
                    />
                  </div>

                  <small>
                    Enter an 11-digit Philippine mobile number.
                  </small>
                </div>

                <div className="booking-details__field">
                  <label htmlFor="address">Pickup Address</label>

                  <div className="booking-details__input-wrapper booking-details__input-wrapper--textarea">
                    <MapPin size={17} />

                    <textarea
                      id="address"
                      name="address"
                      placeholder="House number, street, barangay, city, and other address details"
                      rows={3}
                      autoComplete="street-address"
                      maxLength={500}
                      required
                    />
                  </div>
                </div>

                <div className="booking-details__section-divider" />

                <div className="booking-details__section-heading">
                  <div>
                    <h2>Pickup Schedule</h2>
                    <p>Choose your preferred pickup date and time.</p>
                  </div>
                </div>

                <div className="booking-details__schedule-grid">
                  <div className="booking-details__field">
                    <label htmlFor="pickupDate">Pickup Date</label>

                    <div className="booking-details__input-wrapper">
                      <CalendarDays size={17} />

                      <input
                        id="pickupDate"
                        name="pickupDate"
                        type="date"
                        min={getTodayDate()}
                        required
                      />
                    </div>
                  </div>

                  <div className="booking-details__field">
                    <label htmlFor="pickupTime">Preferred Time</label>

                    <div className="booking-details__input-wrapper">
                      <Clock3 size={17} />

                      <select
                        id="pickupTime"
                        name="pickupTime"
                        defaultValue=""
                        required
                      >
                        <option value="" disabled>
                          Select a time slot
                        </option>

                        {PICKUP_TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="booking-details__section-divider" />

                <div className="booking-details__section-heading">
                  <div>
                    <h2>Additional Instructions</h2>
                    <p>
                      Let us know if there is anything we should
                      consider.
                    </p>
                  </div>
                </div>

                <div className="booking-details__field">
                  <label htmlFor="instructions">
                    Special Laundry Instructions
                    <span className="booking-details__optional">
                      Optional
                    </span>
                  </label>

                  <div className="booking-details__input-wrapper booking-details__input-wrapper--textarea">
                    <MessageSquare size={17} />

                    <textarea
                      id="instructions"
                      name="instructions"
                      placeholder="e.g. Separate white clothes, handle delicate items carefully..."
                      rows={4}
                      maxLength={500}
                    />
                  </div>

                  <small>Maximum 500 characters.</small>
                </div>

                {errorMessage && (
                  <p
                    className="booking-details__error"
                    role="alert"
                  >
                    {errorMessage}
                  </p>
                )}

                <div className="booking-details__form-actions">
                  <Link
                    to={ROUTES.CUSTOMER_BOOKING}
                    className="booking-details__back-link"
                  >
                    <ArrowLeft size={16} />
                    Back to Services
                  </Link>

                  <Button type="submit">
                    Review Booking
                    <ArrowRight size={16} />
                  </Button>
                </div>
              </form>
            </>
          )}
        </section>

        <aside className="booking-details__summary">
          <div className="booking-details__summary-heading">
            <div className="booking-details__summary-icon">
              <Package size={19} />
            </div>

            <div>
              <h2>Order Summary</h2>
              <p>Selected laundry services</p>
            </div>
          </div>

          <div className="booking-details__summary-items">
            {selectedServices.map((service) => (
              <div
                className="booking-details__summary-item"
                key={service.id}
              >
                <div>
                  <strong>{service.name}</strong>
                  <span>
                    {service.quantity} × {formatCurrency(service.price)}
                    {" / "}
                    {service.unit}
                  </span>
                </div>

                <strong>
                  {formatCurrency(service.quantity * service.price)}
                </strong>
              </div>
            ))}
          </div>

          <div className="booking-details__summary-divider" />

          <div className="booking-details__summary-total">
            <span>Estimated Total</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>

          <div className="booking-details__summary-notice">
            <Info size={15} />
            <p>
              Final charges may be adjusted after the laundry is
              weighed or inspected. Any adjustment must be reviewed
              before payment.
            </p>
          </div>

          <div className="booking-details__payment-note">
            <CheckCircle2 size={15} />
            <span>
              Full GCash payment and admin verification are required
              before order confirmation.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default BookingDetailsPage;
