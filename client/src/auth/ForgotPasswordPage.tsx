
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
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
import { forgotPassword } from "../services/auth.service";
import { ROUTES } from "../utils/constants";
import "../styles/user/ForgotPasswordPage.css";

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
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
      "Unable to process your request. Please try again."
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");

    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    try {
      setIsSubmitting(true);

      await forgotPassword(normalizedEmail);

      setEmail(normalizedEmail);
      setSubmitted(true);
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title={submitted ? "Check your inbox" : "Forgot password?"}
      description={
        submitted
          ? "Follow the instructions sent to your email address."
          : "Enter your registered email address and we'll send you a password reset link."
      }
      footer={
        <>
          Remember your password?{" "}
          <Link to={ROUTES.LOGIN}>Sign in</Link>
        </>
      }
    >
      {submitted ? (
        <div className="forgot-password__success">
          <div className="forgot-password__success-icon">
            <CheckCircle2 size={32} />
          </div>

          <h3>Check your email</h3>

          <p>
            If an eligible EasyLaundry account exists for{" "}
            <strong>{email}</strong>, password reset instructions
            will be sent to that address.
          </p>

          <p>
            Please check your inbox and spam folder. The reset
            link expires after one hour.
          </p>

          <Button
            type="button"
            fullWidth
            onClick={() => {
              setSubmitted(false);
              setErrorMessage("");
            }}
          >
            Try another email
          </Button>

          <Link
            to={ROUTES.LOGIN}
            className="forgot-password__back-link"
          >
            <ArrowLeft size={15} />
            Back to Sign In
          </Link>
        </div>
      ) : (
        <form
          className="forgot-password__form"
          onSubmit={handleSubmit}
        >
          <Input
            label="Email Address"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            icon={<Mail size={17} />}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            maxLength={254}
          />

          {errorMessage && (
            <div className="forgot-password__error" role="alert">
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
                Sending Instructions...
              </>
            ) : (
              <>
                Send Reset Link
                <ArrowRight size={17} />
              </>
            )}
          </Button>

          <div className="forgot-password__security">
            <ShieldCheck size={16} />
            <span>
              Your account information is protected by EasyLaundry.
            </span>
          </div>

          <Link
            to={ROUTES.LOGIN}
            className="forgot-password__back-link"
          >
            <ArrowLeft size={15} />
            Back to Sign In
          </Link>
        </form>
      )}
    </AuthLayout>
  );
}

export default ForgotPasswordPage;
