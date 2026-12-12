
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  PhilippinePeso,
  CheckCircle2,
  Clock3,
  Search,
  Eye,
  MoreHorizontal,
  Download,
  Smartphone,
  X,
  Receipt,
  ShieldCheck,
  Image as ImageIcon,
  AlertCircle,
  RefreshCw,
  LoaderCircle,
} from "lucide-react";

import {
  getPendingPayments,
  getPaymentReceipt,
  verifyPayment,
  type PendingPayment,
} from "../../services/admin-payment.service";

import SuccessModal from "../../shared/components/SuccessModal";
import "../../styles/admin/PaymentManagementPage.css";

const TIME_ZONE = "Asia/Manila";

type VerificationDecision = "Approved" | "Rejected";

interface VerificationSuccess {
  orderNumber: string;
  amount: number;
  decision: VerificationDecision;
  paymentStatus: string;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 2,
  }).format(amount);
}

function parseDate(date: string | null) {
  if (!date) return null;

  const parsedDate = new Date(date);

  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
}

function formatDate(date: string | null) {
  const parsedDate = parseDate(date);

  if (!parsedDate) return "—";

  return new Intl.DateTimeFormat("en-PH", {
    timeZone: TIME_ZONE,
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(parsedDate);
}

function formatDateTime(date: string | null) {
  const parsedDate = parseDate(date);

  if (!parsedDate) return "—";

  return new Intl.DateTimeFormat("en-PH", {
    timeZone: TIME_ZONE,
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(parsedDate);
}

function getManilaDateKey(date: string | null) {
  const parsedDate = parseDate(date);

  if (!parsedDate) return "";

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(parsedDate);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

function escapeCsv(value: string | number) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

function PaymentManagementPage() {
  const [payments, setPayments] = useState<PendingPayment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pageError, setPageError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  const [selectedPayment, setSelectedPayment] =
    useState<PendingPayment | null>(null);

  const [approvalConfirmation, setApprovalConfirmation] =
    useState<PendingPayment | null>(null);

  const [openActionId, setOpenActionId] = useState<number | null>(null);
  const [processingOrderId, setProcessingOrderId] = useState<number | null>(
    null,
  );

  const [receiptUrl, setReceiptUrl] = useState<string | null>(null);
  const [receiptLoading, setReceiptLoading] = useState(false);
  const [receiptError, setReceiptError] = useState("");

  const [actionError, setActionError] = useState("");
  const [verificationSuccess, setVerificationSuccess] =
    useState<VerificationSuccess | null>(null);

  const loadPayments = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    setPageError("");

    try {
      const response = await getPendingPayments();

      if (!response.success || !response.data) {
        throw new Error(
          response.message || "Unable to retrieve pending payments.",
        );
      }

      setPayments(response.data.payments);
    } catch (error) {
      setPageError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  // Retrieve the authenticated receipt image when a payment is opened.
  useEffect(() => {
    if (!selectedPayment) {
      setReceiptUrl(null);
      setReceiptLoading(false);
      setReceiptError("");
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;

    setReceiptUrl(null);
    setReceiptError("");

    if (!selectedPayment.receiptFileName) {
      setReceiptLoading(false);
      setReceiptError("No receipt image was attached to this payment.");
      return;
    }

    const loadReceipt = async () => {
      setReceiptLoading(true);

      try {
        const receiptBlob = await getPaymentReceipt(
          selectedPayment.orderId,
        );

        if (cancelled) return;

        objectUrl = URL.createObjectURL(receiptBlob);
        setReceiptUrl(objectUrl);
      } catch (error) {
        if (cancelled) return;

        setReceiptError(getErrorMessage(error));
      } finally {
        if (!cancelled) {
          setReceiptLoading(false);
        }
      }
    };

    void loadReceipt();

    return () => {
      cancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [
    selectedPayment?.orderId,
    selectedPayment?.receiptFileName,
  ]);

  const statistics = useMemo(() => {
    const totalAmount = payments.reduce(
      (total, payment) => total + payment.amount,
      0,
    );

    const receiptsSubmitted = payments.filter(
      (payment) => Boolean(payment.receiptFileName),
    ).length;

    return [
      {
        label: "Awaiting Verification",
        value: payments.length.toString(),
        icon: Clock3,
        color: "orange",
      },
      {
        label: "Amount Awaiting Review",
        value: formatCurrency(totalAmount),
        icon: PhilippinePeso,
        color: "blue",
      },
      {
        label: "Receipts Submitted",
        value: receiptsSubmitted.toString(),
        icon: Receipt,
        color: "green",
      },
      {
        label: "Payment Method",
        value: "GCash",
        icon: Smartphone,
        color: "red",
      },
    ];
  }, [payments]);

  const filteredPayments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return payments
      .filter((payment) => {
        const matchesSearch =
          payment.orderNumber.toLowerCase().includes(query) ||
          payment.customerName.toLowerCase().includes(query) ||
          payment.customerEmail.toLowerCase().includes(query) ||
          String(payment.orderId).includes(query) ||
          (payment.receiptFileName ?? "").toLowerCase().includes(query);

        const paymentDate = getManilaDateKey(payment.submittedAt);

        const matchesDate =
          !selectedDate || paymentDate === selectedDate;

        return matchesSearch && matchesDate;
      })
      .sort((a, b) => {
        const dateA = parseDate(a.submittedAt)?.getTime() ?? 0;
        const dateB = parseDate(b.submittedAt)?.getTime() ?? 0;

        return dateB - dateA;
      });
  }, [payments, searchQuery, selectedDate]);

  const handleVerifyPayment = async (
    payment: PendingPayment,
    decision: VerificationDecision,
    rejectionReason?: string,
  ) => {
    if (processingOrderId !== null) return;

    if (!payment.receiptFileName) {
      setActionError("This payment does not have an uploaded receipt.");
      return;
    }

    setProcessingOrderId(payment.orderId);
    setActionError("");
    setOpenActionId(null);

    try {
      const response = await verifyPayment(
        payment.orderId,
        decision,
        rejectionReason,
      );

      if (!response.success || !response.data?.verification) {
        throw new Error(
          response.message || "Unable to verify this payment.",
        );
      }

      const verification = response.data.verification;

      setSelectedPayment(null);

      setVerificationSuccess({
        orderNumber: payment.orderNumber,
        amount: payment.amount,
        decision,
        paymentStatus: verification.paymentStatus,
      });

      await loadPayments(true);
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setProcessingOrderId(null);
    }
  };

  const requestPaymentApproval = (payment: PendingPayment) => {
    if (processingOrderId !== null) return;

    if (!payment.receiptFileName) {
      setActionError("This payment does not have an uploaded receipt.");
      return;
    }

    setActionError("");
    setOpenActionId(null);
    setApprovalConfirmation(payment);
  };

  const confirmPaymentApproval = async () => {
    if (!approvalConfirmation || processingOrderId !== null) return;

    const payment = approvalConfirmation;

    setApprovalConfirmation(null);

    await handleVerifyPayment(payment, "Approved");
  };

  const handleRejectPayment = (payment: PendingPayment) => {
    const reason = window.prompt(
      "Enter a reason for rejecting this payment:",
      "Unable to verify payment",
    );

    if (reason === null) return;

    const trimmedReason = reason.trim();

    if (!trimmedReason) {
      window.alert("A rejection reason is required.");
      return;
    }

    void handleVerifyPayment(
      payment,
      "Rejected",
      trimmedReason,
    );
  };

  const exportPayments = () => {
    const headers = [
      "Order ID",
      "Order Number",
      "Customer",
      "Email",
      "Amount",
      "Payment Status",
      "Submitted At",
      "Receipt Filename",
      "Receipt MIME Type",
      "Receipt File Size",
    ];

    const rows = filteredPayments.map((payment) => [
      payment.orderId,
      payment.orderNumber,
      payment.customerName,
      payment.customerEmail,
      payment.amount,
      payment.paymentStatus,
      payment.submittedAt ?? "",
      payment.receiptFileName ?? "",
      payment.receiptMimeType ?? "",
      payment.receiptFileSize ?? "",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "easylaundry-pending-payments.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const openPaymentDetails = (payment: PendingPayment) => {
    setActionError("");
    setSelectedPayment(payment);
    setOpenActionId(null);
  };

  const closePaymentDetails = () => {
    if (processingOrderId !== null) return;

    setSelectedPayment(null);
    setActionError("");
  };

  return (
    <div className="payment-management">
      <section className="payment-management__intro">
        <div>
          <span className="payment-management__eyebrow">
            FINANCIAL OVERVIEW
          </span>

          <h2>Payment Management</h2>

          <p>
            Review submitted GCash receipts and verify customer payments.
          </p>
        </div>

        <button
          type="button"
          className="payment-management__export-button"
          onClick={exportPayments}
          disabled={filteredPayments.length === 0 || isLoading}
        >
          <Download size={16} />
          Export CSV
        </button>
      </section>

      {pageError && (
        <div className="payment-management__verification-notice">
          <AlertCircle size={17} />
          <span>{pageError}</span>

          <button
            type="button"
            className="payment-management__clear-filter"
            onClick={() => void loadPayments(true)}
            disabled={isRefreshing}
          >
            {isRefreshing ? "Retrying..." : "Retry"}
          </button>
        </div>
      )}

      {actionError && !selectedPayment && (
        <div className="payment-management__verification-notice payment-management__verification-notice--error">
          <AlertCircle size={17} />
          <span>{actionError}</span>
        </div>
      )}

      <section className="payment-management__statistics">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              className="payment-management__stat-card"
              key={stat.label}
            >
              <div
                className={`payment-management__stat-icon payment-management__stat-icon--${stat.color}`}
              >
                <Icon size={20} />
              </div>

              <div className="payment-management__stat-content">
                <span>{stat.label}</span>
                <strong>{isLoading ? "—" : stat.value}</strong>
              </div>
            </article>
          );
        })}
      </section>

      {/* Payment verification queue */}
      <section className="payment-management__panel">
        <div className="payment-management__panel-header">
          <div>
            <h3>Payment Verification Queue</h3>
            <p>
              Review submitted GCash payments before confirming orders.
            </p>
          </div>

          <span className="payment-management__total">
            {payments.length} awaiting review
          </span>
        </div>

        {isLoading ? (
          <div className="payment-management__empty">
            <LoaderCircle className="payment-management__loading-icon" size={30} />
            <strong>Loading pending payments</strong>
            <span>Retrieving payment records from the database.</span>
          </div>
        ) : payments.length > 0 ? (
          <div className="payment-management__table-wrapper">
            <table className="payment-management__table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Receipt</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Review</th>
                </tr>
              </thead>

              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.orderId}>
                    <td>
                      <div className="payment-management__payment-id">
                        <strong>{payment.orderNumber}</strong>
                        <span>Order #{payment.orderId}</span>
                      </div>
                    </td>

                    <td>
                      <div className="payment-management__customer">
                        <strong>{payment.customerName}</strong>
                        <span>{payment.customerEmail}</span>
                      </div>
                    </td>

                    <td>
                      <strong className="payment-management__amount">
                        {formatCurrency(payment.amount)}
                      </strong>
                    </td>

                    <td>
                      <span className="payment-management__date">
                        {payment.receiptFileName
                          ? "Receipt attached"
                          : "Missing receipt"}
                      </span>
                    </td>

                    <td>
                      <span className="payment-management__date">
                        {formatDate(payment.submittedAt)}
                      </span>
                    </td>

                    <td>
                      <span className="payment-management__status payment-management__status--pending">
                        <span />
                        For Verification
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="payment-management__action-button"
                        aria-label={`Review ${payment.orderNumber}`}
                        onClick={() => openPaymentDetails(payment)}
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="payment-management__empty">
            {pageError ? (
              <>
                <AlertCircle size={30} />
                <strong>Unable to load payment records</strong>
                <span>Retry to retrieve the verification queue.</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={30} />
                <strong>All payments reviewed</strong>
                <span>
                  There are no payments waiting for verification.
                </span>
              </>
            )}
          </div>
        )}

        <div className="payment-management__table-footer">
          <span>
            {payments.length} payment
            {payments.length === 1 ? "" : "s"} awaiting verification
          </span>

          <button
            type="button"
            className="payment-management__clear-filter"
            onClick={() => void loadPayments(true)}
            disabled={isRefreshing || isLoading}
          >
            <RefreshCw
              size={12}
              className={isRefreshing ? "payment-management__refresh-icon" : ""}
            />
            {isRefreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </section>

      {/* Searchable pending payment records */}
      <section className="payment-management__panel">
        <div className="payment-management__panel-header">
          <div>
            <h3>Pending Payment Records</h3>
            <p>
              Search and review payments currently awaiting verification.
            </p>
          </div>

          <span className="payment-management__total">
            {filteredPayments.length} of {payments.length} records
          </span>
        </div>

        <div className="payment-management__toolbar">
          <div className="payment-management__search">
            <Search size={17} />

            <input
              type="search"
              placeholder="Search order, customer, email, or receipt..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <select
            className="payment-management__filter"
            value="For Verification"
            disabled
            aria-label="Payment status"
          >
            <option value="For Verification">For Verification</option>
          </select>

          <input
            className="payment-management__date-filter"
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
            aria-label="Filter by submission date"
          />
        </div>

        <div className="payment-management__table-wrapper">
          <table className="payment-management__table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Payment Method</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredPayments.map((payment) => (
                <tr key={payment.orderId}>
                  <td>
                    <div className="payment-management__payment-id">
                      <strong>{payment.orderNumber}</strong>
                      <span>Order #{payment.orderId}</span>
                    </div>
                  </td>

                  <td>
                    <div className="payment-management__customer">
                      <strong>{payment.customerName}</strong>
                      <span>{payment.customerEmail}</span>
                    </div>
                  </td>

                  <td>
                    <strong className="payment-management__amount">
                      {formatCurrency(payment.amount)}
                    </strong>
                  </td>

                  <td>
                    <div className="payment-management__method">
                      <span className="payment-management__method-icon">
                        <Smartphone size={15} />
                      </span>
                      <span>GCash</span>
                    </div>
                  </td>

                  <td>
                    <span className="payment-management__date">
                      {formatDate(payment.submittedAt)}
                    </span>
                  </td>

                  <td>
                    <span className="payment-management__status payment-management__status--pending">
                      <span />
                      For Verification
                    </span>
                  </td>

                  <td>
                    <div className="payment-management__actions">
                      <button
                        type="button"
                        className="payment-management__action-button"
                        aria-label={`View ${payment.orderNumber}`}
                        onClick={() => openPaymentDetails(payment)}
                      >
                        <Eye size={15} />
                      </button>

                      <div className="payment-management__action-wrapper">
                        <button
                          type="button"
                          className="payment-management__action-button"
                          aria-label={`More actions for ${payment.orderNumber}`}
                          aria-expanded={openActionId === payment.orderId}
                          onClick={() =>
                            setOpenActionId(
                              openActionId === payment.orderId
                                ? null
                                : payment.orderId,
                            )
                          }
                        >
                          <MoreHorizontal size={18} />
                        </button>

                        {openActionId === payment.orderId && (
                          <div className="payment-management__action-menu">
                            <strong>Payment Actions</strong>

                            <button
                              type="button"
                              onClick={() => openPaymentDetails(payment)}
                            >
                              Review Receipt
                            </button>

                            <button
                              type="button"
                              disabled={processingOrderId !== null}
                              onClick={() =>
                                requestPaymentApproval(payment)
                              }
                            >
                              Approve Payment
                            </button>

                            <button
                              type="button"
                              disabled={processingOrderId !== null}
                              onClick={() => handleRejectPayment(payment)}
                            >
                              Reject Payment
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}

              {!isLoading && filteredPayments.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className="payment-management__empty">
                      <Receipt size={30} />
                      <strong>No pending payments found</strong>
                      <span>
                        Try changing your search or date filter.
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="payment-management__table-footer">
          <span>
            Showing {filteredPayments.length} of {payments.length} pending
            payments
          </span>

          <button
            type="button"
            className="payment-management__clear-filter"
            onClick={() => {
              setSearchQuery("");
              setSelectedDate("");
            }}
          >
            Clear Filters
          </button>
        </div>
      </section>

      {/* Payment Approval Confirmation */}
      {approvalConfirmation && (
        <div
          className="payment-management__confirm-overlay"
          onClick={() => setApprovalConfirmation(null)}
        >
          <section
            className="payment-management__confirm-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="payment-confirm-title"
            aria-describedby="payment-confirm-description"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="payment-management__confirm-icon">
              <ShieldCheck size={27} />
            </div>

            <div className="payment-management__confirm-content">
              <h3 id="payment-confirm-title">
                Approve GCash Payment?
              </h3>

              <p id="payment-confirm-description">
                Are you sure you want to approve this payment? Make sure
                the transaction has been verified in your business GCash
                account.
              </p>
            </div>

            <div className="payment-management__confirm-details">
              <div>
                <span>Order Number</span>
                <strong>{approvalConfirmation.orderNumber}</strong>
              </div>

              <div>
                <span>Amount Submitted</span>
                <strong>
                  {formatCurrency(approvalConfirmation.amount)}
                </strong>
              </div>

              <div>
                <span>Payment Method</span>
                <strong>GCash</strong>
              </div>
            </div>

            <div className="payment-management__confirm-actions">
              <button
                type="button"
                className="payment-management__confirm-cancel"
                onClick={() => setApprovalConfirmation(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="payment-management__confirm-approve"
                onClick={() => void confirmPaymentApproval()}
              >
                <ShieldCheck size={15} />
                Approve Payment
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Payment review modal */}
      {selectedPayment && (
        <div
          className="payment-management__modal-overlay"
          onClick={closePaymentDetails}
        >
          <section
            className="payment-management__modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="payment-management__modal-header">
              <div className="payment-management__modal-heading-icon">
                <Receipt size={20} />
              </div>

              <div>
                <h3 id="payment-modal-title">Payment Review</h3>
                <p>{selectedPayment.orderNumber}</p>
              </div>

              <button
                type="button"
                className="payment-management__modal-close"
                onClick={closePaymentDetails}
                disabled={processingOrderId !== null}
                aria-label="Close payment details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="payment-management__modal-body">
              <div className="payment-management__amount-summary">
                <span>Amount Submitted</span>
                <strong>{formatCurrency(selectedPayment.amount)}</strong>

                <span className="payment-management__status payment-management__status--pending">
                  <span />
                  For Verification
                </span>
              </div>

              <div className="payment-management__details-section">
                <h4>Submitted Payment Receipt</h4>

                {receiptLoading ? (
                  <div className="payment-management__receipt-placeholder">
                    <div>
                      <LoaderCircle className="payment-management__loading-icon" size={28} />
                    </div>
                    <strong>Loading receipt</strong>
                    <span>
                      Retrieving the customer's uploaded GCash receipt.
                    </span>
                  </div>
                ) : receiptUrl ? (
                  <div className="payment-management__receipt-placeholder">
                    <img
                      className="payment-management__receipt-image"
                      src={receiptUrl}
                      alt={`Payment receipt for ${selectedPayment.orderNumber}`}
                    />

                    <strong>{selectedPayment.receiptFileName}</strong>

                    <span>
                      {selectedPayment.receiptFileSize !== null
                        ? `${(
                            selectedPayment.receiptFileSize / 1024
                          ).toFixed(1)} KB`
                        : "Receipt uploaded"}
                    </span>
                  </div>
                ) : (
                  <div className="payment-management__receipt-placeholder">
                    <div>
                      <ImageIcon size={28} />
                    </div>
                    <strong>Receipt unavailable</strong>
                    <span>
                      {receiptError ||
                        "The uploaded receipt could not be displayed."}
                    </span>
                  </div>
                )}
              </div>

              <div className="payment-management__details-section">
                <h4>Customer Information</h4>

                <div className="payment-management__detail-row">
                  <span>Customer Name</span>
                  <strong>{selectedPayment.customerName}</strong>
                </div>

                <div className="payment-management__detail-row">
                  <span>Email Address</span>
                  <strong>{selectedPayment.customerEmail}</strong>
                </div>

                <div className="payment-management__detail-row">
                  <span>Order Number</span>
                  <strong>{selectedPayment.orderNumber}</strong>
                </div>

                <div className="payment-management__detail-row">
                  <span>Order ID</span>
                  <strong>{selectedPayment.orderId}</strong>
                </div>
              </div>

              <div className="payment-management__details-section">
                <h4>Transaction Information</h4>

                <div className="payment-management__detail-row">
                  <span>Payment Method</span>
                  <strong>GCash</strong>
                </div>

                <div className="payment-management__detail-row">
                  <span>Payment Status</span>
                  <strong>{selectedPayment.paymentStatus}</strong>
                </div>

                <div className="payment-management__detail-row">
                  <span>Amount</span>
                  <strong>{formatCurrency(selectedPayment.amount)}</strong>
                </div>

                <div className="payment-management__detail-row">
                  <span>Submitted At</span>
                  <strong>
                    {formatDateTime(selectedPayment.submittedAt)}
                  </strong>
                </div>

                <div className="payment-management__detail-row">
                  <span>Receipt Filename</span>
                  <strong>
                    {selectedPayment.receiptFileName ?? "—"}
                  </strong>
                </div>

                <div className="payment-management__detail-row">
                  <span>Receipt Format</span>
                  <strong>
                    {selectedPayment.receiptMimeType ?? "—"}
                  </strong>
                </div>
              </div>

              <div className="payment-management__verification-notice">
                <AlertCircle size={17} />
                <span>
                  Confirm that the payment was actually received in the
                  business GCash account and that the receipt details match
                  before approving.
                </span>
              </div>

              {actionError && (
                <div className="payment-management__verification-notice payment-management__verification-notice--error">
                  <AlertCircle size={17} />
                  <span>{actionError}</span>
                </div>
              )}

              <div className="payment-management__modal-actions">
                <button
                  type="button"
                  className="payment-management__mark-paid"
                  disabled={
                    processingOrderId !== null ||
                    receiptLoading ||
                    !receiptUrl
                  }
                  onClick={() =>
                    requestPaymentApproval(selectedPayment)
                  }
                >
                  <ShieldCheck size={15} />
                  Approve Payment
                </button>

                <button
                  type="button"
                  className="payment-management__reject-button"
                  disabled={processingOrderId !== null}
                  onClick={() => handleRejectPayment(selectedPayment)}
                >
                  <AlertCircle size={15} />
                  Reject
                </button>

                <button
                  type="button"
                  className="payment-management__close-button"
                  disabled={processingOrderId !== null}
                  onClick={closePaymentDetails}
                >
                  Close
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      <SuccessModal
        open={verificationSuccess !== null}
        onClose={() => setVerificationSuccess(null)}
        title={
          verificationSuccess?.decision === "Approved"
            ? "Payment Approved Successfully!"
            : "Payment Rejected Successfully!"
        }
        description={
          verificationSuccess?.decision === "Approved"
            ? "The payment has been verified and its verification record has been saved."
            : "The payment has been rejected and its verification record has been saved."
        }
        buttonText="Continue"
        details={
          verificationSuccess && (
            <div className="payment-management__success-details">
              <div>
                <span>Order Number</span>
                <strong>{verificationSuccess.orderNumber}</strong>
              </div>
              <div>
                <span>Verification Decision</span>
                <strong>{verificationSuccess.decision}</strong>
              </div>
              <div>
                <span>Payment Status</span>
                <strong>{verificationSuccess.paymentStatus}</strong>
              </div>
            </div>
          )
        }
      />
    </div>
  );
}

export default PaymentManagementPage;
