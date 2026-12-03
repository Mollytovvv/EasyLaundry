
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

import AuthLayout from "../../layouts/AuthLayout";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { ROUTES } from "../../utils/constants";
import "./ForgotPasswordPage.css";

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Password reset email functionality will be connected
    // to the backend later.

    setSubmitted(true);
  }

  return (
    <AuthLayout
      title={submitted ? "Check your email" : "Forgot your password?"}
      description={
        submitted
          ? "If an account exists with that email address, you will receive instructions to reset your password."
          : "Don't worry. Enter the email address associated with your account and we'll help you reset your password."
      }
      footer={
        <>
          Remembered your password?{" "}
          <Link to={ROUTES.LOGIN}>Sign in</Link>
        </>
      }
    >
      {submitted ? (
        <div className="forgot-password__success">
          <div className="forgot-password__success-icon">
            <CheckCircle2 size={30} />
          </div>

          <h3>Reset instructions requested</h3>

          <p>
            We've received your request for{" "}
            <strong>{email}</strong>. Check your inbox for the next steps.
          </p>

          <Button
            type="button"
            fullWidth
            onClick={() => setSubmitted(false)}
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
          />

          <Button type="submit" fullWidth>
            Send Reset Instructions
            <ArrowRight size={17} />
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
