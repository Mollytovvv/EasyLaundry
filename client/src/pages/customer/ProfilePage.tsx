
import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  ShieldCheck,
  Pencil,
  Save,
  X,
  LockKeyhole,
  Camera,
  CheckCircle2,
  Clock3,
} from "lucide-react";
import "./ProfilePage.css";

type ProfileData = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
};

const initialProfile: ProfileData = {
  firstName: "Ralph",
  lastName: "Molina",
  email: "ralph.molina@example.com",
  phone: "+63 912 345 6789",
  address: "123 Sample Street",
  city: "Makati City",
  province: "Metro Manila",
  postalCode: "1200",
};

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
    y: 16,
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

function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData>(initialProfile);
  const [savedProfile, setSavedProfile] = useState<ProfileData>(initialProfile);
  const [editMode, setEditMode] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [savedMessage, setSavedMessage] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const fullName = `${profile.firstName} ${profile.lastName}`;
  const initials = `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`;

  const handleProfileChange = (
    field: keyof ProfileData,
    value: string
  ) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSavedMessage(false);
  };

  const handleProfileSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavedProfile(profile);
    setEditMode(false);
    setSavedMessage(true);
  };

  const handlePasswordSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (passwordData.newPassword.length < 8) {
      alert("Your new password must contain at least 8 characters.");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("Your new passwords do not match.");
      return;
    }

    alert(
      "Password change is a frontend demonstration. Backend integration is still pending."
    );

    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

    setShowPasswordForm(false);
  };

  const cancelEditing = () => {
    setProfile(savedProfile);
    setEditMode(false);
    setSavedMessage(false);
  };

  return (
    <motion.div
      className="profile-page"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div
        className="profile-page__heading"
        variants={itemVariants}
      >
        <div>
          <span className="profile-page__eyebrow">
            ACCOUNT SETTINGS
          </span>
          <h2>My Profile</h2>
          <p>
            Manage your personal information and account preferences.
          </p>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {!editMode ? (
            <motion.button
              key="edit"
              type="button"
              className="profile-edit-button"
              onClick={() => {
                setEditMode(true);
                setSavedMessage(false);
              }}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
            >
              <Pencil size={15} />
              Edit Profile
            </motion.button>
          ) : (
            <motion.div
              key="editing"
              className="profile-heading-actions"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <motion.button
                type="button"
                className="profile-cancel-button"
                onClick={cancelEditing}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
              >
                <X size={15} />
                Cancel
              </motion.button>

              <motion.button
                type="submit"
                form="profile-form"
                className="profile-save-button"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
              >
                <Save size={15} />
                Save Changes
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {savedMessage && (
          <motion.div
            className="profile-success-message"
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            transition={{ duration: 0.25 }}
          >
            <CheckCircle2 size={17} />
            Your profile changes have been saved in this session.
          </motion.div>
        )}
      </AnimatePresence>

      <div className="profile-layout">
        <motion.aside
          className="profile-sidebar"
          variants={containerVariants}
        >
          <motion.section
            className="profile-card"
            variants={itemVariants}
            whileHover={{ y: -3 }}
          >
            <motion.div
              className="profile-avatar"
              initial={{ opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: 0.4,
                type: "spring",
                stiffness: 180,
              }}
            >
              <span>{initials}</span>
              <button
                type="button"
                aria-label="Change profile picture"
                title="Profile picture upload will be available later"
                className="profile-avatar__camera"
              >
                <Camera size={14} />
              </button>
            </motion.div>

            <h3>{fullName}</h3>
            <p>{profile.email}</p>

            <motion.span
              className="profile-account-badge"
              whileHover={{ scale: 1.04 }}
            >
              <CheckCircle2 size={13} />
              Customer Account
            </motion.span>

            <div className="profile-card-divider" />

            <div className="profile-card-info">
              <span>
                <CalendarDays size={15} />
                Member Since
              </span>
              <strong>December 2026</strong>
            </div>

            <div className="profile-card-info">
              <span>
                <ShieldCheck size={15} />
                Account Status
              </span>
              <strong className="profile-active-status">Active</strong>
            </div>
          </motion.section>

          <motion.section
            className="profile-security-card"
            variants={itemVariants}
            whileHover={{ y: -3 }}
          >
            <span className="profile-security-card__icon">
              <LockKeyhole size={19} />
            </span>

            <h3>Account Security</h3>
            <p>
              Keep your account secure by regularly updating your password.
            </p>

            <motion.button
              type="button"
              onClick={() =>
                setShowPasswordForm((previous) => !previous)
              }
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.98 }}
            >
              {showPasswordForm
                ? "Close Password Settings"
                : "Change Password"}
            </motion.button>
          </motion.section>
        </motion.aside>

        <motion.div
          className="profile-main"
          variants={containerVariants}
        >
          <motion.form
            id="profile-form"
            className="profile-details-card"
            onSubmit={handleProfileSubmit}
            variants={itemVariants}
            whileHover={{ y: -2 }}
          >
            <div className="profile-section-heading">
              <motion.div
                className="profile-section-icon"
                whileHover={{ rotate: 5, scale: 1.06 }}
              >
                <UserRound size={18} />
              </motion.div>
              <div>
                <h3>Personal Information</h3>
                <p>Your basic account information.</p>
              </div>
            </div>

            <div className="profile-form-grid">
              <div className="profile-field">
                <label htmlFor="firstName">First Name</label>
                <input
                  id="firstName"
                  type="text"
                  value={profile.firstName}
                  disabled={!editMode}
                  required
                  onChange={(event) =>
                    handleProfileChange("firstName", event.target.value)
                  }
                />
              </div>

              <div className="profile-field">
                <label htmlFor="lastName">Last Name</label>
                <input
                  id="lastName"
                  type="text"
                  value={profile.lastName}
                  disabled={!editMode}
                  required
                  onChange={(event) =>
                    handleProfileChange("lastName", event.target.value)
                  }
                />
              </div>

              <div className="profile-field">
                <label htmlFor="email">Email Address</label>
                <div className="profile-input-icon">
                  <Mail size={16} />
                  <input
                    id="email"
                    type="email"
                    value={profile.email}
                    disabled={!editMode}
                    required
                    onChange={(event) =>
                      handleProfileChange("email", event.target.value)
                    }
                  />
                </div>
              </div>

              <div className="profile-field">
                <label htmlFor="phone">Phone Number</label>
                <div className="profile-input-icon">
                  <Phone size={16} />
                  <input
                    id="phone"
                    type="tel"
                    value={profile.phone}
                    disabled={!editMode}
                    required
                    onChange={(event) =>
                      handleProfileChange("phone", event.target.value)
                    }
                  />
                </div>
              </div>
            </div>

            <div className="profile-section-divider" />

            <div className="profile-section-heading">
              <motion.div
                className="profile-section-icon"
                whileHover={{ rotate: 5, scale: 1.06 }}
              >
                <MapPin size={18} />
              </motion.div>
              <div>
                <h3>Saved Address</h3>
                <p>Your default laundry pickup address.</p>
              </div>
            </div>

            <div className="profile-form-grid">
              <div className="profile-field profile-field--full">
                <label htmlFor="address">Street Address</label>
                <input
                  id="address"
                  type="text"
                  value={profile.address}
                  disabled={!editMode}
                  required
                  onChange={(event) =>
                    handleProfileChange("address", event.target.value)
                  }
                />
              </div>

              <div className="profile-field">
                <label htmlFor="city">City</label>
                <input
                  id="city"
                  type="text"
                  value={profile.city}
                  disabled={!editMode}
                  required
                  onChange={(event) =>
                    handleProfileChange("city", event.target.value)
                  }
                />
              </div>

              <div className="profile-field">
                <label htmlFor="province">Province / Region</label>
                <input
                  id="province"
                  type="text"
                  value={profile.province}
                  disabled={!editMode}
                  required
                  onChange={(event) =>
                    handleProfileChange("province", event.target.value)
                  }
                />
              </div>

              <div className="profile-field">
                <label htmlFor="postalCode">Postal Code</label>
                <input
                  id="postalCode"
                  type="text"
                  value={profile.postalCode}
                  disabled={!editMode}
                  required
                  onChange={(event) =>
                    handleProfileChange("postalCode", event.target.value)
                  }
                />
              </div>
            </div>

            <AnimatePresence>
              {editMode && (
                <motion.div
                  className="profile-form-footer"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.2 }}
                >
                  <span>
                    <Clock3 size={14} />
                    Review your information before saving.
                  </span>

                  <motion.button
                    type="submit"
                    className="profile-save-button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.96 }}
                  >
                    <Save size={15} />
                    Save Changes
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.form>

          <AnimatePresence>
            {showPasswordForm && (
              <motion.form
                className="profile-details-card profile-password-card"
                onSubmit={handlePasswordSubmit}
                initial={{ opacity: 0, height: 0, y: 12 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, y: 12 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
              >
                <div className="profile-section-heading">
                  <div className="profile-section-icon">
                    <LockKeyhole size={18} />
                  </div>
                  <div>
                    <h3>Change Password</h3>
                    <p>Update your account password.</p>
                  </div>
                </div>

                <div className="profile-password-fields">
                  <div className="profile-field">
                    <label htmlFor="currentPassword">
                      Current Password
                    </label>
                    <input
                      id="currentPassword"
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(event) =>
                        setPasswordData((previous) => ({
                          ...previous,
                          currentPassword: event.target.value,
                        }))
                      }
                      required
                    />
                  </div>

                  <div className="profile-field">
                    <label htmlFor="newPassword">New Password</label>
                    <input
                      id="newPassword"
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(event) =>
                        setPasswordData((previous) => ({
                          ...previous,
                          newPassword: event.target.value,
                        }))
                      }
                      minLength={8}
                      required
                    />
                  </div>

                  <div className="profile-field">
                    <label htmlFor="confirmPassword">
                      Confirm New Password
                    </label>
                    <input
                      id="confirmPassword"
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(event) =>
                        setPasswordData((previous) => ({
                          ...previous,
                          confirmPassword: event.target.value,
                        }))
                      }
                      minLength={8}
                      required
                    />
                  </div>
                </div>

                <div className="profile-form-footer">
                  <span>
                    <ShieldCheck size={14} />
                    Use at least 8 characters.
                  </span>

                  <motion.button
                    type="submit"
                    className="profile-save-button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.96 }}
                  >
                    <LockKeyhole size={15} />
                    Update Password
                  </motion.button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default ProfilePage;
