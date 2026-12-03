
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
import { motion } from "motion/react";
import { ROUTES } from "../../utils/constants";
import "./OrderDetailsPage.css";

const sampleOrders = [
  {
    id: "EL-000124",
    service: "Wash & Fold",
    date: "December 1, 2026",
    amount: 250,
    status: "Processing",
    quantity: "5 kg",
    pickupFee: 50,
    address: "Your registered address",
    pickupTime: "9:00 AM – 11:00 AM",
    estimatedCompletion: "December 2, 2026",
    instructions: "Please separate light-colored clothes.",
    progress: 55,
    currentStep: 3,
    method: "Home Pickup",
  },
  {
    id: "EL-000123",
    service: "Dry Cleaning",
    date: "November 28, 2026",
    amount: 420,
    status: "Ready for Pickup",
    quantity: "3 items",
    pickupFee: 0,
    address: "EasyLaundry Store",
    pickupTime: "10:00 AM – 12:00 PM",
    estimatedCompletion: "November 30, 2026",
    instructions: "Handle garments with care.",
    progress: 85,
    currentStep: 4,
    method: "Store Drop-off",
  },
  {
    id: "EL-000122",
    service: "Wash, Dry & Fold",
    date: "November 25, 2026",
    amount: 320,
    status: "Completed",
    quantity: "4 kg",
    pickupFee: 0,
    address: "Your registered address",
    pickupTime: "8:00 AM – 10:00 AM",
    estimatedCompletion: "November 26, 2026",
    instructions: "No special instructions.",
    progress: 100,
    currentStep: 5,
    method: "Home Pickup",
  },
];

