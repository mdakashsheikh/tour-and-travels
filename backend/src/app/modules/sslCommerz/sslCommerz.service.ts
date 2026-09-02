/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-explicit-any */

import httpStatus from "http-status-codes";
import axios from "axios";

import { envVars } from "../../config/env";
import AppError from "../../errorHelpers/AppError";

import {
  ISSLCommerz,
  ISSLCommerzPaymentResponse,
} from "./sslCommerz.interface";

import { Payment } from "../payment/payment.model";
import { PAYMENT_STATUS } from "../payment/payment.interface";

import { Booking } from "../booking/booking.model";
import { BOOKING_STATUS } from "../booking/booking.interface";

const sslPaymentInit = async (payload: ISSLCommerz) => {
  try {
    const data = {
      store_id: envVars.SSL.SSL_STORE_ID,
      store_passwd: envVars.SSL.SSL_STORE_PASS,

      total_amount: payload.amount,
      currency: "BDT",

      tran_id: payload.transactionId,

      success_url: `${envVars.SSL.SSL_SUCCESS_BACKEND_URL}?transactionId=${payload.transactionId}&amount=${payload.amount}&status=success`,

      fail_url: `${envVars.SSL.SSL_FAIL_BACKEND_URL}?transactionId=${payload.transactionId}&amount=${payload.amount}&status=fail`,

      cancel_url: `${envVars.SSL.SSL_CANCEL_BACKEND_URL}?transactionId=${payload.transactionId}&amount=${payload.amount}&status=cancel`,

      shipping_method: "N/A",

      product_name: "Tour",
      product_category: "Service",
      product_profile: "General",

      cus_name: payload.name,
      cus_email: payload.email,
      cus_add1: payload.address,
      cus_add2: "N/A",
      cus_city: "Dhaka",
      cus_state: "Dhaka",
      cus_postcode: "1000",
      cus_country: "Bangladesh",
      cus_phone: payload.phoneNumber,
      cus_fax: "01711223344",

      ship_name: "N/A",
      ship_add1: "N/A",
      ship_add2: "N/A",
      ship_city: "N/A",
      ship_state: "N/A",
      ship_postcode: "1000",
      ship_country: "N/A",
    };

    const response = await axios({
      method: "POST",
      url: envVars.SSL.SSL_PAYMENT_API,
      data: data,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    return response.data;
  } catch (error: any) {
    console.log("Payment Error Occured", error);

    throw new AppError(httpStatus.BAD_REQUEST, error.message);
  }
};

/*
 * Verify payment with SSLCommerz
 */
const validatePayment = async (transactionId: string, amount: number) => {
  try {
    const response = await axios.get<ISSLCommerzPaymentResponse>(
      envVars.SSL.SSL_VALIDATION_API,
      {
        params: {
          val_id: transactionId,
          store_id: envVars.SSL.SSL_STORE_ID,
          store_passwd: envVars.SSL.SSL_STORE_PASS,
          format: "json",
        },
      },
    );

    const paymentData = response.data;

    if (!paymentData) {
      throw new AppError(httpStatus.BAD_REQUEST, "Payment validation failed!");
    }

    if (paymentData.status !== "VALID") {
      throw new AppError(httpStatus.BAD_REQUEST, "Payment is not valid!");
    }

    if (paymentData.tran_id !== transactionId) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Transaction ID does not match!",
      );
    }

    if (Number(paymentData.amount) !== Number(amount)) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Payment amount does not match!",
      );
    }

    return paymentData;
  } catch (error: any) {
    console.log("Payment Validation Error:", error);

    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError(httpStatus.BAD_REQUEST, error.message);
  }
};

/*
 * Handle successful payment
 */
const handleSuccessPayment = async (transactionId: string, amount: number) => {
  const paymentData = await validatePayment(transactionId, amount);

  const payment = await Payment.findOne({
    transactionId,
  });

  if (!payment) {
    throw new AppError(httpStatus.NOT_FOUND, "Payment not found!");
  }

  if (Number(payment.amount) !== Number(amount)) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Payment amount does not match!",
    );
  }

  payment.status = PAYMENT_STATUS.PAID;
  payment.paymentGatewayData = paymentData;

  await payment.save();

  const booking = await Booking.findById(payment.booking);

  if (!booking) {
    throw new AppError(httpStatus.NOT_FOUND, "Booking not found!");
  }

  /*
   * Keep booking PENDING after payment.
   *
   * COMPLETE should normally mean the tour/booking
   * itself has been completed, not merely paid.
   */
  booking.status = BOOKING_STATUS.PENDING;

  await booking.save();

  return {
    payment,
    booking,
  };
};

/*
 * Handle failed payment
 */
const handleFailPayment = async (transactionId: string, amount: number) => {
  const payment = await Payment.findOne({
    transactionId,
  });

  if (!payment) {
    throw new AppError(httpStatus.NOT_FOUND, "Payment not found!");
  }

  if (Number(payment.amount) !== Number(amount)) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Payment amount does not match!",
    );
  }

  payment.status = PAYMENT_STATUS.FAILED;

  await payment.save();

  const booking = await Booking.findById(payment.booking);

  if (!booking) {
    throw new AppError(httpStatus.NOT_FOUND, "Booking not found!");
  }

  booking.status = BOOKING_STATUS.FAILED;

  await booking.save();

  return {
    payment,
    booking,
  };
};

/*
 * Handle cancelled payment
 */
const handleCancelPayment = async (transactionId: string, amount: number) => {
  const payment = await Payment.findOne({
    transactionId,
  });

  if (!payment) {
    throw new AppError(httpStatus.NOT_FOUND, "Payment not found!");
  }

  if (Number(payment.amount) !== Number(amount)) {
    throw new AppError(
      httpStatus.BAD_REQUEST,
      "Payment amount does not match!",
    );
  }

  payment.status = PAYMENT_STATUS.CANCELLED;

  await payment.save();

  const booking = await Booking.findById(payment.booking);

  if (!booking) {
    throw new AppError(httpStatus.NOT_FOUND, "Booking not found!");
  }

  booking.status = BOOKING_STATUS.CANCEL;

  await booking.save();

  return {
    payment,
    booking,
  };
};

export const SSLService = {
  sslPaymentInit,
  validatePayment,
  handleSuccessPayment,
  handleFailPayment,
  handleCancelPayment,
};

