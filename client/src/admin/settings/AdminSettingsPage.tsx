
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  Building2,
  Mail,
  Phone,
  MapPin,
  UserRound,
  ShieldCheck,
  Save,
  LoaderCircle,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";

import SuccessModal from "../../shared/components/SuccessModal";

import {
  getBusinessSettings,
  updateBusinessSettings,
  type BusinessSettings,
  type UpdateBusinessSettingsInput,
} from "../../services/admin-settings.service";

import "../../styles/admin/AdminSettingsPage.css";

const initialForm: UpdateBusinessSettingsInput = {
  businessName: "",
  businessEmail: "",
  businessPhone: "",
  businessAddress: "",
};

function getErrorMessage(error: unknown): string {
  const responseMessage = (
    error as {
      response?: {
        data?: {
          message?: string;
        };
      };
    }
  )?.response?.data?.message;

  if (responseMessage) {
    return responseMessage;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

function formatUpdatedAt(value: string): string {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Manila",
  }).format(date);
}

function AdminSettingsPage() {
  const { user } = useAuth();

  const [form, setForm] =
    useState<UpdateBusinessSettingsInput>(initialForm);

  const [settings, setSettings] =
    useState<BusinessSettings | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await getBusinessSettings();

      setSettings(data);

      setForm({
        businessName: data.businessName,
        businessEmail: data.businessEmail,
        businessPhone: data.businessPhone,
        businessAddress: data.businessAddress,
      });
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  function handleChange(
    field: keyof UpdateBusinessSettingsInput,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrorMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSaving(true);
    setErrorMessage("");

    try {
      const updated = await updateBusinessSettings({
        businessName: form.businessName.trim(),
        businessEmail: form.businessEmail.trim(),
        businessPhone: form.businessPhone.trim(),
        businessAddress: form.businessAddress.trim(),
      });

      setSettings(updated);

      setForm({
        businessName: updated.businessName,
        businessEmail: updated.businessEmail,
        businessPhone: updated.businessPhone,
        businessAddress: updated.businessAddress,
      });

      setShowSuccessModal(true);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  const hasChanges =
    settings !== null &&
    (
      form.businessName !== settings.businessName ||
      form.businessEmail !== settings.businessEmail ||
      form.businessPhone !== settings.businessPhone ||
      form.businessAddress !== settings.businessAddress
    );

  return (
    <div className="admin-settings">
      <SuccessModal
        open={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="Settings Updated Successfully!"
        description="Your EasyLaundry business information has been saved successfully."
        buttonText="Continue"
        details={
          <div className="admin-settings__success-details">
            <div>
              <span>Business Name</span>
              <strong>{settings?.businessName || "Unavailable"}</strong>
            </div>

            <div>
              <span>Business Email</span>
              <strong>{settings?.businessEmail || "Unavailable"}</strong>
            </div>

            <div>
              <span>Last Updated</span>
              <strong>
                {settings?.updatedAt
                  ? formatUpdatedAt(settings.updatedAt)
                  : "Just now"}
              </strong>
            </div>
          </div>
        }
      />

      <div className="admin-settings__header">
        <div>
          <span className="admin-settings__eyebrow">
            ADMINISTRATION
          </span>

          <h1>Settings</h1>

          <p>
            Manage your administrator account and EasyLaundry
            business information.
          </p>
        </div>

        <button
          type="button"
          className="admin-settings__refresh"
          onClick={() => void loadSettings()}
          disabled={isLoading || isSaving}
        >
          <RefreshCw
            size={16}
            className={isLoading ? "admin-settings__spinning" : ""}
          />
          <span>Refresh</span>
        </button>
      </div>

      {errorMessage && (
        <div className="admin-settings__alert admin-settings__alert--error">
          <AlertCircle size={18} />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="admin-settings__content">
        {/* Administrator Account */}
        <section className="admin-settings__card">
          <div className="admin-settings__card-header">
            <div className="admin-settings__card-icon">
              <UserRound size={20} />
            </div>

            <div>
              <h2>Administrator Account</h2>
              <p>Your currently authenticated administrator profile.</p>
            </div>

            <span className="admin-settings__readonly">
              <ShieldCheck size={13} />
              Read only
            </span>
          </div>

          <div className="admin-settings__account">
            <div className="admin-settings__avatar">
              {user?.fullName?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div className="admin-settings__account-info">
              <strong>{user?.fullName || "Administrator"}</strong>
              <span>{user?.email || "No email available"}</span>
            </div>

            <span className="admin-settings__role">
              {user?.role || "Admin"}
            </span>
          </div>

          <div className="admin-settings__account-note">
            <ShieldCheck size={16} />
            <p>
              These details come from your authenticated account.
              Business contact information can be updated separately
              below.
            </p>
          </div>
        </section>

        {/* Business Information */}
        <section className="admin-settings__card">
          <div className="admin-settings__card-header">
            <div className="admin-settings__card-icon">
              <Building2 size={20} />
            </div>

            <div>
              <h2>Business Information</h2>
              <p>
                Update the official contact details of EasyLaundry.
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="admin-settings__loading">
              <LoaderCircle
                size={25}
                className="admin-settings__spinning"
              />
              <span>Loading business information...</span>
            </div>
          ) : (
            <form
              className="admin-settings__form"
              onSubmit={handleSubmit}
            >
              <div className="admin-settings__field">
                <label htmlFor="businessName">
                  Business Name
                </label>

                <div className="admin-settings__input-wrapper">
                  <Building2 size={17} />

                  <input
                    id="businessName"
                    type="text"
                    value={form.businessName}
                    onChange={(event) =>
                      handleChange("businessName", event.target.value)
                    }
                    placeholder="Enter business name"
                    maxLength={150}
                    required
                    disabled={isSaving}
                  />
                </div>
              </div>

              <div className="admin-settings__field">
                <label htmlFor="businessEmail">
                  Business Email
                </label>

                <div className="admin-settings__input-wrapper">
                  <Mail size={17} />

                  <input
                    id="businessEmail"
                    type="email"
                    value={form.businessEmail}
                    onChange={(event) =>
                      handleChange("businessEmail", event.target.value)
                    }
                    placeholder="business@example.com"
                    maxLength={254}
                    required
                    disabled={isSaving}
                  />
                </div>

                <span className="admin-settings__hint">
                  Official email address for business inquiries.
                </span>
              </div>

              <div className="admin-settings__field">
                <label htmlFor="businessPhone">
                  Business Phone
                </label>

                <div className="admin-settings__input-wrapper">
                  <Phone size={17} />

                  <input
                    id="businessPhone"
                    type="tel"
                    value={form.businessPhone}
                    onChange={(event) =>
                      handleChange("businessPhone", event.target.value)
                    }
                    placeholder="Enter business phone number"
                    maxLength={20}
                    disabled={isSaving}
                  />
                </div>
              </div>

              <div className="admin-settings__field">
                <label htmlFor="businessAddress">
                  Business Address
                </label>

                <div className="admin-settings__input-wrapper admin-settings__input-wrapper--textarea">
                  <MapPin size={17} />

                  <textarea
                    id="businessAddress"
                    value={form.businessAddress}
                    onChange={(event) =>
                      handleChange("businessAddress", event.target.value)
                    }
                    placeholder="Enter your business address"
                    maxLength={500}
                    rows={3}
                    disabled={isSaving}
                  />
                </div>
              </div>

              <div className="admin-settings__form-footer">
                <div className="admin-settings__updated">
                  {settings?.updatedAt ? (
                    <>
                      <span>Last updated</span>
                      <strong>
                        {formatUpdatedAt(settings.updatedAt)}
                      </strong>
                    </>
                  ) : (
                    <span>Business settings loaded</span>
                  )}
                </div>

                <button
                  type="submit"
                  className="admin-settings__save"
                  disabled={isSaving || !hasChanges}
                >
                  {isSaving ? (
                    <>
                      <LoaderCircle
                        size={16}
                        className="admin-settings__spinning"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

export default AdminSettingsPage;
