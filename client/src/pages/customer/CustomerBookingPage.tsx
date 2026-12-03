
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Clock3,
  Info,
  Package,
  Plus,
  Shirt,
  Sparkles,
  WashingMachine,
} from "lucide-react";

import Button from "../../components/common/Button";
import "./CustomerBookingPage.css";

type ServiceCategory = "Wash & Fold" | "Wash & Iron" | "Dry Cleaning";

type LaundryService = {
  id: number;
  name: string;
  category: ServiceCategory;
  description: string;
  price: number;
  unit: string;
  turnaround: string;
  icon: "washing" | "shirt" | "sparkles";
  popular?: boolean;
};

const SERVICES: LaundryService[] = [
  {
    id: 1,
    name: "Regular Wash & Fold",
    category: "Wash & Fold",
    description: "Everyday laundry washed, dried, and neatly folded.",
    price: 65,
    unit: "kg",
    turnaround: "24–48 hours",
    icon: "washing",
    popular: true,
  },
  {
    id: 2,
    name: "Premium Wash & Fold",
    category: "Wash & Fold",
    description: "Gentle washing with premium detergent and fabric care.",
    price: 85,
    unit: "kg",
    turnaround: "24–48 hours",
    icon: "washing",
  },
  {
    id: 3,
    name: "Wash & Iron",
    category: "Wash & Iron",
    description: "Cleaned, pressed, and ready-to-wear garments.",
    price: 100,
    unit: "kg",
    turnaround: "48–72 hours",
    icon: "shirt",
  },
  {
    id: 4,
    name: "Dry Cleaning",
    category: "Dry Cleaning",
    description: "Specialized cleaning for delicate and formal garments.",
    price: 150,
    unit: "piece",
    turnaround: "3–5 days",
    icon: "sparkles",
  },
];

const CATEGORIES = [
  "All Services",
  "Wash & Fold",
  "Wash & Iron",
  "Dry Cleaning",
] as const;

type CategoryFilter = (typeof CATEGORIES)[number];

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 2,
  }).format(amount);
}

function ServiceIcon({ type }: { type: LaundryService["icon"] }) {
  if (type === "shirt") {
    return <Shirt size={22} />;
  }

  if (type === "sparkles") {
    return <Sparkles size={22} />;
  }

  return <WashingMachine size={22} />;
}

