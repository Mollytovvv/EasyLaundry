
import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  WashingMachine,
  Shirt,
  Wind,
  Sparkles,
  Pencil,
  Trash2,
  MoreHorizontal,
  X,
  Check,
  Clock3,
} from "lucide-react";

import "./ServiceManagementPage.css";

type ServiceCategory = "Wash & Fold" | "Wash & Iron" | "Dry Cleaning";
type ServiceStatus = "Active" | "Inactive";

type LaundryService = {
  id: string;
  name: string;
  description: string;
  category: ServiceCategory;
  price: number;
  unit: string;
  estimatedDuration: string;
  status: ServiceStatus;
};

type ServiceFormData = {
  name: string;
  description: string;
  category: ServiceCategory;
  price: string;
  unit: string;
  estimatedDuration: string;
};

const initialServices: LaundryService[] = [
  {
    id: "SRV-001",
    name: "Regular Wash & Fold",
    description:
      "Everyday laundry care with professional washing, drying, and neatly folded clothes.",
    category: "Wash & Fold",
    price: 65,
    unit: "per kilogram",
    estimatedDuration: "24–48 hours",
    status: "Active",
  },
  {
    id: "SRV-002",
    name: "Premium Wash & Fold",
    description:
      "Enhanced laundry care for customers who want extra attention for their garments.",
    category: "Wash & Fold",
    price: 85,
    unit: "per kilogram",
    estimatedDuration: "24–48 hours",
    status: "Active",
  },
  {
    id: "SRV-003",
    name: "Wash & Iron",
    description:
      "Professional washing and ironing for clean, fresh, and wrinkle-free clothing.",
    category: "Wash & Iron",
    price: 100,
    unit: "per kilogram",
    estimatedDuration: "48–72 hours",
    status: "Active",
  },
  {
    id: "SRV-004",
    name: "Dry Cleaning",
    description:
      "Specialized garment cleaning for delicate fabrics and formal clothing.",
    category: "Dry Cleaning",
    price: 150,
    unit: "per piece",
    estimatedDuration: "3–5 days",
    status: "Active",
  },
];

const emptyForm: ServiceFormData = {
  name: "",
  description: "",
  category: "Wash & Fold",
  price: "",
  unit: "per kilogram",
  estimatedDuration: "24–48 hours",
};

const serviceIcons = {
  "Wash & Fold": WashingMachine,
  "Wash & Iron": Wind,
  "Dry Cleaning": Shirt,
};

const categoryOptions: ServiceCategory[] = [
  "Wash & Fold",
  "Wash & Iron",
  "Dry Cleaning",
];

const durationOptions = [
  "12 hours",
  "24 hours",
  "24–48 hours",
  "48–72 hours",
  "3–5 days",
  "5–7 days",
];

