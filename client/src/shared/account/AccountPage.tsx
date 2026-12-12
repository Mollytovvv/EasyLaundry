
import { useEffect, useState, type FormEvent } from "react";
import {
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  CalendarDays,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
  Save,
  X,
  KeyRound,
} from "lucide-react";
import axios from "axios";

import { useAuth } from "../../contexts/AuthContext";

import {
  getAccountProfile,
  updateAccountProfile,
  changeAccountPassword,
  type AccountProfile,
} from "../../services/account.service";

import "../../styles/shared/account/AccountPage.css";

function getInitials(fullName: string): string {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function formatDate(date: string): string {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Unavailable";
  }

  return new Intl.DateTimeFormat("en-PH", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Manila",
  }).format(parsedDate);
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      "The request could not be completed. Please try again."
    );
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export default function AccountPage() {
  const { updateUser } = useAuth();

  const [profile, setProfile] = useState<AccountProfile | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        setIsLoading(true);
        setErrorMessage("");

        const response = await getAccountProfile();

        if (!response.success || !response.data?.profile) {
          throw new Error("Unable to retrieve your account information.");
        }

        if (!active) return;

        const account = response.data.profile;

        setProfile(account);
        setFullName(account.fullName);
        setPhone(account.phone || "");
      } catch (error) {
        if (active) {
          setErrorMessage(getErrorMessage(error));
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, []);

  const isAdmin =
    profile?.role.toLowerCase() === "admin" ||
    profile?.role.toLowerCase() === "administrator";

  const canChangePassword = profile?.authProvider === "Local";

  function handleCancelEdit() {
    setFullName(profile?.fullName || "");
    setPhone(profile?.phone || "");
    setIsEditing(false);
    setErrorMessage("");
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!fullName.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage("");
      setSuccessMessage("");

      const response = await updateAccountProfile({
        fullName: fullName.trim(),
        phone: phone.trim() || null,
      });

      if (!response.success || !response.data?.profile) {
        throw new Error("Unable to update your account information.");
      }

      const updatedProfile = response.data.profile;

      setProfile(updatedProfile);
      setFullName(updatedProfile.fullName);
      setPhone(updatedProfile.phone || "");

      updateUser({
        userId: updatedProfile.userId,
        fullName: updatedProfile.fullName,
        email: updatedProfile.email,
        role: updatedProfile.role,
      });

      setIsEditing(false);
      setSuccessMessage("Your account information has been updated.");
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (newPassword.length < 8) {
      setErrorMessage("Your new password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Your new passwords do not match.");
      return;
    }

    try {
      setIsChangingPassword(true);
      setErrorMessage("");
      setSuccessMessage("");

      const response = await changeAccountPassword({
        currentPassword,
        newPassword,
      });

      if (!response.success) {
        throw new Error(
          response.message || "Unable to change your password."
        );
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setSuccessMessage("Your password has been changed successfully.");
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsChangingPassword(false);
    }
  }

  if (isLoading) {
    return (
      <div className="profile-page">
        <div className="profile-details-card">
          Loading your account information...
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="profile-page">
        <div className="profile-details-card">
          <div className="profile-error-message">
            <AlertCircle size={17} />
            <span>{errorMessage || "Unable to load your account."}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-page__heading">
        <div>
          <span className="profile-page__eyebrow">
            ACCOUNT MANAGEMENT
          </span>

          <h2>My Account</h2>

          <p>
            Manage your personal information and account security.
          </p>
        </div>

        {!isEditing && (
          <div className="profile-heading-actions">
            <button
              type="button"
              className="profile-edit-button"
              onClick={() => {
                setSuccessMessage("");
                setErrorMessage("");
                setIsEditing(true);
              }}
            >
              <UserRound size={14} />
              Edit Profile
            </button>
          </div>
        )}
      </div>

      {successMessage && (
        <div className="profile-success-message">
          <CheckCircle2 size={17} />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="profile-error-message">
          <AlertCircle size={17} />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="profile-layout">
        <aside className="profile-sidebar">
          <div className="profile-card">
            <div className="profile-avatar">
              <span>{getInitials(profile.fullName)}</span>
            </div>

            <h3>{profile.fullName}</h3>

            <p>{profile.email}</p>

            <div className="profile-account-badge">
              <ShieldCheck size={13} />
              {isAdmin ? "Administrator Account" : "Customer Account"}
            </div>

            <div className="profile-card-divider" />

            <div className="profile-card-info">
              <span>
                <CalendarDays size={13} />
                Member Since
              </span>

              <strong>{formatDate(profile.createdAt)}</strong>
            </div>

            <div className="profile-card-info">
              <span>
                <ShieldCheck size={13} />
                Account Status
              </span>

              <strong className="profile-active-status">
                {profile.accountStatus}
              </strong>
            </div>

            <div className="profile-card-info">
              <span>
                <Mail size={13} />
                Email Verification
              </span>

              <strong
                className={
                  profile.isEmailVerified
                    ? "profile-active-status"
                    : ""
                }
              >
                {profile.isEmailVerified ? "Verified" : "Unverified"}
              </strong>
            </div>
          </div>

          <div className="profile-security-card">
            <div className="profile-security-card__icon">
              <LockKeyhole size={19} />
            </div>

            <h3>Account Security</h3>

            <p>
              {canChangePassword
                ? "Keep your account secure by using a strong and unique password."
                : "Your account is connected through Google. Manage your password through your Google account."}
            </p>

            <button
              type="button"
              onClick={() => {
                document
                  .getElementById("account-password-section")
                  ?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
              }}
              disabled={!canChangePassword}
            >
              {canChangePassword
                ? "Manage Password"
                : "Google Sign-In Enabled"}
            </button>
          </div>
        </aside>

        <main className="profile-main">
          <section className="profile-details-card">
            <div className="profile-section-heading">
              <div className="profile-section-icon">
                <UserRound size={18} />
              </div>

              <div>
                <h3>Personal Information</h3>
                <p>
                  Your basic account information and contact details.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile}>
              <div className="profile-form-grid">
                <div className="profile-field profile-field--full">
                  <label htmlFor="account-full-name">
                    Full Name
                  </label>

                  <div className="profile-input-icon">
                    <UserRound size={15} />

                    <input
                      id="account-full-name"
                      type="text"
                      value={fullName}
                      onChange={(event) =>
                        setFullName(event.target.value)
                      }
                      placeholder="Enter your full name"
                      disabled={!isEditing || isSaving}
                      maxLength={150}
                      required
                    />
                  </div>
                </div>

                <div className="profile-field profile-field--full">
                  <label htmlFor="account-email">
                    Email Address
                  </label>

                  <div className="profile-input-icon">
                    <Mail size={15} />

                    <input
                      id="account-email"
                      type="email"
                      value={profile.email}
                      disabled
                    />
                  </div>
                </div>

                <div className="profile-field profile-field--full">
                  <label htmlFor="account-phone">
                    Phone Number
                  </label>

                  <div className="profile-input-icon">
                    <Phone size={15} />

                    <input
                      id="account-phone"
                      type="tel"
                      value={phone}
                      onChange={(event) =>
                        setPhone(event.target.value)
                      }
                      placeholder="Enter your phone number"
                      disabled={!isEditing || isSaving}
                      maxLength={20}
                    />
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="profile-form-footer">
                  <span>
                    <ShieldCheck size={14} />
                    Your email address cannot be changed here.
                  </span>

                  <div className="profile-heading-actions">
                    <button
                      type="button"
                      className="profile-cancel-button"
                      onClick={handleCancelEdit}
                      disabled={isSaving}
                    >
                      <X size={14} />
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="profile-save-button"
                      disabled={isSaving}
                    >
                      <Save size={14} />
                      {isSaving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </section>

          {canChangePassword && (
            <section
              className="profile-details-card profile-password-card"
              id="account-password-section"
            >
              <div className="profile-section-heading">
                <div className="profile-section-icon">
                  <KeyRound size={18} />
                </div>

                <div>
                  <h3>Change Password</h3>
                  <p>
                    Verify your current password before creating a new one.
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleChangePassword}
                className="profile-password-fields"
              >
                <div className="profile-field">
                  <label htmlFor="account-current-password">
                    Current Password
                  </label>

                  <input
                    id="account-current-password"
                    type="password"
                    value={currentPassword}
                    onChange={(event) =>
                      setCurrentPassword(event.target.value)
                    }
                    placeholder="Enter current password"
                    autoComplete="current-password"
                    required
                    maxLength={72}
                    disabled={isChangingPassword}
                  />
                </div>

                <div className="profile-field">
                  <label htmlFor="account-new-password">
                    New Password
                  </label>

                  <input
                    id="account-new-password"
                    type="password"
                    value={newPassword}
                    onChange={(event) =>
                      setNewPassword(event.target.value)
                    }
                    placeholder="Enter new password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={72}
                    required
                    disabled={isChangingPassword}
                  />
                </div>

                <div className="profile-field">
                  <label htmlFor="account-confirm-password">
                    Confirm New Password
                  </label>

                  <input
                    id="account-confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={72}
                    required
                    disabled={isChangingPassword}
                  />
                </div>

                <div className="profile-form-footer">
                  <span>
                    <ShieldCheck size={14} />
                    Use at least 8 characters.
                  </span>

                  <button
                    type="submit"
                    className="profile-save-button"
                    disabled={isChangingPassword}
                  >
                    <LockKeyhole size={14} />
                    {isChangingPassword
                      ? "Updating..."
                      : "Update Password"}
                  </button>
                </div>
              </form>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