const timelineSteps = [
  {
    title: "Order Received",
    description: "Your booking has been received.",
  },
  {
    title: "Order Confirmed",
    description: "The laundry team has confirmed your order.",
  },
  {
    title: "Washing & Processing",
    description: "Your laundry is currently being handled.",
  },
  {
    title: "Ready for Pickup",
    description: "Your clean laundry is ready.",
  },
  {
    title: "Completed",
    description: "Your laundry order is complete.",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.04,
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
      duration: 0.42,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

function OrderDetailsPage() {
  const { orderId } = useParams();

  const order = sampleOrders.find((item) => item.id === orderId);

  if (!order) {
    return (
      <motion.div
        className="order-not-found"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <span>
          <Package size={25} />
        </span>
        <h2>Order Not Found</h2>
        <p>
          We couldn't find an order matching this reference number.
        </p>
        <Link to={ROUTES.CUSTOMER_ORDERS}>
          <ArrowLeft size={15} />
          Back to My Orders
        </Link>
      </motion.div>
    );
  }

  const serviceAmount = order.amount - order.pickupFee;

  return (
    <motion.div
      className="order-details-page"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div
        className="order-details-heading"
        variants={itemVariants}
      >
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

        <motion.span
          className={`order-details-status order-details-status--${order.status
            .toLowerCase()
            .replaceAll(" ", "-")}`}
          whileHover={{ scale: 1.04 }}
        >
          <span />
          {order.status}
        </motion.span>
      </motion.div>

      <motion.div
        className="order-details-reference"
        variants={itemVariants}
        whileHover={{ y: -3 }}
      >
        <div className="order-details-reference__icon">
          <Package size={21} />
        </div>

        <div>
          <small>ORDER REFERENCE</small>
          <strong>{order.id}</strong>
        </div>

        <div className="order-details-reference__date">
          <small>BOOKING DATE</small>
          <strong>{order.date}</strong>
        </div>
      </motion.div>

      <div className="order-details-layout">
        <motion.div
          className="order-details-main"
          variants={containerVariants}
        >
          <motion.section
            className="order-details-panel"
            variants={itemVariants}
            whileHover={{ y: -2 }}
          >
            <div className="order-details-panel__heading">
              <div>
                <h3>Order Progress</h3>
                <p>Follow the progress of your laundry.</p>
              </div>

              <motion.span
                className="order-details-progress-value"
                key={order.progress}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
              >
                {order.progress}%
              </motion.span>
            </div>

            <div className="order-details-progress-track">
              <motion.span
                initial={{ width: 0 }}
                animate={{ width: `${order.progress}%` }}
                transition={{
                  duration: 1,
                  delay: 0.35,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            </div>

            <div className="order-timeline">
              {timelineSteps.map((step, index) => {
                const stepNumber = index + 1;
                const isDone = stepNumber < order.currentStep;
                const isCurrent = stepNumber === order.currentStep;

                return (
                  <motion.div
                    className={`order-timeline__item ${
                      isDone ? "order-timeline__item--done" : ""
                    } ${
                      isCurrent ? "order-timeline__item--current" : ""
                    }`}
                    key={step.title}
                    variants={itemVariants}
                    custom={index}
                  >
                    <motion.div
                      className="order-timeline__marker"
                      initial={{ scale: 0.7 }}
                      animate={{ scale: 1 }}
                      transition={{
                        duration: 0.3,
                        delay: 0.45 + index * 0.1,
                        type: "spring",
                        stiffness: 250,
                      }}
                    >
                      {isDone ? <Check size={14} /> : stepNumber}
                    </motion.div>

                    <div className="order-timeline__content">
                      <strong>{step.title}</strong>
                      <small>{step.description}</small>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.section>

          <motion.section
            className="order-details-panel"
            variants={itemVariants}
            whileHover={{ y: -2 }}
          >
            <div className="order-details-panel__heading">
              <div>
                <h3>Service Details</h3>
                <p>
                  Information about your selected laundry service.
                </p>
              </div>
            </div>

            <div className="order-service-detail">
              <span className="order-service-detail__icon">
                <Shirt size={23} />
              </span>

              <div>
                <strong>{order.service}</strong>
                <small>{order.quantity}</small>
              </div>

              <strong>₱{serviceAmount.toFixed(2)}</strong>
            </div>

            <div className="order-info-grid">
              {[
                { label: "Service Type", value: order.service },
                { label: "Quantity", value: order.quantity },
                {
                  label: "Estimated Completion",
                  value: order.estimatedCompletion,
                },
                {
                  label: "Special Instructions",
                  value: order.instructions,
                },
              ].map((detail) => (
                <div key={detail.label}>
                  <small>{detail.label}</small>
                  <strong>{detail.value}</strong>
                </div>
              ))}
            </div>
          </motion.section>

          <motion.section
            className="order-details-panel"
            variants={itemVariants}
            whileHover={{ y: -2 }}
          >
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
                label: "Pickup / Drop-off Address",
                value: order.address,
              },
              {
                icon: <CalendarDays size={18} />,
                label: "Scheduled Date",
                value: order.date,
              },
              {
                icon: <Clock3 size={18} />,
                label: "Scheduled Time",
                value: order.pickupTime,
              },
              {
                icon: <Truck size={18} />,
                label: "Service Method",
                value: order.method,
              },
            ].map((detail) => (
              <motion.div
                className="order-pickup-detail"
                key={detail.label}
                whileHover={{ x: 3 }}
              >
                <span>{detail.icon}</span>

                <div>
                  <small>{detail.label}</small>
                  <strong>{detail.value}</strong>
                </div>
              </motion.div>
            ))}
          </motion.section>
        </motion.div>

        <motion.aside
          className="order-details-sidebar"
          variants={containerVariants}
        >
          <motion.section
            className="order-payment-panel"
            variants={itemVariants}
            whileHover={{ y: -3 }}
          >
            <h3>Payment Summary</h3>

            <div className="order-payment-row">
              <span>Service amount</span>
              <strong>₱{serviceAmount.toFixed(2)}</strong>
            </div>

            <div className="order-payment-row">
              <span>Pickup fee</span>
              <strong>₱{order.pickupFee.toFixed(2)}</strong>
            </div>

            <div className="order-payment-total">
              <span>Total Amount</span>
              <motion.strong
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                ₱{order.amount.toFixed(2)}
              </motion.strong>
            </div>

            <div className="order-payment-method">
              <CheckCircle2 size={16} />
              <span>Payment status: To be collected</span>
            </div>
          </motion.section>

          <motion.section
            className="order-support-panel"
            variants={itemVariants}
            whileHover={{ y: -3 }}
          >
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
          </motion.section>
        </motion.aside>
      </div>
    </motion.div>
  );
}

export default OrderDetailsPage;
