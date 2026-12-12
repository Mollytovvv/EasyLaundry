
import { Router } from "express";
import {
  getOrderReceipt,
  getPendingPaymentList,
  verifyPayment,
} from "../controllers/admin-payment.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

// Admin authentication and authorization
router.use(authenticate);
router.use(authorizeRoles("Admin"));

// Get payments awaiting verification
router.get(
  "/pending",
  getPendingPaymentList
);

// Retrieve an order's latest receipt
router.get(
  "/orders/:id/receipt",
  getOrderReceipt
);

// Approve or reject a customer payment
router.post(
  "/orders/:id/verify",
  verifyPayment
);

export default router;
