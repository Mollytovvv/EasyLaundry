
import { useEffect, useMemo, useState } from "react";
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

import Button from "../../shared/components/Button";
import {
  getServices,
  type LaundryService,
} from "../../services/services.service";
import "../../styles/user/CustomerBookingPage.css";
type CategoryFilter = "All Services" | string;

type ServiceIconType = "washing" | "shirt" | "sparkles";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 2,
  }).format(amount);
}

function getServiceIcon(category: string): ServiceIconType {
  switch (category) {
    case "Wash & Iron":
      return "shirt";
    case "Dry Cleaning":
      return "sparkles";
    default:
      return "washing";
  }
}

function ServiceIcon({ type }: { type: ServiceIconType }) {
  if (type === "shirt") {
    return <Shirt size={22} />;
  }

  if (type === "sparkles") {
    return <Sparkles size={22} />;
  }

  return <WashingMachine size={22} />;
}

function getErrorMessage(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = error.response as {
      data?: { message?: string };
    };

    if (response.data?.message) {
      return response.data.message;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Unable to load laundry services. Please try again.";
}

function CustomerBookingPage() {
  const navigate = useNavigate();

  const [services, setServices] = useState<LaundryService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [activeCategory, setActiveCategory] =
    useState<CategoryFilter>("All Services");

  const [quantities, setQuantities] = useState<Record<number, number>>({});

  useEffect(() => {
    let isMounted = true;

    async function loadServices() {
      try {
        setLoading(true);
        setError(null);

        const data = await getServices();

        if (isMounted) {
          setServices(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadServices();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(services.map((service) => service.category)),
    ];

    return ["All Services", ...uniqueCategories];
  }, [services]);

  const filteredServices = useMemo(() => {
    if (activeCategory === "All Services") {
      return services;
    }

    return services.filter(
      (service) => service.category === activeCategory
    );
  }, [activeCategory, services]);

  const selectedServices = useMemo(
    () =>
      services.filter(
        (service) => (quantities[service.serviceId] ?? 0) > 0
      ),
    [quantities, services]
  );

  const totalItems = selectedServices.reduce(
    (total, service) => total + quantities[service.serviceId],
    0
  );

  const subtotal = selectedServices.reduce(
    (total, service) =>
      total + service.price * quantities[service.serviceId],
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
        id: service.serviceId,
        name: service.name,
        price: service.price,
        unit: service.unit,
        quantity: quantities[service.serviceId],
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
              {loading ? "Loading..." : `${services.length} services`}
            </span>
          </div>

          {!loading && !error && services.length > 0 && (
            <div className="customer-booking__filters">
              {categories.map((category) => (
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
          )}

          <div className="customer-booking__grid">
            {loading ? (
              <p>Loading available laundry services...</p>
            ) : error ? (
              <div>
                <p>{error}</p>
                <Button
                  type="button"
                  onClick={() => setRefreshKey((previous) => previous + 1)}
                >
                  Try Again
                </Button>
              </div>
            ) : services.length === 0 ? (
              <p>
                No laundry services are currently available. Please check
                again later.
              </p>
            ) : filteredServices.length === 0 ? (
              <p>No services found in this category.</p>
            ) : (
              filteredServices.map((service) => {
                const quantity = quantities[service.serviceId] ?? 0;
                const isSelected = quantity > 0;

                return (
                  <article
                    key={service.serviceId}
                    className={`service-card ${
                      isSelected ? "service-card--selected" : ""
                    }`}
                  >
                    <div className="service-card__top">
                      <div className="service-card__icon">
                        <ServiceIcon
                          type={getServiceIcon(service.category)}
                        />
                      </div>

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

                      <p>
                        {service.description ||
                          "No additional service description provided."}
                      </p>
                    </div>

                    <div className="service-card__footer">
                      <div className="service-card__pricing">
                        <strong>{formatCurrency(service.price)}</strong>
                        <span>per {service.unit}</span>
                      </div>

                      <div className="service-card__turnaround">
                        <Clock3 size={13} />
                        {service.estimatedDuration}
                      </div>
                    </div>

                    <div className="service-card__actions">
                      {quantity > 0 ? (
                        <div className="service-card__quantity">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(service.serviceId, -1)
                            }
                            aria-label={`Remove one ${service.name}`}
                          >
                            −
                          </button>

                          <span>{quantity}</span>

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(service.serviceId, 1)
                            }
                            aria-label={`Add one ${service.name}`}
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          fullWidth
                          onClick={() =>
                            updateQuantity(service.serviceId, 1)
                          }
                        >
                          <Plus size={16} />
                          Add Service
                        </Button>
                      )}
                    </div>
                  </article>
                );
              })
            )}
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
                  key={service.serviceId}
                >
                  <div>
                    <strong>{service.name}</strong>

                    <span>
                      {quantities[service.serviceId]} ×{" "}
                      {formatCurrency(service.price)} / {service.unit}
                    </span>
                  </div>

                  <strong>
                    {formatCurrency(
                      service.price * quantities[service.serviceId]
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
            disabled={loading || Boolean(error) || selectedServices.length === 0}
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
