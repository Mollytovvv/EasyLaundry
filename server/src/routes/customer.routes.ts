
import { Router } from "express";
import {
  createOrder,
  getDashboard,
  getOrderDetails,
  getOrders,
} from "../controllers/customer.controller.js";
import { getCustomerPayment } from "../controllers/customer-payment.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

router.use(authenticate);
router.use(authorizeRoles("Customer"));

router.get("/dashboard", getDashboard);

router.get("/orders", getOrders);

router.post("/orders", createOrder);

// Retrieve payment details and latest receipt for an order
router.get("/orders/:id/payment", getCustomerPayment);

router.get("/orders/:id", getOrderDetails);

export default router;
