
import { useMemo, useState } from "react";
import {
  CreditCard,
  PhilippinePeso,
  CheckCircle2,
  Clock3,
  XCircle,
  Search,
  Eye,
  MoreHorizontal,
  Download,
  Wallet,
  Banknote,
  Smartphone,
  X,
  Receipt,
  ShieldCheck,
  Image as ImageIcon,
  AlertCircle,
} from "lucide-react";

import "./PaymentManagementPage.css";

type PaymentStatus =
  | "For Verification"
  | "Verified"
  | "Rejected"
  | "Unpaid"
  | "Refunded";

type PaymentMethod = "GCash" | "Cash" | "Bank Transfer" | "Card";

type Payment = {
  id: string;
  orderId: string;
  customer: string;
  email: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  date: string;
  reference: string;
  receiptSubmitted: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
  rejectionReason?: string;
};

const initialPayments: Payment[] = [
  {
    id: "PAY-2026-001",
    orderId: "ORD-2026-001",
    customer: "Maria Santos",
    email: "maria.santos@email.com",
    amount: 450,
    method: "GCash",
    status: "For Verification",
    date: "2026-12-01",
    reference: "GC-872341901",
    receiptSubmitted: true,
  },
  {
    id: "PAY-2026-002",
    orderId: "ORD-2026-002",
    customer: "John Reyes",
    email: "john.reyes@email.com",
    amount: 320,
    method: "Cash",
    status: "Unpaid",
    date: "2026-12-01",
    reference: "CASH-2026-002",
    receiptSubmitted: false,
  },
  {
    id: "PAY-2026-003",
    orderId: "ORD-2026-003",
    customer: "Angela Cruz",
    email: "angela.cruz@email.com",
    amount: 680,
    method: "Bank Transfer",
    status: "Verified",
    date: "2026-11-30",
    reference: "BT-90381725",
    receiptSubmitted: true,
    verifiedBy: "Admin",
    verifiedAt: "2026-11-30 14:32",
  },
  {
    id: "PAY-2026-004",
    orderId: "ORD-2026-004",
    customer: "Sofia Mendoza",
    email: "sofia.mendoza@email.com",
    amount: 550,
    method: "GCash",
    status: "Verified",
    date: "2026-11-30",
    reference: "GC-872341902",
    receiptSubmitted: true,
    verifiedBy: "Admin",
    verifiedAt: "2026-11-30 16:10",
  },
  {
    id: "PAY-2026-005",
    orderId: "ORD-2026-005",
    customer: "Daniel Torres",
    email: "daniel.torres@email.com",
    amount: 280,
    method: "Card",
    status: "Rejected",
    date: "2026-11-29",
    reference: "CARD-551028",
    receiptSubmitted: false,
    rejectionReason: "Payment could not be confirmed.",
  },
  {
    id: "PAY-2026-006",
    orderId: "ORD-2026-006",
    customer: "Isabella Flores",
    email: "isabella.flores@email.com",
    amount: 720,
    method: "GCash",
    status: "For Verification",
    date: "2026-11-29",
    reference: "GC-872341903",
    receiptSubmitted: true,
  },
  {
    id: "PAY-2026-007",
    orderId: "ORD-2026-007",
    customer: "Kevin Bautista",
    email: "kevin.bautista@email.com",
    amount: 390,
    method: "Cash",
    status: "Refunded",
    date: "2026-11-28",
    reference: "CASH-2026-007",
    receiptSubmitted: false,
  },
  {
    id: "PAY-2026-008",
    orderId: "ORD-2026-008",
    customer: "Patricia Garcia",
    email: "patricia.garcia@email.com",
    amount: 850,
    method: "Bank Transfer",
    status: "Verified",
    date: "2026-11-27",
    reference: "BT-90381726",
    receiptSubmitted: true,
    verifiedBy: "Admin",
    verifiedAt: "2026-11-27 11:45",
  },
];

const paymentStatuses: PaymentStatus[] = [
  "For Verification",
  "Verified",
  "Rejected",
  "Unpaid",
  "Refunded",
];

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(date: string) {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-PH", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function getStatusClass(status: PaymentStatus) {
  switch (status) {
    case "For Verification":
      return "pending";
    case "Verified":
      return "paid";
    case "Rejected":
      return "failed";
    case "Unpaid":
      return "unpaid";
    case "Refunded":
      return "refunded";
  }
}