function CustomerBookingPage() {
  const navigate = useNavigate();

  const [activeCategory, setActiveCategory] =
    useState<CategoryFilter>("All Services");

  const [quantities, setQuantities] = useState<Record<number, number>>({});

  const filteredServices = useMemo(() => {
    if (activeCategory === "All Services") {
      return SERVICES;
    }

    return SERVICES.filter(
      (service) => service.category === activeCategory
    );
  }, [activeCategory]);

  const selectedServices = useMemo(
    () =>
      SERVICES.filter((service) => (quantities[service.id] ?? 0) > 0),
    [quantities]
  );

  const totalItems = selectedServices.reduce(
    (total, service) => total + quantities[service.id],
    0
  );

  const subtotal = selectedServices.reduce(
    (total, service) =>
      total + service.price * quantities[service.id],
    0
  );

  function updateQuantity(serviceId: number, change: number) {
    setQuantities((previous) => {
      const nextQuantity = Math.max(
        0,
        (previous[serviceId] ?? 0) + change
      );

      return {
        ...previous,
        [serviceId]: nextQuantity,
      };
    });
  }

  function handleContinue() {
    if (selectedServices.length === 0) {
      return;
    }

    const bookingData = {
      selectedServices: selectedServices.map((service) => ({
        id: service.id,
        name: service.name,
        price: service.price,
        unit: service.unit,
        quantity: quantities[service.id],
      })),
      subtotal,
    };

    navigate("/customer/booking/details", {
      state: bookingData,
    });
  }

  return (
    <div className="customer-booking">
      <div className="customer-booking__header">
        <div>
          <span className="customer-booking__eyebrow">
            LAUNDRY SERVICES
          </span>

          <h1>Book a Laundry Service</h1>

          <p>
            Choose the services you need and let us take care of your
            laundry.
          </p>
        </div>

        <div className="customer-booking__header-icon">
          <WashingMachine size={30} />
        </div>
      </div>

      <div className="customer-booking__notice">
        <Info size={18} />

        <p>
          All prices are in Philippine pesos. Final charges for
          weight-based services will be based on the confirmed laundry
          weight.
        </p>
      </div>

      <div className="customer-booking__content">
        <section className="customer-booking__services">
          <div className="customer-booking__section-heading">
            <div>
              <h2>Available Services</h2>
              <p>Select one or more services for your booking.</p>
            </div>

            <span className="customer-booking__service-count">
              {SERVICES.length} services
            </span>
          </div>

          <div className="customer-booking__filters">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={`customer-booking__filter ${
                  activeCategory === category
                    ? "customer-booking__filter--active"
                    : ""
                }`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="customer-booking__grid">
            {filteredServices.map((service) => {
              const quantity = quantities[service.id] ?? 0;
              const isSelected = quantity > 0;

              return (
                <article
                  key={service.id}
                  className={`service-card ${
                    isSelected ? "service-card--selected" : ""
                  }`}
                >
                  <div className="service-card__top">
                    <div className="service-card__icon">
                      <ServiceIcon type={service.icon} />
                    </div>

                    {service.popular && (
                      <span className="service-card__badge">
                        Popular
                      </span>
                    )}

                    {isSelected && (
                      <span className="service-card__selected">
                        <Check size={14} />
                        Selected
                      </span>
                    )}
                  </div>

                  <div className="service-card__details">
                    <span className="service-card__category">
                      {service.category}
                    </span>

                    <h3>{service.name}</h3>

                    <p>{service.description}</p>
                  </div>

                  <div className="service-card__footer">
                    <div className="service-card__pricing">
                      <strong>{formatCurrency(service.price)}</strong>
                      <span>per {service.unit}</span>
                    </div>

                    <div className="service-card__turnaround">
                      <Clock3 size={13} />
                      {service.turnaround}
                    </div>
                  </div>

                  <div className="service-card__actions">
                    {quantity > 0 ? (
                      <div className="service-card__quantity">
                        <button
                          type="button"
                          onClick={() => updateQuantity(service.id, -1)}
                          aria-label={`Remove one ${service.name}`}
                        >
                          −
                        </button>

                        <span>{quantity}</span>

                        <button
                          type="button"
                          onClick={() => updateQuantity(service.id, 1)}
                          aria-label={`Add one ${service.name}`}
                        >
                          <Plus size={15} />
                        </button>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        fullWidth
                        onClick={() => updateQuantity(service.id, 1)}
                      >
                        <Plus size={16} />
                        Add Service
                      </Button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <aside className="booking-summary">
          <div className="booking-summary__heading">
            <div className="booking-summary__icon">
              <Package size={19} />
            </div>

            <div>
              <h2>Booking Summary</h2>
              <p>Your selected services</p>
            </div>
          </div>

          {selectedServices.length === 0 ? (
            <div className="booking-summary__empty">
              <div className="booking-summary__empty-icon">
                <WashingMachine size={25} />
              </div>

              <strong>No services selected</strong>

              <p>
                Choose a laundry service to see your booking summary.
              </p>
            </div>
          ) : (
            <div className="booking-summary__items">
              {selectedServices.map((service) => (
                <div
                  className="booking-summary__item"
                  key={service.id}
                >
                  <div>
                    <strong>{service.name}</strong>

                    <span>
                      {quantities[service.id]} ×{" "}
                      {formatCurrency(service.price)} / {service.unit}
                    </span>
                  </div>

                  <strong>
                    {formatCurrency(
                      service.price * quantities[service.id]
                    )}
                  </strong>
                </div>
              ))}
            </div>
          )}

          <div className="booking-summary__divider" />

          <div className="booking-summary__row">
            <span>Selected services</span>
            <strong>{totalItems}</strong>
          </div>

          <div className="booking-summary__row">
            <span>Subtotal</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>

          <div className="booking-summary__total">
            <span>Estimated Total</span>
            <strong>{formatCurrency(subtotal)}</strong>
          </div>

          <p className="booking-summary__disclaimer">
            Final pricing may change after laundry weighing or item
            inspection. Any adjustment must be reviewed before payment.
          </p>

          <Button
            type="button"
            fullWidth
            disabled={selectedServices.length === 0}
            onClick={handleContinue}
          >
            Continue to Booking Details
            <ArrowRight size={17} />
          </Button>

          <div className="booking-summary__secure">
            <Check size={14} />
            Secure booking experience
          </div>
        </aside>
      </div>
    </div>
  );
}

export default CustomerBookingPage;
