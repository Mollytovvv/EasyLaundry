
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import {
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import AuthLayout from "../layouts/AuthLayout";
import Button from "../shared/components/Button";
import Input from "../shared/components/Input";
import {
  registerUser,
  registerWithGoogle,
} from "../services/auth.service";
import { useAuth } from "../contexts/AuthContext";
import { ROUTES } from "../utils/constants";
import "../styles/user/RegisterPage.css";
function getDashboardRoute(role: string): string | null {
  switch (role.toLowerCase()) {
    case "admin":
      return ROUTES.ADMIN_DASHBOARD;

    case "staff":
      return ROUTES.STAFF_DASHBOARD;

    case "customer":
      return ROUTES.CUSTOMER_DASHBOARD;

    default:
      return null;
  }
}

function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);

    const fullName = String(formData.get("fullName") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(
      formData.get("confirmPassword") ?? ""
    );

    if (password !== confirmPassword) {
      setErrorMessage("Your passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Your password must contain at least 8 characters.");
      return;
    }

    if (!acceptedTerms) {
      setErrorMessage("Please accept the Terms and Conditions to continue.");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await registerUser({
        fullName,
        email,
        password,
        phone,
      });

      if (!response.success) {
        setErrorMessage(response.message || "Registration failed.");
        return;
      }

      navigate(ROUTES.VERIFY_EMAIL, {
        state: {
          email,
          fullName,
          phone,
        },
      });
    } catch (error: unknown) {
      const apiError = error as {
        response?: {
          data?: {
            message?: string;
          };
        };
      };

      setErrorMessage(
        apiError.response?.data?.message ||
          "Unable to create your account. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSuccess(
    credentialResponse: CredentialResponse
  ) {
    setErrorMessage("");

    if (!acceptedTerms) {
      setErrorMessage(
        "Please accept the Terms and Conditions before continuing with Google."
      );
      return;
    }

    if (!credentialResponse.credential) {
      setErrorMessage(
        "Google authentication did not return a valid credential."
      );
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await registerWithGoogle({
        credential: credentialResponse.credential,
      });

      if (!response.success || !response.data) {
        setErrorMessage(
          response.message || "Unable to create your account with Google."
        );
        return;
      }

      const { accessToken, user } = response.data;
      const destination = getDashboardRoute(user.role);

      if (!destination) {
        setErrorMessage("Your account has an unsupported role.");
        return;
      }

      login(user, accessToken, true);

      navigate(destination, { replace: true });
    } catch (error: unknown) {
      const apiError = error as {
        response?: {
          data?: {
            message?: string;
          };
        };
      };

      setErrorMessage(
        apiError.response?.data?.message ||
          "Google sign-up failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Create an account"
      description="Sign up to book laundry services and manage your orders with ease."
      footer={
        <>
          Already have an account?{" "}
          <Link to={ROUTES.LOGIN}>Sign in</Link>
        </>
      }
    >
      <form className="register-form" onSubmit={handleSubmit}>
        <Input
          label="Full Name"
          name="fullName"
          type="text"
          placeholder="Enter your full name"
          autoComplete="name"
          icon={<UserRound size={17} />}
          required
        />

        <Input
          label="Email Address"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          icon={<Mail size={17} />}
          required
        />

        <Input
          label="Mobile Number"
          name="phone"
          type="tel"
          placeholder="09XX XXX XXXX"
          autoComplete="tel"
          icon={<Phone size={17} />}
          required
        />

        <div className="register-form__password">
          <Input
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Create a password"
            autoComplete="new-password"
            icon={<LockKeyhole size={17} />}
            required
          />

          <button
            type="button"
            className="register-form__password-toggle"
            onClick={() => setShowPassword((previous) => !previous)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>

        <div className="register-form__password">
          <Input
            label="Confirm Password"
            name="confirmPassword"
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm your password"
            autoComplete="new-password"
            icon={<LockKeyhole size={17} />}
            required
          />

          <button
            type="button"
            className="register-form__password-toggle"
            onClick={() =>
              setShowConfirmPassword((previous) => !previous)
            }
            aria-label={
              showConfirmPassword ? "Hide password" : "Show password"
            }
          >
            {showConfirmPassword ? (
              <EyeOff size={17} />
            ) : (
              <Eye size={17} />
            )}
          </button>
        </div>

        {errorMessage && (
          <p className="register-form__error" role="alert">
            {errorMessage}
          </p>
        )}

        <label className="register-form__terms">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(event) => setAcceptedTerms(event.target.checked)}
            required
          />
          <span>
            I agree to the <a href="#terms">Terms and Conditions</a> and{" "}
            <a href="#privacy">Privacy Policy</a>.
          </span>
        </label>

        <Button
          type="submit"
          fullWidth
          disabled={!acceptedTerms || isSubmitting}
        >
          {isSubmitting ? "Creating Account..." : "Create Account"}
          {!isSubmitting && <ArrowRight size={17} />}
        </Button>

        <div className="register-form__divider">
          <span>OR CONTINUE WITH</span>
        </div>

        <div
          className="register-form__google-button"
          style={{
            pointerEvents:
              !acceptedTerms || isSubmitting ? "none" : "auto",
            opacity: !acceptedTerms || isSubmitting ? 0.6 : 1,
          }}
        >
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => {
              setErrorMessage(
                "Google sign-up was unsuccessful. Please try again."
              );
            }}
            theme="outline"
            size="large"
            text="continue_with"
            shape="rectangular"
            width="100%"
          />
        </div>

        <div className="register-form__security">
          <ShieldCheck size={16} />
          <span>
            Your personal information is protected by EasyLaundry.
          </span>
        </div>
      </form>
    </AuthLayout>
  );
}

export default RegisterPage;
