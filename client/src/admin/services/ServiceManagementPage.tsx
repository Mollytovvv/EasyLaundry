
import { useEffect, useMemo, useState } from "react";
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

import {
  getServices,
  createService,
  updateService,
  updateServiceStatus,
  deactivateService,
  type LaundryService as ApiLaundryService,
  type ServiceInput,
} from "../../services/services.service";
import "../../styles/admin/ServiceManagementPage.css";
type ServiceCategory = "Wash & Fold" | "Wash & Iron" | "Dry Cleaning";
type ServiceStatus = "Active" | "Inactive";

type LaundryService = {
  id: string;
  serviceId: number;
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

function mapApiService(service: ApiLaundryService): LaundryService {
  return {
    id: `SRV-${String(service.serviceId).padStart(3, "0")}`,
    serviceId: service.serviceId,
    name: service.name,
    description: service.description ?? "",
    category: service.category as ServiceCategory,
    price: Number(service.price),
    unit: service.unit,
    estimatedDuration: service.estimatedDuration,
    status: service.isActive ? "Active" : "Inactive",
  };
}

function ServiceManagementPage() {
  const [services, setServices] = useState<LaundryService[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [selectedStatus, setSelectedStatus] = useState("All Statuses");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<number | null>(
    null
  );
  const [formData, setFormData] = useState<ServiceFormData>(emptyForm);
  const [formError, setFormError] = useState("");
  const [openActionId, setOpenActionId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pageError, setPageError] = useState("");

  const loadServices = async () => {
    try {
      setPageError("");
      const data = await getServices();
      setServices(data.map(mapApiService));
    } catch (error: any) {
      console.error("Failed to load services:", error);
      setPageError(
        error.response?.data?.message ||
          "Unable to load services. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadServices();
  }, []);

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
    setEditingServiceId(service.serviceId);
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
    if (isSubmitting) return;

    setIsFormOpen(false);
    setEditingServiceId(null);
    setFormData(emptyForm);
    setFormError("");
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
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
        service.serviceId !== editingServiceId
    );

    if (duplicateName) {
      setFormError("A service with this name already exists.");
      return;
    }

    const input: ServiceInput = {
      name,
      description,
      category: formData.category,
      price,
      unit: formData.unit,
      estimatedDuration: formData.estimatedDuration,
    };

    try {
      setIsSubmitting(true);
      setFormError("");

      if (editingServiceId !== null) {
        await updateService(editingServiceId, input);
      } else {
        await createService(input);
      }

      await loadServices();
      setIsFormOpen(false);
      setEditingServiceId(null);
      setFormData(emptyForm);
    } catch (error: any) {
      console.error("Failed to save service:", error);

      setFormError(
        error.response?.data?.message ||
          "Unable to save the service. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (service: LaundryService) => {
    try {
      setOpenActionId(null);

      await updateServiceStatus(
        service.serviceId,
        service.status !== "Active"
      );

      await loadServices();
    } catch (error: any) {
      console.error("Failed to update service status:", error);

      setPageError(
        error.response?.data?.message ||
          "Unable to update the service status."
      );
    }
  };

  const handleDelete = async (service: LaundryService) => {
    const confirmed = window.confirm(
      `Deactivate "${service.name}"? It will no longer be available to customers, but existing order records will be preserved.`
    );

    if (!confirmed) return;

    try {
      setOpenActionId(null);

      await deactivateService(service.serviceId);
      await loadServices();
    } catch (error: any) {
      console.error("Failed to deactivate service:", error);

      setPageError(
        error.response?.data?.message ||
          "Unable to deactivate this service."
      );
    }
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

        {/* API Error */}
        {pageError && (
          <p className="service-management__form-error" role="alert">
            {pageError}
          </p>
        )}

        {/* Service Cards */}
        {isLoading ? (
          <div className="service-management__empty">
            <WashingMachine size={30} />
            <strong>Loading services...</strong>
            <span>Please wait while we retrieve your service catalog.</span>
          </div>
        ) : filteredServices.length > 0 ? (
          <div className="service-management__grid">
            {filteredServices.map((service) => {
              const Icon =
                serviceIcons[service.category] ?? WashingMachine;

              return (
                <article
                  className="service-management__card"
                  key={service.serviceId}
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
                              onClick={() => handleStatusChange(service)}
                            >
                              {service.status === "Active"
                                ? "Deactivate service"
                                : "Activate service"}
                            </button>

                            {service.status === "Active" && (
                              <button
                                type="button"
                                className="service-management__delete-action"
                                onClick={() => handleDelete(service)}
                              >
                                <Trash2 size={14} />
                                Deactivate service
                              </button>
                            )}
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
                        ₱
                        {service.price.toLocaleString("en-PH", {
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
                  {editingServiceId !== null
                    ? "Edit Service"
                    : "Add New Service"}
                </h3>

                <p>Enter the service details below.</p>
              </div>

              <button
                type="button"
                className="service-management__modal-close"
                onClick={closeForm}
                aria-label="Close modal"
                disabled={isSubmitting}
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
                  maxLength={120}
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
                  maxLength={500}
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
                  disabled={isSubmitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="service-management__save-button"
                  disabled={isSubmitting}
                >
                  <Check size={16} />
                  {isSubmitting
                    ? "Saving..."
                    : editingServiceId !== null
                      ? "Save Changes"
                      : "Create Service"}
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
