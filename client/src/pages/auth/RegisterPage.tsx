
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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

import AuthLayout from "../../layouts/AuthLayout";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { ROUTES } from "../../utils/constants";
import "./RegisterPage.css";

function RegisterPage() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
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

    // Actual account creation and email delivery will be
    // handled by the backend integration later.

    navigate(ROUTES.VERIFY_EMAIL, {
      state: {
        email,
        fullName,
        phone,
      },
    });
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

        <Button type="submit" fullWidth disabled={!acceptedTerms}>
          Create Account
          <ArrowRight size={17} />
        </Button>

        <div className="register-form__divider">
          <span>OR CONTINUE WITH</span>
        </div>

        <button
          type="button"
          className="register-form__google-button"
          disabled
          aria-label="Google Sign-In will be available soon"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.93c-.58 2.96-2.26 5.48-4.72 7.18l7.24 5.62c4.22-3.89 6.53-9.62 6.53-17.27Z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.94 23.94 0 0 0 0 21.56l7.98-6.19Z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.47 0 11.92-2.13 15.89-6.18l-7.24-5.62c-2.01 1.35-4.59 2.15-8.65 2.15-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
            />
          </svg>
          Continue with Google
        </button>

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
