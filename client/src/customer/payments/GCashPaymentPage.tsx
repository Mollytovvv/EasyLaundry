
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  ImagePlus,
  Info,
  LockKeyhole,
  Package,
  ShieldCheck,
  Upload,
  Wallet,
  X,
} from "lucide-react";

import Button from "../../shared/components/Button";
import SuccessModal from "../../shared/components/SuccessModal";
import {
  getCustomerPaymentDetails,
  submitPaymentReceipt,
} from "../../services/payment.service";
import { ROUTES } from "../../utils/constants";
import gcashQR from "../../assets/gcash.jpg";
import "../../styles/user/GCashPaymentPage.css";

type SelectedService = {
  id: number;
  name: string;
  price: number;
  unit: string;
  quantity: number;
};

type BookingFormData = {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  pickupDate: string;
  pickupTime: string;
  instructions: string;
};

type CreatedOrder = {
  orderId: number;
  orderNumber: string;
  orderStatus: string;
  subtotal: number;
  totalAmount: number;
  paymentId: number;
};

type PaymentPageState = {
  selectedServices?: SelectedService[];
  subtotal?: number;
  bookingDetails?: BookingFormData;
  order?: CreatedOrder;
  orderId?: number;
  orderNumber?: string;
  paymentId?: number;
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 2,
  }).format(amount);
}

