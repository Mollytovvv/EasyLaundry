
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import AuthLayout from "../layouts/AuthLayout";
import Button from "../shared/components/Button";
import Input from "../shared/components/Input";
import { resetPassword } from "../services/auth.service";
import { ROUTES } from "../utils/constants";
import "../styles/user/ResetPasswordPage.css";

type ResetStatus = "form" | "success" | "invalid";

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [status, setStatus] = useState<ResetStatus>(
    /^[a-fA-F0-9]{64}$/.test(token) ? "form" : "invalid"
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function getErrorMessage(error: unknown): string {
    const apiError = error as {
      response?: {
        data?: {
          message?: string;
        };
      };
    };

    return (
      apiError.response?.data?.message ||
      "Unable to reset your password. Your link may be invalid or expired."
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");

    if (!token || !/^[a-fA-F0-9]{64}$/.test(token)) {
      setStatus("invalid");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Your password must contain at least 8 characters.");
      return;
    }

    if (password.length > 72) {
      setErrorMessage("Your password cannot exceed 72 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Your passwords do not match.");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await resetPassword({
        token,
        password,
      });

      if (!response.success) {
        setErrorMessage(
          response.message || "Unable to reset your password."
        );
        return;
      }

      setStatus("success");
      setPassword("");
      setConfirmPassword("");
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title={
        status === "success"
          ? "Password updated"
          : status === "invalid"
            ? "Invalid reset link"
            : "Create a new password"
      }
      description={
        status === "success"
          ? "Your EasyLaundry account password has been successfully updated."
          : status === "invalid"
            ? "This password reset link is missing or invalid."
            : "Choose a strong password to secure your EasyLaundry account."
      }
      footer={
        <>
          Remember your password?{" "}
          <Link to={ROUTES.LOGIN}>Sign in</Link>
        </>
      }
    >
      {status === "success" ? (
        <div className="reset-password__success">
          <div className="reset-password__success-icon">
            <CheckCircle2 size={32} />
          </div>

          <h3>Password successfully changed!</h3>

          <p>
            You can now sign in using your new password.
            Your previous password will no longer work.
          </p>

          <Button
            type="button"
            fullWidth
            onClick={() => navigate(ROUTES.LOGIN, { replace: true })}
          >
            Continue to Sign In
            <ArrowRight size={17} />
          </Button>
        </div>
      ) : status === "invalid" ? (
        <div className="reset-password__invalid">
          <div className="reset-password__invalid-icon">
            <AlertCircle size={32} />
          </div>

          <h3>Reset link unavailable</h3>

          <p>
            Your password reset link is missing or malformed.
            Request a new password reset link to continue.
          </p>

          <Button
            type="button"
            fullWidth
            onClick={() => navigate(ROUTES.FORGOT_PASSWORD)}
          >
            Request a New Link
            <ArrowRight size={17} />
          </Button>

          <Link
            to={ROUTES.LOGIN}
            className="reset-password__back-link"
          >
            <ArrowLeft size={15} />
            Back to Sign In
          </Link>
        </div>
      ) : (
        <form
          className="reset-password__form"
          onSubmit={handleSubmit}
        >
          <div className="reset-password__password-field">
            <Input
              label="New Password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your new password"
              autoComplete="new-password"
              icon={<LockKeyhole size={17} />}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              maxLength={72}
              required
            />

            <button
              type="button"
              className="reset-password__password-toggle"
              onClick={() =>
                setShowPassword((previous) => !previous)
              }
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          <div className="reset-password__password-field">
            <Input
              label="Confirm New Password"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm your new password"
              autoComplete="new-password"
              icon={<LockKeyhole size={17} />}
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              maxLength={72}
              required
            />

            <button
              type="button"
              className="reset-password__password-toggle"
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

          <div className="reset-password__requirements">
            <ShieldCheck size={16} />
            <span>
              Your password must contain between 8 and 72 characters.
            </span>
          </div>

          {errorMessage && (
            <div className="reset-password__error" role="alert">
              <AlertCircle size={16} />
              <span>{errorMessage}</span>
            </div>
          )}

          <Button
            type="submit"
            fullWidth
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Updating Password...
              </>
            ) : (
              <>
                Reset Password
                <ArrowRight size={17} />
              </>
            )}
          </Button>

          <Link
            to={ROUTES.LOGIN}
            className="reset-password__back-link"
          >
            <ArrowLeft size={15} />
            Back to Sign In
          </Link>
        </form>
      )}
    </AuthLayout>
  );
}

export default ResetPasswordPage;
