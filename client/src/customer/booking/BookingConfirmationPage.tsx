
import { Link, useLocation, Navigate } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  PackageCheck,
  Shirt,
  Truck,
} from "lucide-react";
import { ROUTES } from "../../utils/constants";
import "../../styles/user/BookingConfirmationPage.css";
type BookingDetails = {
  service: string;
  serviceId: string;
  quantity: number;
  unit: string;
  price: number;
  pickupDate: string;
  pickupTime: string;
  address: string;
  specialInstructions: string;
  serviceType: "pickup" | "dropoff";
  subtotal: number;
  pickupFee: number;
  total: number;
};

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.08,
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

function BookingConfirmationPage() {
  const location = useLocation();
  const booking = location.state as BookingDetails | null;

  if (!booking) {
    return <Navigate to={ROUTES.CUSTOMER_BOOKING} replace />;
  }

  const formattedDate = new Date(
    `${booking.pickupDate}T00:00:00`
  ).toLocaleDateString("en-PH", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="confirmation-page">
      <motion.div
        className="confirmation-success"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          className="confirmation-success__icon"
          initial={{ opacity: 0, scale: 0.5, rotate: -15 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{
            type: "spring",
            stiffness: 180,
            damping: 14,
            delay: 0.1,
          }}
        >
          <Check size={29} strokeWidth={2.5} />
        </motion.div>

        <motion.span
          className="confirmation-success__eyebrow"
          variants={itemVariants}
        >
          BOOKING DETAILS
        </motion.span>

        <motion.h2 variants={itemVariants}>
          Your Booking Is Ready!
        </motion.h2>

        <motion.p variants={itemVariants}>
          Your laundry booking has been prepared. Review the details below
          before proceeding.
        </motion.p>

        <motion.span
          className="confirmation-reference"
          variants={itemVariants}
        >
          <PackageCheck size={15} />
          Booking Reference: <strong>EL-PENDING</strong>
        </motion.span>
      </motion.div>

      <div className="confirmation-layout">
        <motion.div
          className="confirmation-main"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.section
            className="confirmation-card"
            variants={itemVariants}
          >
            <div className="confirmation-card__heading">
              <div>
                <span className="confirmation-card__eyebrow">
                  BOOKING OVERVIEW
                </span>
                <h3>Service Information</h3>
              </div>

              <span className="confirmation-pending-badge">
                Pending
              </span>
            </div>

            <motion.div
              className="confirmation-service"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.25 }}
            >
              <span className="confirmation-service__icon">
                <Shirt size={23} />
              </span>

              <div>
                <strong>{booking.service}</strong>
                <span>
                  {booking.quantity} {booking.unit}
                  {booking.quantity > 1 ? "s" : ""} · ₱{booking.price} per{" "}
                  {booking.unit}
                </span>
              </div>
            </motion.div>

            <div className="confirmation-divider" />

            <motion.div
              className="confirmation-detail-grid"
              variants={containerVariants}
            >
              <motion.div
                className="confirmation-detail"
                variants={itemVariants}
              >
                <span className="confirmation-detail__icon">
                  <CalendarDays size={17} />
                </span>
                <div>
                  <small>Preferred Date</small>
                  <strong>{formattedDate}</strong>
                </div>
              </motion.div>

              <motion.div
                className="confirmation-detail"
                variants={itemVariants}
              >
                <span className="confirmation-detail__icon">
                  <Clock3 size={17} />
                </span>
                <div>
                  <small>Preferred Time</small>
                  <strong>{booking.pickupTime}</strong>
                </div>
              </motion.div>

              <motion.div
                className="confirmation-detail"
                variants={itemVariants}
              >
                <span className="confirmation-detail__icon">
                  {booking.serviceType === "pickup" ? (
                    <Truck size={17} />
                  ) : (
                    <MapPin size={17} />
                  )}
                </span>
                <div>
                  <small>Service Method</small>
                  <strong>
                    {booking.serviceType === "pickup"
                      ? "Home Pickup"
                      : "Store Drop-off"}
                  </strong>
                </div>
              </motion.div>

              <motion.div
                className="confirmation-detail"
                variants={itemVariants}
              >
                <span className="confirmation-detail__icon">
                  <MapPin size={17} />
                </span>
                <div>
                  <small>Address</small>
                  <strong>{booking.address}</strong>
                </div>
              </motion.div>
            </motion.div>

            {booking.specialInstructions && (
              <>
                <div className="confirmation-divider" />

                <motion.div
                  className="confirmation-instructions"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.45 }}
                >
                  <small>Special Instructions</small>
                  <p>{booking.specialInstructions}</p>
                </motion.div>
              </>
            )}
          </motion.section>

          <motion.section
            className="confirmation-notice"
            variants={itemVariants}
          >
            <span>
              <Clock3 size={19} />
            </span>
            <div>
              <strong>Awaiting booking approval</strong>
              <p>
                Your requested schedule is subject to availability. Our staff
                will review the booking before confirming your appointment.
              </p>
            </div>
          </motion.section>
        </motion.div>

        <motion.aside
          className="confirmation-sidebar"
          initial={{ opacity: 0, x: 22 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            duration: 0.5,
            delay: 0.25,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <motion.div
            className="confirmation-summary"
            whileHover={{ y: -3 }}
            transition={{ duration: 0.2 }}
          >
            <h3>Payment Summary</h3>

            <div className="confirmation-summary__row">
              <span>Service subtotal</span>
              <strong>₱{booking.subtotal.toFixed(2)}</strong>
            </div>

            <div className="confirmation-summary__row">
              <span>Pickup fee</span>
              <strong>
                {booking.pickupFee === 0
                  ? "Free"
                  : `₱${booking.pickupFee.toFixed(2)}`}
              </strong>
            </div>

            <div className="confirmation-summary__total">
              <span>Estimated Total</span>
              <strong>₱{booking.total.toFixed(2)}</strong>
            </div>

            <div className="confirmation-payment-note">
              <Check size={15} />
              Payment is not collected yet.
            </div>

            <motion.div
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <Link
                to={ROUTES.CUSTOMER_ORDERS}
                className="confirmation-primary-button"
              >
                View My Orders
                <ArrowRight size={16} />
              </Link>
            </motion.div>

            <Link
              to={ROUTES.CUSTOMER_DASHBOARD}
              className="confirmation-secondary-link"
            >
              Return to Dashboard
            </Link>
          </motion.div>
        </motion.aside>
      </div>
    </div>
  );
}

export default BookingConfirmationPage;