function ServiceManagementPage() {
  const [services, setServices] = useState<LaundryService[]>(initialServices);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedStatus, setSelectedStatus] = useState("All Statuses");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(
    null
  );
  const [formData, setFormData] = useState<ServiceFormData>(emptyForm);
  const [formError, setFormError] = useState("");
  const [openActionId, setOpenActionId] = useState<string | null>(null);

  const statistics = useMemo(
    () => [
      {
        label: "Total Services",
        value: services.length,
        icon: Sparkles,
        color: "blue",
      },
      {
        label: "Active Services",
        value: services.filter((service) => service.status === "Active")
          .length,
        icon: Check,
        color: "green",
      },
      {
        label: "Inactive Services",
        value: services.filter((service) => service.status === "Inactive")
          .length,
        icon: X,
        color: "orange",
      },
    ],
    [services]
  );

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const query = searchQuery.trim().toLowerCase();

      const matchesSearch =
        service.name.toLowerCase().includes(query) ||
        service.description.toLowerCase().includes(query) ||
        service.id.toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === "All Categories" ||
        service.category === selectedCategory;

      const matchesStatus =
        selectedStatus === "All Statuses" ||
        service.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [services, searchQuery, selectedCategory, selectedStatus]);

  const openAddForm = () => {
    setEditingServiceId(null);
    setFormData(emptyForm);
    setFormError("");
    setIsFormOpen(true);
    setOpenActionId(null);
  };

  const openEditForm = (service: LaundryService) => {
    setEditingServiceId(service.id);
    setFormData({
      name: service.name,
      description: service.description,
      category: service.category,
      price: String(service.price),
      unit: service.unit,
      estimatedDuration: service.estimatedDuration,
    });
    setFormError("");
    setIsFormOpen(true);
    setOpenActionId(null);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingServiceId(null);
    setFormData(emptyForm);
    setFormError("");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = formData.name.trim();
    const description = formData.description.trim();
    const price = Number(formData.price);

    if (!name || !description) {
      setFormError("Please complete all required service details.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setFormError("Enter a valid price greater than zero.");
      return;
    }

    const duplicateName = services.some(
      (service) =>
        service.name.toLowerCase() === name.toLowerCase() &&
        service.id !== editingServiceId
    );

    if (duplicateName) {
      setFormError("A service with this name already exists.");
      return;
    }

    if (editingServiceId) {
      setServices((currentServices) =>
        currentServices.map((service) =>
          service.id === editingServiceId
            ? {
                ...service,
                ...formData,
                name,
                description,
                price,
              }
            : service
        )
      );
    } else {
      const nextNumber =
        Math.max(
          0,
          ...services.map((service) =>
            Number(service.id.replace("SRV-", ""))
          )
        ) + 1;

      const newService: LaundryService = {
        id: `SRV-${String(nextNumber).padStart(3, "0")}`,
        ...formData,
        name,
        description,
        price,
        status: "Active",
      };

      setServices((currentServices) => [
        ...currentServices,
        newService,
      ]);
    }

    closeForm();
  };

  const handleStatusChange = (serviceId: string) => {
    setServices((currentServices) =>
      currentServices.map((service) =>
        service.id === serviceId
          ? {
              ...service,
              status: service.status === "Active" ? "Inactive" : "Active",
            }
          : service
      )
    );

    setOpenActionId(null);
  };

  const handleDelete = (service: LaundryService) => {
    const confirmed = window.confirm(
      `Delete "${service.name}" from the service catalog? This action cannot be undone in this demo.`
    );

    if (!confirmed) return;

    setServices((currentServices) =>
      currentServices.filter((item) => item.id !== service.id)
    );

    setOpenActionId(null);
  };

  return (
    <div className="service-management">
      {/* Page Introduction */}
      <section className="service-management__intro">
        <div>
          <span className="service-management__eyebrow">
            LAUNDRY OPERATIONS
          </span>

          <h2>Service Management</h2>

          <p>
            Manage your laundry service catalog, pricing, and availability.
          </p>
        </div>

        <button
          type="button"
          className="service-management__add-button"
          onClick={openAddForm}
        >
          <Plus size={17} />
          Add New Service
        </button>
      </section>

      {/* Statistics */}
      <section className="service-management__statistics">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              className="service-management__stat-card"
              key={stat.label}
            >
              <div
                className={`service-management__stat-icon service-management__stat-icon--${stat.color}`}
              >
                <Icon size={20} />
              </div>

              <div className="service-management__stat-content">
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
              </div>
            </article>
          );
        })}
      </section>

      {/* Service Catalog */}
      <section className="service-management__panel">
        <div className="service-management__panel-header">
          <div>
            <h3>Service Catalog</h3>
            <p>
              Review and manage the services available to customers.
            </p>
          </div>

          <span className="service-management__total">
            {filteredServices.length} of {services.length} services
          </span>
        </div>

        {/* Filters */}
        <div className="service-management__toolbar">
          <div className="service-management__search">
            <Search size={17} />

            <input
              type="search"
              placeholder="Search services..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <select
            className="service-management__filter"
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            aria-label="Filter by service category"
          >
            <option value="All Categories">All Categories</option>

            {categoryOptions.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            className="service-management__filter"
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            aria-label="Filter by service status"
          >
            <option value="All Statuses">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Service Cards */}
        {filteredServices.length > 0 ? (
          <div className="service-management__grid">
            {filteredServices.map((service) => {
              const Icon = serviceIcons[service.category];

              return (
                <article
                  className="service-management__card"
                  key={service.id}
                >
                  <div className="service-management__card-top">
                    <div className="service-management__service-icon">
                      <Icon size={22} />
                    </div>

                    <div className="service-management__card-actions">
                      <span
                        className={`service-management__status service-management__status--${service.status.toLowerCase()}`}
                      >
                        <span />
                        {service.status}
                      </span>

                      <div className="service-management__action-wrapper">
                        <button
                          type="button"
                          className="service-management__action-button"
                          aria-label={`Actions for ${service.name}`}
                          aria-expanded={openActionId === service.id}
                          onClick={() =>
                            setOpenActionId(
                              openActionId === service.id
                                ? null
                                : service.id
                            )
                          }
                        >
                          <MoreHorizontal size={19} />
                        </button>

                        {openActionId === service.id && (
                          <div className="service-management__action-menu">
                            <button
                              type="button"
                              onClick={() => openEditForm(service)}
                            >
                              <Pencil size={14} />
                              Edit service
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(service.id)
                              }
                            >
                              {service.status === "Active"
                                ? "Deactivate service"
                                : "Activate service"}
                            </button>

                            <button
                              type="button"
                              className="service-management__delete-action"
                              onClick={() => handleDelete(service)}
                            >
                              <Trash2 size={14} />
                              Delete service
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="service-management__card-content">
                    <span className="service-management__service-id">
                      {service.id}
                    </span>

                    <h4>{service.name}</h4>

                    <p>{service.description}</p>

                    <span className="service-management__category">
                      {service.category}
                    </span>
                  </div>

                  <div className="service-management__card-footer">
                    <div>
                      <strong>
                        ₱{service.price.toLocaleString("en-PH", {
                          minimumFractionDigits: 0,
                          maximumFractionDigits: 2,
                        })}
                      </strong>
                      <span>{service.unit}</span>
                    </div>

                    <span className="service-management__duration">
                      <Clock3 size={13} />
                      {service.estimatedDuration}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="service-management__empty">
            <WashingMachine size={30} />
            <strong>No services found</strong>
            <span>
              Try changing your search or filter criteria.
            </span>
          </div>
        )}
      </section>

      {/* Add / Edit Service Modal */}
      {isFormOpen && (
        <div
          className="service-management__modal-overlay"
          onClick={closeForm}
        >
          <section
            className="service-management__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="service-management__modal-header">
              <div>
                <span className="service-management__eyebrow">
                  SERVICE CATALOG
                </span>

                <h3 id="service-modal-title">
                  {editingServiceId ? "Edit Service" : "Add New Service"}
                </h3>

                <p>Enter the service details below.</p>
              </div>

              <button
                type="button"
                className="service-management__modal-close"
                onClick={closeForm}
                aria-label="Close modal"
              >
                <X size={19} />
              </button>
            </div>

            <form
              className="service-management__form"
              onSubmit={handleSubmit}
            >
              <label>
                Service Name
                <input
                  type="text"
                  value={formData.name}
                  onChange={(event) => {
                    setFormData({
                      ...formData,
                      name: event.target.value,
                    });
                    setFormError("");
                  }}
                  placeholder="e.g. Regular Wash & Fold"
                  maxLength={80}
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  value={formData.description}
                  onChange={(event) => {
                    setFormData({
                      ...formData,
                      description: event.target.value,
                    });
                    setFormError("");
                  }}
                  placeholder="Describe the laundry service..."
                  rows={3}
                  maxLength={300}
                  required
                />
              </label>

              <div className="service-management__form-row">
                <label>
                  Category
                  <select
                    value={formData.category}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        category: event.target.value as ServiceCategory,
                      })
                    }
                  >
                    {categoryOptions.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Price (₱)
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={formData.price}
                    onChange={(event) => {
                      setFormData({
                        ...formData,
                        price: event.target.value,
                      });
                      setFormError("");
                    }}
                    placeholder="e.g. 65"
                    required
                  />
                </label>
              </div>

              <div className="service-management__form-row">
                <label>
                  Pricing Unit
                  <select
                    value={formData.unit}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        unit: event.target.value,
                      })
                    }
                  >
                    <option value="per kilogram">Per kilogram</option>
                    <option value="per piece">Per piece</option>
                    <option value="per item">Per item</option>
                    <option value="per load">Per load</option>
                    <option value="per service">Per service</option>
                  </select>
                </label>

                <label>
                  Estimated Duration
                  <select
                    value={formData.estimatedDuration}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        estimatedDuration: event.target.value,
                      })
                    }
                  >
                    {durationOptions.map((duration) => (
                      <option key={duration} value={duration}>
                        {duration}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {formError && (
                <p className="service-management__form-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="service-management__form-actions">
                <button
                  type="button"
                  className="service-management__cancel-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="service-management__save-button"
                >
                  <Check size={16} />
                  {editingServiceId ? "Save Changes" : "Create Service"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default ServiceManagementPage;
