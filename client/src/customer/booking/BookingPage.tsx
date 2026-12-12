
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Minus,
  Plus,
  Shirt,
  Sparkles,
  Truck,
  WashingMachine,
} from "lucide-react";
import { ROUTES } from "../../utils/constants";
import "../../styles/user/BookingPage.css";
type LaundryService = {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: "package" | "item";
  priceLabel: string;
  quantityLabel: string;
  icon: typeof WashingMachine;
  tag?: string;
  packageWeight?: number;
};

const services: LaundryService[] = [
  {
    id: "wash-fold",
    name: "Wash & Fold",
    description:
      "Everyday clothes washed, dried, and neatly folded. Ideal for your regular laundry.",
    price: 195,
    unit: "package",
    priceLabel: "8 kg package",
    quantityLabel: "Packages",
    packageWeight: 8,
    icon: WashingMachine,
    tag: "Popular",
  },
  {
    id: "wash-dry-fold",
    name: "Wash, Dry & Fold",
    description:
      "Complete laundry care from washing and drying to neatly folded clothes.",
    price: 195,
    unit: "package",
    priceLabel: "8 kg package",
    quantityLabel: "Packages",
    packageWeight: 8,
    icon: Shirt,
  },
  {
    id: "dry-cleaning",
    name: "Dry Cleaning",
    description:
      "Special care for delicate fabrics, formal wear, and garments that need extra attention.",
    price: 35,
    unit: "item",
    priceLabel: "per item",
    quantityLabel: "Items",
    icon: Sparkles,
  },
  {
    id: "bedding",
    name: "Bedding & Linens",
    description:
      "Cleaning for thick fabrics, including blankets, bedsheets, and comforters.",
    price: 79,
    unit: "item",
    priceLabel: "per item",
    quantityLabel: "Items",
    icon: Shirt,
  },
];

