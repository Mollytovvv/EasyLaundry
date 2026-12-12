
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import {
  Mail,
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
  loginUser,
  loginWithGoogle,
} from "../services/auth.service";
import { useAuth } from "../contexts/AuthContext";
import { ROUTES } from "../utils/constants";
import "../styles/user/LoginPage.css";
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

function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated, user } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      const destination = getDashboardRoute(user.role);

      if (destination) {
        navigate(destination, { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    const formData = new FormData(event.currentTarget);

    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    try {
      setIsSubmitting(true);

      const response = await loginUser({ email, password });

      if (!response.success || !response.data) {
        setErrorMessage(response.message || "Unable to sign in.");
        return;
      }

      const { accessToken, user } = response.data;
      const destination = getDashboardRoute(user.role);

      if (!destination) {
        setErrorMessage("Your account has an unsupported role.");
        return;
      }

      login(user, accessToken, rememberMe);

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
          "Unable to sign in. Please check your credentials and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSuccess(
    credentialResponse: CredentialResponse
  ) {
    setErrorMessage("");

    if (!credentialResponse.credential) {
      setErrorMessage("Google authentication did not return a valid credential.");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await loginWithGoogle({
        credential: credentialResponse.credential,
      });

      if (!response.success || !response.data) {
        setErrorMessage(response.message || "Unable to sign in with Google.");
        return;
      }

      const { accessToken, user } = response.data;
      const destination = getDashboardRoute(user.role);

      if (!destination) {
        setErrorMessage("Your account has an unsupported role.");
        return;
      }

      login(user, accessToken, rememberMe);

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
          "Google sign-in failed. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to your EasyLaundry account to continue."
      footer={
        <>
          Don't have an account?{" "}
          <Link to={ROUTES.REGISTER}>Create an account</Link>
        </>
      }
    >
      <form className="login-form" onSubmit={handleSubmit}>
        <Input
          label="Email Address"
          name="email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          icon={<Mail size={17} />}
          required
        />

        <div className="login-form__password">
          <Input
            label="Password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            autoComplete="current-password"
            icon={<LockKeyhole size={17} />}
            required
          />

          <button
            type="button"
            className="login-form__password-toggle"
            onClick={() => setShowPassword((previous) => !previous)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>

        <div className="login-form__options">
          <label className="login-form__remember">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
            />
            <span>Remember me</span>
          </label>

          <Link to={ROUTES.FORGOT_PASSWORD}>
            Forgot password?
          </Link>
        </div>

        {errorMessage && (
          <p className="login-form__error" role="alert">
            {errorMessage}
          </p>
        )}

        <Button type="submit" fullWidth disabled={isSubmitting}>
          {isSubmitting ? "Signing In..." : "Sign In"}
          {!isSubmitting && <ArrowRight size={17} />}
        </Button>

        <div className="login-form__divider">
          <span>OR CONTINUE WITH</span>
        </div>

        <div
          className="login-form__google-button"
          style={{
            pointerEvents: isSubmitting ? "none" : "auto",
            opacity: isSubmitting ? 0.6 : 1,
          }}
        >
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => {
              setErrorMessage("Google sign-in was unsuccessful. Please try again.");
            }}
            theme="outline"
            size="large"
            text="continue_with"
            shape="rectangular"
            width="100%"
          />
        </div>

        <div className="login-form__security">
          <ShieldCheck size={16} />
          <span>
            Your account information is protected by EasyLaundry.
          </span>
        </div>
      </form>
    </AuthLayout>
  );
}

export default LoginPage;
