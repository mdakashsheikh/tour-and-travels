import express from "express";
import { SSLCommerzController } from "./sslCommerz.controller";

const router = express.Router();

router.post("/success", SSLCommerzController.successPayment);

router.post("/fail", SSLCommerzController.failPayment);

router.post("/cancel", SSLCommerzController.cancelPayment);

export const SSLCommerzRoutes = router;