const timeSlots = [
  "8:00 AM – 10:00 AM",
  "10:00 AM – 12:00 PM",
  "1:00 PM – 3:00 PM",
  "3:00 PM – 5:00 PM",
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 14,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const sectionVariants = {
  hidden: {
    opacity: 0,
    y: 18,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

function getLocalDateString() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function BookingPage() {
  const navigate = useNavigate();

  const [selectedService, setSelectedService] = useState("wash-fold");
  const [quantity, setQuantity] = useState(1);
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [serviceType, setServiceType] = useState<"pickup" | "dropoff">(
    "pickup"
  );

  const activeService = services.find(
    (service) => service.id === selectedService
  )!;

  const subtotal = useMemo(
    () => activeService.price * quantity,
    [activeService, quantity]
  );

  const deliveryFee = serviceType === "pickup" ? 15 : 0;
  const total = subtotal + deliveryFee; 

  const totalWeight = activeService.packageWeight
    ? activeService.packageWeight * quantity
    : null;

  const quantityDescription =
    activeService.unit === "package"
      ? `${quantity} ${quantity === 1 ? "package" : "packages"} (${totalWeight} kg total)`
      : `${quantity} ${quantity === 1 ? "item" : "items"}`;

  const today = getLocalDateString();

  const handleContinue = () => {
    if (!pickupDate || !pickupTime || !deliveryAddress.trim()) {
      window.alert("Please complete the date, time, and address fields.");
      return;
    }

    navigate(ROUTES.BOOKING_CONFIRMATION, {
      state: {
        service: activeService.name,
        serviceId: activeService.id,
        quantity,
        unit: activeService.unit,
        quantityLabel: activeService.quantityLabel,
        price: activeService.price,
        priceLabel: activeService.priceLabel,
        packageWeight: activeService.packageWeight ?? null,
        totalWeight,
        pickupDate,
        pickupTime,
        address: deliveryAddress,
        specialInstructions,
        serviceType,
        subtotal,
        deliveryFee,
        total,
      },
    });
  };

  return (
    <motion.div
      className="booking-page"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div className="booking-page__heading" variants={itemVariants}>
        <div>
          <Link to={ROUTES.CUSTOMER_DASHBOARD} className="booking-back-link">
            <ArrowLeft size={15} />
            Back to Dashboard
          </Link>

          <span className="booking-eyebrow">LAUNDRY SERVICES</span>
          <h2>Book a Laundry Service</h2>
          <p>
            Choose your laundry service and schedule a convenient pickup.
          </p>
        </div>

        <div className="booking-step-indicator">
          <motion.span
            className="booking-step-indicator__active"
            whileHover={{ scale: 1.08 }}
          >
            1
          </motion.span>
          <span className="booking-step-indicator__line" />
          <span>2</span>
          <span className="booking-step-indicator__line" />
          <span>3</span>
        </div>
      </motion.div>

      <div className="booking-layout">
        <div className="booking-form-column">
          {/* SERVICE SELECTION */}

          <motion.section
            className="booking-section"
            variants={sectionVariants}
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
          >
            <div className="booking-section__heading">
              <div className="booking-section__number">01</div>
              <div>
                <h3>Select a Service</h3>
                <p>Choose the laundry service you need.</p>
              </div>
            </div>

            <motion.div
              className="booking-service-grid"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {services.map((service) => {
                const Icon = service.icon;
                const isSelected = selectedService === service.id;

                return (
                  <motion.button
                    type="button"
                    key={service.id}
                    layout
                    variants={itemVariants}
                    className={`booking-service-card ${
                      isSelected ? "booking-service-card--selected" : ""
                    }`}
                    onClick={() => {
                      setSelectedService(service.id);
                      setQuantity(1);
                    }}
                    whileHover={{ y: -4, scale: 1.015 }}
                    whileTap={{ scale: 0.975 }}
                    transition={{
                      layout: { duration: 0.25 },
                      scale: { duration: 0.15 },
                      y: { duration: 0.2 },
                    }}
                    aria-pressed={isSelected}
                  >
                    {service.tag && (
                      <span className="booking-service-card__tag">
                        {service.tag}
                      </span>
                    )}

                    <motion.span
                      className="booking-service-card__icon"
                      animate={{ scale: isSelected ? 1.06 : 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Icon size={21} />
                    </motion.span>

                    <span className="booking-service-card__name">
                      {service.name}
                    </span>

                    <span className="booking-service-card__description">
                      {service.description}
                    </span>

                    <span className="booking-service-card__price">
                      ₱{service.price}
                      <small> / {service.priceLabel}</small>
                    </span>

                    <span className="booking-service-card__check">
                      <AnimatePresence>
                        {isSelected && (
                          <motion.span
                            key="selected-check"
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{
                              type: "spring",
                              stiffness: 450,
                              damping: 22,
                            }}
                          >
                            <Check size={13} />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>
          </motion.section>

          {/* SERVICE QUANTITY */}

          <motion.section
            className="booking-section"
            variants={sectionVariants}
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
          >
            <div className="booking-section__heading">
              <div className="booking-section__number">02</div>
              <div>
                <h3>Service Quantity</h3>
                <p>
                  Specify how much laundry you want us to handle.
                </p>
              </div>
            </div>

            <div className="booking-quantity-card">
              <div className="booking-quantity-card__info">
                <strong>{activeService.name}</strong>
                <span>
                  {activeService.unit === "package"
                    ? `₱${activeService.price} per 8 kg package`
                    : `₱${activeService.price} per item`}
                </span>
              </div>

              <div className="booking-quantity-control">
                <motion.button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() =>
                    setQuantity((current) => Math.max(1, current - 1))
                  }
                  disabled={quantity <= 1}
                  whileHover={quantity > 1 ? { scale: 1.08 } : undefined}
                  whileTap={quantity > 1 ? { scale: 0.9 } : undefined}
                >
                  <Minus size={15} />
                </motion.button>

                <AnimatePresence mode="wait">
                  <motion.strong
                    key={quantity}
                    initial={{ opacity: 0, y: 7 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -7 }}
                    transition={{ duration: 0.15 }}
                  >
                    {quantity}
                  </motion.strong>
                </AnimatePresence>

                <motion.button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((current) => current + 1)}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Plus size={15} />
                </motion.button>

                <span>{activeService.quantityLabel}</span>
              </div>
            </div>

            {activeService.unit === "package" && (
              <p className="booking-quantity-note">
                Each package covers up to 8 kg. Additional packages are
                charged at ₱195 each.
              </p>
            )}
          </motion.section>

          {/* PICKUP AND DELIVERY */}

          <motion.section
            className="booking-section"
            variants={sectionVariants}
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
          >
            <div className="booking-section__heading">
              <div className="booking-section__number">03</div>
              <div>
                <h3>Pickup & Delivery</h3>
                <p>Tell us how you want to send and receive your laundry.</p>
              </div>
            </div>

            <div className="booking-fulfillment-options">
              <motion.button
                type="button"
                className={`booking-fulfillment-option ${
                  serviceType === "pickup"
                    ? "booking-fulfillment-option--selected"
                    : ""
                }`}
                onClick={() => setServiceType("pickup")}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                aria-pressed={serviceType === "pickup"}
              >
                <Truck size={20} />
                <span>
                  <strong>Home Pickup</strong>
                  <small>We'll collect your laundry.</small>
                </span>
                <span className="booking-fulfillment-option__radio">
                  <AnimatePresence>
                    {serviceType === "pickup" && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        transition={{ duration: 0.15 }}
                      />
                    )}
                  </AnimatePresence>
                </span>
              </motion.button>

              <motion.button
                type="button"
                className={`booking-fulfillment-option ${
                  serviceType === "dropoff"
                    ? "booking-fulfillment-option--selected"
                    : ""
                }`}
                onClick={() => setServiceType("dropoff")}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                aria-pressed={serviceType === "dropoff"}
              >
                <MapPin size={20} />
                <span>
                  <strong>Store Drop-off</strong>
                  <small>Bring your laundry to our store.</small>
                </span>
                <span className="booking-fulfillment-option__radio">
                  <AnimatePresence>
                    {serviceType === "dropoff" && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        transition={{ duration: 0.15 }}
                      />
                    )}
                  </AnimatePresence>
                </span>
              </motion.button>
            </div>

            <div className="booking-field">
              <label htmlFor="booking-address">
                {serviceType === "pickup"
                  ? "Pickup Address"
                  : "Your Contact Address"}
              </label>

              <motion.div
                className="booking-input-wrapper"
                whileFocus={{ scale: 1.005 }}
              >
                <MapPin size={17} />
                <input
                  id="booking-address"
                  type="text"
                  placeholder="Enter your complete address"
                  value={deliveryAddress}
                  onChange={(event) => setDeliveryAddress(event.target.value)}
                />
              </motion.div>
            </div>
          </motion.section>

          {/* SCHEDULE */}

          <motion.section
            className="booking-section"
            variants={sectionVariants}
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
          >
            <div className="booking-section__heading">
              <div className="booking-section__number">04</div>
              <div>
                <h3>Schedule Your Service</h3>
                <p>Select your preferred date and available time slot.</p>
              </div>
            </div>

            <div className="booking-schedule-grid">
              <div className="booking-field">
                <label htmlFor="pickup-date">
                  <CalendarDays size={15} />
                  Preferred Date
                </label>

                <input
                  id="pickup-date"
                  className="booking-date-input"
                  type="date"
                  min={today}
                  value={pickupDate}
                  onChange={(event) => setPickupDate(event.target.value)}
                />
              </div>

              <div className="booking-field">
                <label>
                  <Clock3 size={15} />
                  Preferred Time
                </label>

                <motion.div
                  className="booking-time-slots"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {timeSlots.map((slot) => {
                    const isSelected = pickupTime === slot;

                    return (
                      <motion.button
                        type="button"
                        key={slot}
                        variants={itemVariants}
                        className={`booking-time-slot ${
                          isSelected ? "booking-time-slot--selected" : ""
                        }`}
                        onClick={() => setPickupTime(slot)}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.96 }}
                        aria-pressed={isSelected}
                      >
                        {slot}
                      </motion.button>
                    );
                  })}
                </motion.div>
              </div>
            </div>
          </motion.section>

          {/* SPECIAL INSTRUCTIONS */}

          <motion.section
            className="booking-section"
            variants={sectionVariants}
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
          >
            <div className="booking-section__heading">
              <div className="booking-section__number">05</div>
              <div>
                <h3>Special Instructions</h3>
                <p>Let us know if your laundry needs special attention.</p>
              </div>
            </div>

            <div className="booking-field">
              <textarea
                rows={4}
                placeholder="e.g. Separate white clothes, handle delicate fabrics carefully..."
                value={specialInstructions}
                onChange={(event) =>
                  setSpecialInstructions(event.target.value)
                }
              />

              <small className="booking-field__hint">
                This field is optional.
              </small>
            </div>
          </motion.section>
        </div>

        {/* ORDER SUMMARY */}

        <motion.aside
          className="booking-summary-column"
          variants={sectionVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div
            className="booking-summary"
            whileHover={{ y: -3 }}
            transition={{ duration: 0.2 }}
          >
            <div className="booking-summary__heading">
              <div>
                <span className="booking-summary__eyebrow">YOUR BOOKING</span>
                <h3>Order Summary</h3>
              </div>

              <motion.span
                className="booking-summary__icon"
                animate={{ rotate: [0, -5, 5, 0] }}
                transition={{
                  duration: 0.6,
                  ease: "easeInOut",
                }}
              >
                <WashingMachine size={20} />
              </motion.span>
            </div>

            <div className="booking-summary__service">
              <span className="booking-summary__service-icon">
                <Shirt size={20} />
              </span>

              <div>
                <strong>{activeService.name}</strong>
                <small>
                  {quantityDescription} × ₱{activeService.price}
                </small>
              </div>
            </div>

            <div className="booking-summary__details">
              <div>
                <span>Service subtotal</span>
                <AnimatePresence mode="wait">
                  <motion.strong
                    key={subtotal}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.15 }}
                  >
                    ₱{subtotal.toFixed(2)}
                  </motion.strong>
                </AnimatePresence>
              </div>

                <div>
                <span>Delivery fee</span>
                <AnimatePresence mode="wait">
                    <motion.strong
                    key={deliveryFee}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.15 }}
                    >
                    {deliveryFee === 0 ? "Free" : `₱${deliveryFee.toFixed(2)}`}
                    </motion.strong>
                </AnimatePresence>
                </div>
            </div>

            <div className="booking-summary__total">
              <span>Estimated Total</span>
              <AnimatePresence mode="wait">
                <motion.strong
                  key={total}
                  initial={{ opacity: 0, y: 7 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -7 }}
                  transition={{ duration: 0.18 }}
                >
                  ₱{total.toFixed(2)}
                </motion.strong>
              </AnimatePresence>
            </div>

            <motion.button
              type="button"
              className="booking-continue-button"
              onClick={handleContinue}
              whileHover={{ y: -2, scale: 1.015 }}
              whileTap={{ scale: 0.97 }}
            >
              Continue to Confirmation
              <ArrowRight size={17} />
            </motion.button>

            <p className="booking-summary__note">
              <Check size={14} />
              No payment required at this step.
            </p>
          </motion.div>

          <motion.div
            className="booking-help-card"
            whileHover={{ y: -4 }}
            transition={{ duration: 0.2 }}
          >
            <motion.span
              className="booking-help-card__icon"
              whileHover={{ rotate: 12, scale: 1.08 }}
            >
              <Sparkles size={19} />
            </motion.span>

            <h4>Need help choosing?</h4>
            <p>
              Not sure which laundry service is right for you? Ask our AI
              Laundry Assistant.
            </p>

            <Link to={ROUTES.CUSTOMER_AI_ASSISTANT}>
              Ask the AI Assistant
              <ArrowRight size={14} />
            </Link>
          </motion.div>
        </motion.aside>
      </div>
    </motion.div>
  );
}

export default BookingPage;
