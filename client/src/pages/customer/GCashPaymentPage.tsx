
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  ImagePlus,
  Info,
  LockKeyhole,
  Package,
  QrCode,
  ShieldCheck,
  Upload,
  Wallet,
  X,
} from "lucide-react";

import Button from "../../components/common/Button";
import { ROUTES } from "../../utils/constants";
import "./GCashPaymentPage.css";

type SelectedService = {
  id: number;
  name: string;
  price: number;
  unit: string;
  quantity: number;
};

type BookingFormData = {
  fullName: string;
  phone: string;
  address: string;
  pickupDate: string;
  pickupTime: string;
  instructions: string;
};

type PaymentPageState = {
  selectedServices?: SelectedService[];
  subtotal?: number;
  bookingDetails?: BookingFormData;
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
  
  const calculatedSubtotal = selectedServices.reduce(
    (total, service) =>
      total + service.price * service.quantity,
    0
  );

  const amountDue = paymentState.subtotal ?? calculatedSubtotal;

  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const hasValidBooking =
    selectedServices.length > 0 &&
    Boolean(bookingDetails) &&
    amountDue > 0;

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
    setReceiptFile(null);
    setErrorMessage("");

    const fileInput = document.getElementById(
      "payment-receipt"
    ) as HTMLInputElement | null;

    if (fileInput) {
      fileInput.value = "";
    }
  }

  function handleSubmitReceipt(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setErrorMessage("");

    if (!receiptFile) {
      setErrorMessage(
        "Please upload your GCash payment receipt before submitting."
      );
      return;
    }

    setIsSubmitted(true);
  }

  if (!hasValidBooking) {
    return (
      <div className="gcash-payment">
        <div className="gcash-payment__empty">
          <div className="gcash-payment__empty-icon">
            <Wallet size={30} />
          </div>

          <h1>No pending booking found</h1>

          <p>
            Please select your laundry services and complete
            your booking details before proceeding to payment.
          </p>

          <Link
            to={ROUTES.CUSTOMER_BOOKING}
            className="gcash-payment__back-link"
          >
            <ArrowLeft size={16} />
            Back to Laundry Services
          </Link>
        </div>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="gcash-payment">
        <div className="gcash-payment__submitted">
          <div className="gcash-payment__submitted-icon">
            <Clock3 size={34} />
          </div>

          <span className="gcash-payment__eyebrow">
            PAYMENT SUBMITTED
          </span>

          <h1>Receipt submitted successfully</h1>

          <p>
            Your GCash payment receipt has been submitted for
            administrator verification.
          </p>

          <div className="gcash-payment__status">
            <div>
              <span>Payment Status</span>
              <strong>For Verification</strong>
            </div>

            <div>
              <span>Order Status</span>
              <strong>Awaiting Payment Verification</strong>
            </div>

            <div>
              <span>Amount Submitted</span>
              <strong>{formatCurrency(amountDue)}</strong>
            </div>
          </div>

          <div className="gcash-payment__submitted-notice">
            <ShieldCheck size={19} />

            <p>
              Your order will only be confirmed after an
              administrator verifies your payment against
              the actual GCash transaction.
            </p>
          </div>

          <div className="gcash-payment__receipt-info">
            <CheckCircle2 size={17} />
            <span>
              Uploaded receipt: {receiptFile?.name}
            </span>
          </div>

          <Link
            to={ROUTES.CUSTOMER_ORDERS}
            className="gcash-payment__orders-link"
          >
            View My Orders
          </Link>

          <p className="gcash-payment__demo-note">
            This is a frontend demonstration. Receipt storage,
            payment verification, and order creation will be
            connected to the backend later.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="gcash-payment">
      <div className="gcash-payment__header">
        <div>
          <span className="gcash-payment__eyebrow">
            SECURE CHECKOUT
          </span>

          <h1>GCash Payment</h1>

          <p>
            Complete your payment and upload your transaction
            receipt to proceed with your booking.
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
                <h2>Scan to Pay</h2>
                <p>
                  Open GCash and scan the QR code below.
                </p>
              </div>

              <div className="gcash-payment__method">
                <Wallet size={17} />
                GCash
              </div>
            </div>

            <div className="gcash-payment__qr-container">
              <div className="gcash-payment__qr-placeholder">
                <QrCode size={76} strokeWidth={1.3} />

                <strong>Your GCash QR Code</strong>

                <span>
                  Your actual GCash QR image will be displayed here.
                </span>
              </div>

              <p className="gcash-payment__qr-caption">
                Scan the official EasyLaundry payment QR code
                using your GCash application.
              </p>
            </div>

            <div className="gcash-payment__amount">
              <span>Exact Amount to Pay</span>

              <strong>{formatCurrency(amountDue)}</strong>

              <p>
                Please enter the exact amount when making
                your GCash transaction.
              </p>
            </div>

            <div className="gcash-payment__instructions">
              <h3>How to Pay</h3>

              <ol>
                <li>
                  Open your GCash application.
                </li>

                <li>
                  Select Scan QR and scan the EasyLaundry QR code.
                </li>

                <li>
                  Enter the exact payment amount shown above.
                </li>

                <li>
                  Review the payment details and complete the transaction.
                </li>

                <li>
                  Take a screenshot of your successful transaction.
                </li>

                <li>
                  Upload your receipt in the section below.
                </li>
              </ol>
            </div>
          </div>

          <form
            className="gcash-payment__card"
            onSubmit={handleSubmitReceipt}
          >
            <div className="gcash-payment__card-heading">
              <div>
                <h2>Upload Payment Receipt</h2>

                <p>
                  Submit a screenshot of your completed GCash
                  transaction.
                </p>
              </div>

              <div className="gcash-payment__upload-icon">
                <ImagePlus size={21} />
              </div>
            </div>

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

                  <strong>Click to upload your receipt</strong>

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
                Uploading a receipt does not automatically confirm
                your payment. An administrator will manually
                verify the transaction.
              </p>
            </div>

            <Button
              type="submit"
              fullWidth
              disabled={!receiptFile}
            >
              Submit Payment Receipt
              <CheckCircle2 size={17} />
            </Button>

            <div className="gcash-payment__secure">
              <LockKeyhole size={14} />
              Secure payment submission
            </div>
          </form>
        </section>

        <aside className="gcash-payment__summary">
          <div className="gcash-payment__summary-heading">
            <div className="gcash-payment__summary-icon">
              <Package size={19} />
            </div>

            <div>
              <h2>Booking Summary</h2>
              <p>Review your order before payment</p>
            </div>
          </div>

          <div className="gcash-payment__customer">
            <span>Customer</span>
            <strong>{bookingDetails?.fullName}</strong>
            <small>{bookingDetails?.phone}</small>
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
              <p>{bookingDetails?.address}</p>
            </div>

            <div>
              <span>Date</span>
              <p>{bookingDetails?.pickupDate}</p>
            </div>

            <div>
              <span>Time</span>
              <p>{bookingDetails?.pickupTime}</p>
            </div>
          </div>

          <div className="gcash-payment__summary-divider" />

          <div className="gcash-payment__total">
            <span>Total Amount Due</span>
            <strong>{formatCurrency(amountDue)}</strong>
          </div>

          <div className="gcash-payment__payment-note">
            <ShieldCheck size={16} />

            <p>
              Full payment is required. Your order will remain
              unconfirmed until payment verification is completed.
            </p>
          </div>

          <Link
            to="/customer/booking/details"
            state={paymentState}
            className="gcash-payment__back-link"
          >
            <ArrowLeft size={15} />
            Back to Pickup Details
          </Link>
        </aside>
      </div>
    </div>
  );
}

export default GCashPaymentPage;