function GCashPaymentPage() {
  const location = useLocation();

  const paymentState =
    (location.state as PaymentPageState | null) ?? {};

  const selectedServices = paymentState.selectedServices ?? [];
  const bookingDetails = paymentState.bookingDetails;
  const order = paymentState.order;

  const orderId = order?.orderId ?? paymentState.orderId;

  const [orderNumber, setOrderNumber] = useState(
    order?.orderNumber ?? paymentState.orderNumber ?? ""
  );

  const [orderStatus, setOrderStatus] = useState(
    order?.orderStatus ?? "Loading..."
  );

  const [amountDue, setAmountDue] = useState(
    order?.totalAmount ?? paymentState.subtotal ?? 0
  );

  const [paymentId, setPaymentId] = useState<number | undefined>(
    order?.paymentId ?? paymentState.paymentId
  );

  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [paymentStatus, setPaymentStatus] = useState("Loading...");
  const [isLoadingPayment, setIsLoadingPayment] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [latestReceipt, setLatestReceipt] = useState<{
    fileName: string;
    fileSize: number;
    uploadedAt: string;
  } | null>(null);

  const hasValidOrder =
    typeof orderId === "number" &&
    Number.isInteger(orderId) &&
    orderId > 0;

  const canSubmitReceipt =
    paymentStatus === "Unpaid" ||
    paymentStatus === "Rejected";

  useEffect(() => {
    if (!receiptFile) {
      setReceiptPreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(receiptFile);
    setReceiptPreview(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [receiptFile]);

  useEffect(() => {
    if (
      typeof orderId !== "number" ||
      !Number.isInteger(orderId) ||
      orderId <= 0
    ) {
      setIsLoadingPayment(false);
      setPaymentStatus("Unavailable");
      setErrorMessage(
        "Order information is missing. Please open an order from My Orders."
      );
      return;
    }

    const validOrderId = orderId;
    let isActive = true;

    async function loadPaymentDetails() {
      setIsLoadingPayment(true);
      setErrorMessage("");

      try {
        const response =
          await getCustomerPaymentDetails(validOrderId);

        if (!isActive) {
          return;
        }

        const payment = response.data.payment;

        setOrderNumber(payment.orderNumber);
        setOrderStatus(payment.orderStatus);
        setPaymentId(payment.paymentId);
        setAmountDue(payment.amount);
        setPaymentStatus(payment.paymentStatus);

        setLatestReceipt(payment.receipt);
      } catch (error: unknown) {
        if (!isActive) {
          return;
        }

        setPaymentStatus("Unavailable");

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to retrieve payment information."
        );
      } finally {
        if (isActive) {
          setIsLoadingPayment(false);
        }
      }
    }

    loadPaymentDetails();

    return () => {
      isActive = false;
    };
  }, [orderId]);

  function handleReceiptChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    setErrorMessage("");

    if (!file) {
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setErrorMessage(
        "Please upload a JPG, PNG, or WebP image."
      );

      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setErrorMessage(
        "The receipt image must not exceed 5 MB."
      );

      event.target.value = "";
      return;
    }

    setReceiptFile(file);
  }

  function handleRemoveReceipt() {
    if (isSubmitting) {
      return;
    }

    setReceiptFile(null);
    setErrorMessage("");

    const fileInput = document.getElementById(
      "payment-receipt"
    ) as HTMLInputElement | null;

    if (fileInput) {
      fileInput.value = "";
    }
  }

  async function handleReceiptSubmit() {
    if (
      !receiptFile ||
      !hasValidOrder ||
      typeof orderId !== "number" ||
      !canSubmitReceipt ||
      isSubmitting
    ) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await submitPaymentReceipt(
        orderId,
        receiptFile
      );

      setPaymentStatus(
        response.data.receipt.paymentStatus
      );

      setLatestReceipt({
        fileName: response.data.receipt.fileName,
        fileSize: response.data.receipt.fileSize,
        uploadedAt: response.data.receipt.uploadedAt,
      });

      setReceiptFile(null);
      setShowSuccessModal(true);

      const fileInput = document.getElementById(
        "payment-receipt"
      ) as HTMLInputElement | null;

      if (fileInput) {
        fileInput.value = "";
      }
    } catch (error: unknown) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to submit your receipt. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!hasValidOrder) {
    return (
      <div className="gcash-payment">
        <div className="gcash-payment__empty">
          <div className="gcash-payment__empty-icon">
            <Wallet size={30} />
          </div>

          <h1>No order selected</h1>

          <p>
            Your order information could not be loaded.
            Please select an order from My Orders.
          </p>

          <Link
            to={ROUTES.CUSTOMER_ORDERS}
            className="gcash-payment__back-link"
          >
            <ArrowLeft size={16} />
            Back to My Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="gcash-payment">
      <SuccessModal
        open={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="Receipt Submitted Successfully!"
        description="Your payment receipt has been submitted. Your payment is now awaiting administrator verification."
        buttonText="Continue"
        details={
          <div className="gcash-payment__success-details">
            <div>
              <span>Order Number</span>
              <strong>{orderNumber || "Unavailable"}</strong>
            </div>

            <div>
              <span>Amount Submitted</span>
              <strong>{formatCurrency(amountDue)}</strong>
            </div>

            <div>
              <span>Payment Status</span>
              <strong className="gcash-payment__pending-status">
                Pending Verification
              </strong>
            </div>
          </div>
        }
      />

      <div className="gcash-payment__header">
        <div>
          <span className="gcash-payment__eyebrow">
            SECURE CHECKOUT
          </span>

          <h1>GCash Payment</h1>

          <p>
            Review your order and payment information.
          </p>
        </div>

        <div className="gcash-payment__header-icon">
          <Wallet size={29} />
        </div>
      </div>

      <div className="gcash-payment__steps">
        <div className="gcash-payment__step gcash-payment__step--completed">
          <span>
            <CheckCircle2 size={15} />
          </span>

          <div>
            <strong>Services</strong>
            <small>Completed</small>
          </div>
        </div>

        <div className="gcash-payment__step-line" />

        <div className="gcash-payment__step gcash-payment__step--completed">
          <span>
            <CheckCircle2 size={15} />
          </span>

          <div>
            <strong>Pickup Details</strong>
            <small>Completed</small>
          </div>
        </div>

        <div className="gcash-payment__step-line" />

        <div className="gcash-payment__step gcash-payment__step--active">
          <span>3</span>

          <div>
            <strong>Payment</strong>
            <small>Current step</small>
          </div>
        </div>
      </div>

      <div className="gcash-payment__layout">
        <section className="gcash-payment__main">
          <div className="gcash-payment__card">
            <div className="gcash-payment__card-heading">
              <div>
                <h2>GCash Payment</h2>

                <p>
                  Your order information is retrieved from
                  the database.
                </p>
              </div>

              <div className="gcash-payment__method">
                <Wallet size={17} />
                GCash
              </div>
            </div>

            <div className="gcash-payment__status">
              <div>
                <span>Order Number</span>
                <strong>
                  {isLoadingPayment ? "Loading..." : orderNumber || "Unavailable"}
                </strong>
              </div>

              <div>
                <span>Order Status</span>
                <strong>
                  {isLoadingPayment ? "Loading..." : orderStatus}
                </strong>
              </div>

              <div>
                <span>Payment Reference</span>
                <strong>
                  {isLoadingPayment
                    ? "Loading..."
                    : paymentId
                      ? `#${paymentId}`
                      : "Unavailable"}
                </strong>
              </div>

              <div>
                <span>Payment Status</span>
                <strong>
                  {isLoadingPayment
                    ? "Loading..."
                    : paymentStatus}
                </strong>
              </div>
            </div>

            <div className="gcash-payment__qr-container">
              <div className="gcash-payment__qr-placeholder">
                <img
                  src={gcashQR}
                  alt="EasyLaundry GCash payment QR code"
                  className="gcash-payment__qr-image"
                />

                <strong>Scan to Pay with GCash</strong>

                <span>
                  Scan this QR code using your GCash application.
                </span>
              </div>

              <p className="gcash-payment__qr-caption">
                Please verify the recipient and amount before
                completing your GCash transaction.
              </p>
            </div>

            <div className="gcash-payment__amount">
              <span>Order Amount Due</span>

              <strong>
                {isLoadingPayment
                  ? "Loading..."
                  : formatCurrency(amountDue)}
              </strong>

              <p>
                This amount is retrieved from the saved payment
                record in the database.
              </p>
            </div>

            <div className="gcash-payment__instructions">
              <h3>Payment Instructions</h3>

              <ol>
                <li>Open your GCash application.</li>
                <li>Scan the official EasyLaundry GCash QR code.</li>
                <li>Enter the exact payment amount shown above.</li>
                <li>Verify the recipient and complete your transaction.</li>
                <li>Keep a screenshot of your successful transaction.</li>
                <li>Upload your receipt using the form below.</li>
              </ol>
            </div>
          </div>

          <div className="gcash-payment__card">
            <div className="gcash-payment__card-heading">
              <div>
                <h2>Payment Receipt</h2>

                <p>
                  Upload a screenshot of your completed GCash
                  transaction for payment verification.
                </p>
              </div>

              <div className="gcash-payment__upload-icon">
                <ImagePlus size={21} />
              </div>
            </div>

            {latestReceipt && (
              <div className="gcash-payment__verification-notice">
                <CheckCircle2 size={17} />

                <p>
                  Latest receipt: {latestReceipt.fileName}
                  {" · "}
                  {(latestReceipt.fileSize / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            )}

            <label
              htmlFor="payment-receipt"
              className={`gcash-payment__upload-area ${
                receiptFile
                  ? "gcash-payment__upload-area--selected"
                  : ""
              }`}
            >
              <input
                id="payment-receipt"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleReceiptChange}
                disabled={
                  isLoadingPayment ||
                  isSubmitting ||
                  !canSubmitReceipt
                }
                hidden
              />

              {receiptPreview ? (
                <div className="gcash-payment__preview">
                  <img
                    src={receiptPreview}
                    alt="GCash payment receipt preview"
                  />

                  <div className="gcash-payment__preview-info">
                    <strong>{receiptFile?.name}</strong>

                    <span>
                      {(
                        (receiptFile?.size ?? 0) /
                        (1024 * 1024)
                      ).toFixed(2)}{" "}
                      MB
                    </span>
                  </div>
                </div>
              ) : (
                <>
                  <div className="gcash-payment__upload-icon-large">
                    <Upload size={26} />
                  </div>

                  <strong>
                    {isLoadingPayment
                      ? "Loading payment information..."
                      : canSubmitReceipt
                        ? "Select your GCash receipt"
                        : "Receipt submission unavailable"}
                  </strong>

                  <span>
                    JPG, PNG, or WebP (maximum 5 MB)
                  </span>
                </>
              )}
            </label>

            {receiptFile && (
              <button
                type="button"
                className="gcash-payment__remove-file"
                onClick={handleRemoveReceipt}
                disabled={isSubmitting}
              >
                <X size={15} />
                Remove receipt
              </button>
            )}

            {errorMessage && (
              <p
                className="gcash-payment__error"
                role="alert"
              >
                {errorMessage}
              </p>
            )}

            <div className="gcash-payment__verification-notice">
              <Info size={17} />

              <p>
                Your receipt will be securely stored and reviewed
                by an administrator. Your payment remains
                unverified until the review is completed.
              </p>
            </div>

            <Button
              type="button"
              fullWidth
              disabled={
                !receiptFile ||
                isLoadingPayment ||
                isSubmitting ||
                !canSubmitReceipt
              }
              onClick={handleReceiptSubmit}
            >
              {isLoadingPayment
                ? "Loading Payment..."
                : isSubmitting
                  ? "Submitting Receipt..."
                  : paymentStatus === "Rejected"
                    ? "Resubmit Payment Receipt"
                    : paymentStatus === "For Verification"
                      ? "Receipt Submitted"
                      : "Submit Payment Receipt"}

              {isSubmitting ? (
                <Upload size={17} />
              ) : (
                <ShieldCheck size={17} />
              )}
            </Button>

            <div className="gcash-payment__secure">
              <LockKeyhole size={14} />
              Secure receipt submission
            </div>
          </div>
        </section>

        <aside className="gcash-payment__summary">
          <div className="gcash-payment__summary-heading">
            <div className="gcash-payment__summary-icon">
              <Package size={19} />
            </div>

            <div>
              <h2>Booking Summary</h2>
              <p>Review your saved order</p>
            </div>
          </div>

          {bookingDetails ? (
            <>
              <div className="gcash-payment__customer">
                <span>Customer</span>
                <strong>{bookingDetails.fullName}</strong>
                <small>{bookingDetails.phone}</small>
              </div>

              <div className="gcash-payment__summary-divider" />

              <div className="gcash-payment__summary-items">
                {selectedServices.map((service) => (
                  <div
                    className="gcash-payment__summary-item"
                    key={service.id}
                  >
                    <div>
                      <strong>{service.name}</strong>

                      <span>
                        {service.quantity} ×{" "}
                        {formatCurrency(service.price)} / {service.unit}
                      </span>
                    </div>

                    <strong>
                      {formatCurrency(
                        service.quantity * service.price
                      )}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="gcash-payment__summary-divider" />

              <div className="gcash-payment__pickup">
                <strong>Pickup Information</strong>

                <div>
                  <span>Address</span>
                  <p>{bookingDetails.address}</p>
                </div>

                <div>
                  <span>Date</span>
                  <p>{bookingDetails.pickupDate}</p>
                </div>

                <div>
                  <span>Time</span>
                  <p>{bookingDetails.pickupTime}</p>
                </div>
              </div>
            </>
          ) : (
            <div className="gcash-payment__customer">
              <span>Order</span>
              <strong>
                {isLoadingPayment
                  ? "Loading order information..."
                  : orderNumber || "Order information unavailable"}
              </strong>

              <small>
                This order was retrieved from your saved records.
              </small>

              <p>
                Detailed service and pickup information is available
                from your Order Details page.
              </p>
            </div>
          )}

          <div className="gcash-payment__summary-divider" />

          <div className="gcash-payment__total">
            <span>Total Amount Due</span>

            <strong>
              {isLoadingPayment
                ? "Loading..."
                : formatCurrency(amountDue)}
            </strong>
          </div>

          <div className="gcash-payment__payment-note">
            <ShieldCheck size={16} />

            <p>
              {paymentStatus === "For Verification"
                ? "Your receipt has been submitted. Your payment is awaiting administrator verification."
                : paymentStatus === "Verified"
                  ? "Your payment has been verified."
                  : paymentStatus === "Rejected"
                    ? "Your previous receipt was rejected. Please review the feedback and submit a new receipt."
                    : paymentStatus === "Unpaid"
                      ? "Your order is saved with an Awaiting Payment status. It will not be confirmed until payment is submitted and verified."
                      : "Your payment information is being retrieved."}
            </p>
          </div>

          <Link
            to={ROUTES.CUSTOMER_ORDERS}
            className="gcash-payment__back-link"
          >
            <ArrowLeft size={15} />
            View My Orders
          </Link>
        </aside>
      </div>
    </div>
  );
}

export default GCashPaymentPage;
