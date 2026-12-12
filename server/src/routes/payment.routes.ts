
import { Router } from "express";
import { submitReceipt } from "../controllers/payment.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import { uploadReceipt } from "../middleware/receipt-upload.middleware.js";

const router = Router();

router.use(authenticate);
router.use(authorizeRoles("Customer"));

router.post(
  "/orders/:id/receipt",
  uploadReceipt,
  submitReceipt
);

export default router;
