
import { useEffect, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import {
  MailCheck,
  RefreshCw,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import AuthLayout from "../../layouts/AuthLayout";
import Button from "../../components/common/Button";
import { ROUTES } from "../../utils/constants";

import {
  verifyEmail,
  resendVerificationEmail,
} from "../../services/auth.service";

import "./VerifyEmailPage.css";

type VerificationStatus =
  | "checking"
  | "waiting"
  | "success"
  | "error";

function VerifyEmailPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // =====================================================
  // URL PARAMETERS
  // =====================================================

  const token = searchParams.get("token");
  const queryEmail = searchParams.get("email");

  const stateEmail =
    (location.state as { email?: string } | null)?.email;

  const email = queryEmail || stateEmail || "";

  // =====================================================
  // STATE
  // =====================================================

  const [status, setStatus] = useState<VerificationStatus>(
    token ? "checking" : "waiting"
  );

  const [verificationMessage, setVerificationMessage] =
    useState("");

  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState("");
  const [resendError, setResendError] = useState("");

  // Prevent duplicate requests during React Strict Mode.
  const verificationRequest = useRef<{
    token: string;
    promise: ReturnType<typeof verifyEmail>;
  } | null>(null);

  // =====================================================
  // ERROR HANDLING
  // =====================================================

  function getErrorMessage(
    error: unknown,
    fallback: string
  ): string {
    const apiError = error as {
      response?: {
        data?: {
          message?: string;
        };
      };
    };

    return apiError.response?.data?.message || fallback;
  }

  // =====================================================
  // EMAIL VERIFICATION
  // =====================================================

  useEffect(() => {
    if (!token) {
      setStatus("waiting");
      return;
    }

    let isMounted = true;

    setStatus("checking");
    setVerificationMessage("");

    if (
      !verificationRequest.current ||
      verificationRequest.current.token !== token
    ) {
      verificationRequest.current = {
        token,
        promise: verifyEmail(token),
      };
    }

    verificationRequest.current.promise
      .then((response) => {
        if (!isMounted) return;

        setStatus("success");

        setVerificationMessage(
          response.message ||
            "Your email has been successfully verified."
        );
      })
      .catch((error: unknown) => {
        if (!isMounted) return;

        setStatus("error");

        setVerificationMessage(
          getErrorMessage(
            error,
            "We couldn't verify your email. Your verification link may be invalid or expired."
          )
        );
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  // =====================================================
  // RESEND COOLDOWN
  // =====================================================

  useEffect(() => {
    if (resendCooldown <= 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      setResendCooldown((previous) => previous - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [resendCooldown]);

  // =====================================================
  // RESEND VERIFICATION EMAIL
  // =====================================================

  async function handleResendEmail() {
    if (
      !email ||
      resendCooldown > 0 ||
      resendLoading
    ) {
      return;
    }

    try {
      setResendLoading(true);
      setResendMessage("");
      setResendError("");

      const response = await resendVerificationEmail(email);

      setResendMessage(
        response.message ||
          "If your account is eligible, a new verification email will be sent."
      );

      setResendCooldown(60);
    } catch (error: unknown) {
      setResendError(
        getErrorMessage(
          error,
          "Unable to resend the verification email. Please try again."
        )
      );
    } finally {
      setResendLoading(false);
    }
  }

  // =====================================================
  // PAGE CONTENT
  // =====================================================

  const pageTitle =
    status === "success"
      ? "Email verified"
      : status === "error"
        ? "Verification failed"
        : "Verify your email";

  const pageDescription =
    status === "success"
      ? "Your EasyLaundry account is now ready."
      : status === "error"
        ? "We encountered a problem verifying your email address."
        : "One more step before you can start using EasyLaundry.";

  return (
    <AuthLayout
      title={pageTitle}
      description={pageDescription}
      footer={
        <>
          Already verified your account?{" "}
          <Link to={ROUTES.LOGIN}>Sign in</Link>
        </>
      }
    >
      <div className="verify-email">

        {/* Verification Icon */}

        <div className="verify-email__icon">
          {status === "checking" ? (
            <LoaderCircle
              size={32}
              className="animate-spin"
            />
          ) : status === "success" ? (
            <CheckCircle2 size={32} />
          ) : status === "error" ? (
            <AlertCircle size={32} />
          ) : (
            <MailCheck size={32} />
          )}
        </div>

        {/* Main Message */}

        <div className="verify-email__message">
          <h3>
            {status === "checking"
              ? "Verifying your email..."
              : status === "success"
                ? "You're all set!"
                : status === "error"
                  ? "Unable to verify"
                  : "Check your inbox"}
          </h3>

          {status === "checking" && (
            <p>
              Please wait while we verify your email address.
            </p>
          )}

          {status === "success" && (
            <>
              <p>{verificationMessage}</p>

              {email && (
                <strong className="verify-email__address">
                  {email}
                </strong>
              )}
            </>
          )}

          {status === "error" && (
            <>
              <p>{verificationMessage}</p>

              {email && (
                <strong className="verify-email__address">
                  {email}
                </strong>
              )}
            </>
          )}

          {status === "waiting" && (
            <>
              <p>
                We've sent an email verification link to:
              </p>

              <strong className="verify-email__address">
                {email || "your registered email address"}
              </strong>

              <p>
                Open the email and click the verification link
                to activate your EasyLaundry account.
              </p>
            </>
          )}
        </div>

        {/* Verification Notice */}

        {status === "waiting" && (
          <div className="verify-email__notice">
            <ShieldCheck size={17} />

            <span>
              You must verify your email address before signing in.
            </span>
          </div>
        )}

        {/* Verification Success */}

        {status === "success" && (
          <div className="verify-email__success">
            <CheckCircle2 size={16} />

            <span>
              Your account has been activated successfully.
            </span>
          </div>
        )}

        {/* Resend Success */}

        {resendMessage && (
          <div className="verify-email__success">
            <CheckCircle2 size={16} />

            <span>{resendMessage}</span>
          </div>
        )}

        {/* Resend Error */}

        {resendError && (
          <div className="verify-email__notice">
            <AlertCircle size={17} />

            <span>{resendError}</span>
          </div>
        )}

        {/* Actions */}

        <div className="verify-email__actions">

          {status === "success" ? (
            <Button
              type="button"
              fullWidth
              onClick={() => navigate(ROUTES.LOGIN)}
            >
              Continue to Sign In
            </Button>
          ) : (
            status !== "checking" && (
              <Button
                type="button"
                fullWidth
                onClick={handleResendEmail}
                disabled={
                  !email ||
                  resendCooldown > 0 ||
                  resendLoading
                }
              >
                <RefreshCw
                  size={16}
                  className={
                    resendLoading ? "animate-spin" : ""
                  }
                />

                {resendLoading
                  ? "Sending..."
                  : resendCooldown > 0
                    ? `Resend available in ${resendCooldown}s`
                    : "Resend Verification Email"}
              </Button>
            )
          )}

          {status !== "checking" && (
            <Link
              to={ROUTES.LOGIN}
              className="verify-email__back-link"
            >
              <ArrowLeft size={15} />
              Back to Sign In
            </Link>
          )}
        </div>

        {/* Help Text */}

        {status === "waiting" && (
          <p className="verify-email__help">
            Didn't receive the email? Check your spam or junk folder.
          </p>
        )}

      </div>
    </AuthLayout>
  );
}

export default VerifyEmailPage;