function PaymentManagementPage() {
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All Statuses");
  const [selectedMethod, setSelectedMethod] = useState("All Methods");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [openActionId, setOpenActionId] = useState<string | null>(null);

  const pendingPayments = payments.filter(
    (payment) => payment.status === "For Verification",
  );

  const statistics = useMemo(() => {
    const verifiedPayments = payments.filter(
      (payment) => payment.status === "Verified",
    );

    return [
      {
        label: "Total Transactions",
        value: payments.length.toString(),
        icon: CreditCard,
        color: "blue",
      },
      {
        label: "Verified Revenue",
        value: formatCurrency(
          verifiedPayments.reduce((total, payment) => total + payment.amount, 0),
        ),
        icon: PhilippinePeso,
        color: "green",
      },
      {
        label: "For Verification",
        value: pendingPayments.length.toString(),
        icon: Clock3,
        color: "orange",
      },
      {
        label: "Rejected Payments",
        value: payments
          .filter((payment) => payment.status === "Rejected")
          .length.toString(),
        icon: XCircle,
        color: "red",
      },
    ];
  }, [payments, pendingPayments.length]);

  const filteredPayments = useMemo(() => {
    return payments
      .filter((payment) => {
        const query = searchQuery.toLowerCase();

        const matchesSearch =
          payment.id.toLowerCase().includes(query) ||
          payment.orderId.toLowerCase().includes(query) ||
          payment.customer.toLowerCase().includes(query) ||
          payment.email.toLowerCase().includes(query) ||
          payment.reference.toLowerCase().includes(query);

        const matchesStatus =
          selectedStatus === "All Statuses" ||
          payment.status === selectedStatus;

        const matchesMethod =
          selectedMethod === "All Methods" ||
          payment.method === selectedMethod;

        const matchesDate = !selectedDate || payment.date === selectedDate;

        return (
          matchesSearch &&
          matchesStatus &&
          matchesMethod &&
          matchesDate
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [
    payments,
    searchQuery,
    selectedStatus,
    selectedMethod,
    selectedDate,
  ]);

  const updatePaymentStatus = (
    paymentId: string,
    status: PaymentStatus,
    rejectionReason?: string,
  ) => {
    const now = new Date().toLocaleString("en-PH", {
      dateStyle: "medium",
      timeStyle: "short",
    });

    setPayments((currentPayments) =>
      currentPayments.map((payment) => {
        if (payment.id !== paymentId) return payment;

        return {
          ...payment,
          status,
          verifiedBy: status === "Verified" ? "Admin (Demo)" : undefined,
          verifiedAt: status === "Verified" ? now : undefined,
          rejectionReason:
            status === "Rejected"
              ? rejectionReason || "Payment receipt was rejected."
              : undefined,
        };
      }),
    );

    setOpenActionId(null);

    setSelectedPayment((currentPayment) => {
      if (currentPayment?.id !== paymentId) return currentPayment;

      return {
        ...currentPayment,
        status,
        verifiedBy: status === "Verified" ? "Admin (Demo)" : undefined,
        verifiedAt: status === "Verified" ? now : undefined,
        rejectionReason:
          status === "Rejected"
            ? rejectionReason || "Payment receipt was rejected."
            : undefined,
      };
    });
  };

  const handleApprovePayment = (payment: Payment) => {
    if (
      payment.method !== "GCash" ||
      payment.status !== "For Verification" ||
      !payment.receiptSubmitted
    ) {
      return;
    }

    updatePaymentStatus(payment.id, "Verified");
  };

  const handleRejectPayment = (payment: Payment) => {
    if (
      payment.method !== "GCash" ||
      payment.status !== "For Verification"
    ) {
      return;
    }

    const reason = window.prompt(
      "Enter a reason for rejecting this payment:",
      "Unable to verify payment",
    );

    if (reason === null) return;

    updatePaymentStatus(
      payment.id,
      "Rejected",
      reason.trim() || "Unable to verify payment",
    );
  };

  const exportPayments = () => {
    const headers = [
      "Payment ID",
      "Order ID",
      "Customer",
      "Email",
      "Amount",
      "Payment Method",
      "Status",
      "Date",
      "Reference",
      "Verified By",
      "Verified At",
      "Rejection Reason",
    ];

    const rows = filteredPayments.map((payment) => [
      payment.id,
      payment.orderId,
      payment.customer,
      payment.email,
      payment.amount.toString(),
      payment.method,
      payment.status,
      payment.date,
      payment.reference,
      payment.verifiedBy || "",
      payment.verifiedAt || "",
      payment.rejectionReason || "",
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${value.replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "easylaundry-payments.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const getMethodIcon = (method: PaymentMethod) => {
    switch (method) {
      case "GCash":
        return Smartphone;
      case "Cash":
        return Banknote;
      case "Bank Transfer":
        return Wallet;
      case "Card":
        return CreditCard;
    }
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
            Review GCash receipts, verify customer payments, and track revenue.
          </p>
        </div>

        <button
          type="button"
          className="payment-management__export-button"
          onClick={exportPayments}
        >
          <Download size={16} />
          Export CSV
        </button>
      </section>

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
                <strong>{stat.value}</strong>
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
            <p>Review submitted GCash payments before confirming orders.</p>
          </div>

          <span className="payment-management__total">
            {pendingPayments.length} awaiting review
          </span>
        </div>

        {pendingPayments.length > 0 ? (
          <div className="payment-management__table-wrapper">
            <table className="payment-management__table">
              <thead>
                <tr>
                  <th>Payment / Order</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Reference</th>
                  <th>Submitted</th>
                  <th>Receipt</th>
                  <th>Review</th>
                </tr>
              </thead>

              <tbody>
                {pendingPayments.map((payment) => (
                  <tr key={payment.id}>
                    <td>
                      <div className="payment-management__payment-id">
                        <strong>{payment.id}</strong>
                        <span>{payment.orderId}</span>
                      </div>
                    </td>

                    <td>
                      <div className="payment-management__customer">
                        <strong>{payment.customer}</strong>
                        <span>{payment.email}</span>
                      </div>
                    </td>

                    <td>
                      <strong className="payment-management__amount">
                        {formatCurrency(payment.amount)}
                      </strong>
                    </td>

                    <td>{payment.reference}</td>

                    <td>{formatDate(payment.date)}</td>

                    <td>
                      <span className="payment-management__status payment-management__status--pending">
                        <span />
                        Submitted
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="payment-management__action-button"
                        aria-label={`Review ${payment.id}`}
                        onClick={() => setSelectedPayment(payment)}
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
            <CheckCircle2 size={30} />
            <strong>All payments reviewed</strong>
            <span>There are no payments waiting for verification.</span>
          </div>
        )}
      </section>

      {/* Transaction history */}
      <section className="payment-management__panel">
        <div className="payment-management__panel-header">
          <div>
            <h3>Transaction History</h3>
            <p>Review payment records and verification results.</p>
          </div>

          <span className="payment-management__total">
            {filteredPayments.length} of {payments.length} transactions
          </span>
        </div>

        <div className="payment-management__toolbar">
          <div className="payment-management__search">
            <Search size={17} />

            <input
              type="search"
              placeholder="Search payment, order, customer, or reference..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <select
            className="payment-management__filter"
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            aria-label="Filter by payment status"
          >
            <option>All Statuses</option>
            {paymentStatuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>

          <select
            className="payment-management__filter"
            value={selectedMethod}
            onChange={(event) => setSelectedMethod(event.target.value)}
            aria-label="Filter by payment method"
          >
            <option>All Methods</option>
            <option>GCash</option>
            <option>Cash</option>
            <option>Bank Transfer</option>
            <option>Card</option>
          </select>

          <input
            className="payment-management__date-filter"
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
            aria-label="Filter by payment date"
          />
        </div>

        <div className="payment-management__table-wrapper">
          <table className="payment-management__table">
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Payment Method</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredPayments.map((payment) => {
                const MethodIcon = getMethodIcon(payment.method);
                const statusClass = getStatusClass(payment.status);

                return (
                  <tr key={payment.id}>
                    <td>
                      <div className="payment-management__payment-id">
                        <strong>{payment.id}</strong>
                        <span>{payment.orderId}</span>
                      </div>
                    </td>

                    <td>
                      <div className="payment-management__customer">
                        <strong>{payment.customer}</strong>
                        <span>{payment.email}</span>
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
                          <MethodIcon size={15} />
                        </span>
                        <span>{payment.method}</span>
                      </div>
                    </td>

                    <td>
                      <span className="payment-management__date">
                        {formatDate(payment.date)}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`payment-management__status payment-management__status--${statusClass}`}
                      >
                        <span />
                        {payment.status}
                      </span>
                    </td>

                    <td>
                      <div className="payment-management__actions">
                        <button
                          type="button"
                          className="payment-management__action-button"
                          aria-label={`View ${payment.id}`}
                          onClick={() => setSelectedPayment(payment)}
                        >
                          <Eye size={15} />
                        </button>

                        <div className="payment-management__action-wrapper">
                          <button
                            type="button"
                            className="payment-management__action-button"
                            aria-label={`More actions for ${payment.id}`}
                            aria-expanded={openActionId === payment.id}
                            onClick={() =>
                              setOpenActionId(
                                openActionId === payment.id ? null : payment.id,
                              )
                            }
                          >
                            <MoreHorizontal size={18} />
                          </button>

                          {openActionId === payment.id && (
                            <div className="payment-management__action-menu">
                              <strong>Payment Actions</strong>

                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedPayment(payment);
                                  setOpenActionId(null);
                                }}
                              >
                                Review Details
                              </button>

                              {payment.status === "For Verification" && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleApprovePayment(payment)
                                    }
                                  >
                                    Approve Payment
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRejectPayment(payment)
                                    }
                                  >
                                    Reject Payment
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredPayments.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className="payment-management__empty">
                      <Receipt size={30} />
                      <strong>No transactions found</strong>
                      <span>
                        Try changing your search or filter criteria.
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
            Showing {filteredPayments.length} of {payments.length} transactions
          </span>

          <button
            type="button"
            className="payment-management__clear-filter"
            onClick={() => {
              setSearchQuery("");
              setSelectedStatus("All Statuses");
              setSelectedMethod("All Methods");
              setSelectedDate("");
            }}
          >
            Clear Filters
          </button>
        </div>
      </section>

      {/* Payment review modal */}
      {selectedPayment && (
        <div
          className="payment-management__modal-overlay"
          onClick={() => setSelectedPayment(null)}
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
                <p>{selectedPayment.id}</p>
              </div>

              <button
                type="button"
                className="payment-management__modal-close"
                onClick={() => setSelectedPayment(null)}
                aria-label="Close payment details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="payment-management__modal-body">
              <div className="payment-management__amount-summary">
                <span>Amount Submitted</span>
                <strong>{formatCurrency(selectedPayment.amount)}</strong>

                <span
                  className={`payment-management__status payment-management__status--${getStatusClass(selectedPayment.status)}`}
                >
                  <span />
                  {selectedPayment.status}
                </span>
              </div>

              {selectedPayment.status === "For Verification" && (
                <div className="payment-management__receipt-placeholder">
                  <div>
                    <ImageIcon size={28} />
                  </div>
                  <strong>Submitted Payment Receipt</strong>
                  <span>
                    Receipt image preview will be displayed here once the
                    backend stores and returns the customer's uploaded file.
                  </span>
                  <small>
                    Demo mode: receipt image is not connected yet.
                  </small>
                </div>
              )}

              <div className="payment-management__details-section">
                <h4>Customer Information</h4>

                <div className="payment-management__detail-row">
                  <span>Customer Name</span>
                  <strong>{selectedPayment.customer}</strong>
                </div>

                <div className="payment-management__detail-row">
                  <span>Email Address</span>
                  <strong>{selectedPayment.email}</strong>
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
                  <strong>{selectedPayment.method}</strong>
                </div>

                <div className="payment-management__detail-row">
                  <span>Reference Number</span>
                  <strong>{selectedPayment.reference}</strong>
                </div>

                <div className="payment-management__detail-row">
                  <span>Transaction Date</span>
                  <strong>{formatDate(selectedPayment.date)}</strong>
                </div>

                <div className="payment-management__detail-row">
                  <span>Receipt Submitted</span>
                  <strong>
                    {selectedPayment.receiptSubmitted ? "Yes" : "No"}
                  </strong>
                </div>
              </div>

              {selectedPayment.verifiedBy && (
                <div className="payment-management__details-section">
                  <h4>Verification Record</h4>

                  <div className="payment-management__detail-row">
                    <span>Verified By</span>
                    <strong>{selectedPayment.verifiedBy}</strong>
                  </div>

                  <div className="payment-management__detail-row">
                    <span>Verified At</span>
                    <strong>{selectedPayment.verifiedAt}</strong>
                  </div>
                </div>
              )}

              {selectedPayment.rejectionReason && (
                <div className="payment-management__details-section">
                  <h4>Rejection Reason</h4>
                  <p>{selectedPayment.rejectionReason}</p>
                </div>
              )}

              {selectedPayment.status === "For Verification" && (
                <div className="payment-management__verification-notice">
                  <AlertCircle size={17} />
                  <span>
                    Confirm that the payment was actually received in the
                    business GCash account before approving.
                  </span>
                </div>
              )}

              <div className="payment-management__modal-actions">
                {selectedPayment.status === "For Verification" &&
                  selectedPayment.method === "GCash" && (
                    <>
                      <button
                        type="button"
                        className="payment-management__mark-paid"
                        onClick={() => handleApprovePayment(selectedPayment)}
                      >
                        <ShieldCheck size={15} />
                        Approve Payment
                      </button>

                      <button
                        type="button"
                        className="payment-management__reject-button"
                        onClick={() => handleRejectPayment(selectedPayment)}
                      >
                        <XCircle size={15} />
                        Reject
                      </button>
                    </>
                  )}

                <button
                  type="button"
                  className="payment-management__close-button"
                  onClick={() => setSelectedPayment(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default PaymentManagementPage;
