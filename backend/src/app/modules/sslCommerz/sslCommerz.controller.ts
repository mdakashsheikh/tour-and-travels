import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";

const successPayment = catchAsync(async (req: Request, res: Response) => {
  const { transactionId, amount, status } = req.query;

  console.log("SSLCommerz Success:", {
    transactionId,
    amount,
    status,
  });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Payment successful",
    data: {
      transactionId,
      amount,
      status,
    },
  });
});

const failPayment = catchAsync(async (req: Request, res: Response) => {
  const { transactionId, amount, status } = req.query;

  console.log("SSLCommerz Failed:", {
    transactionId,
    amount,
    status,
  });

  sendResponse(res, {
    statusCode: 200,
    success: false,
    message: "Payment failed",
    data: {
      transactionId,
      amount,
      status,
    },
  });
});

const cancelPayment = catchAsync(async (req: Request, res: Response) => {
  const { transactionId, amount, status } = req.query;

  console.log("SSLCommerz Cancelled:", {
    transactionId,
    amount,
    status,
  });

  sendResponse(res, {
    statusCode: 200,
    success: false,
    message: "Payment cancelled",
    data: {
      transactionId,
      amount,
      status,
    },
  });
});

export const SSLCommerzController = {
  successPayment,
  failPayment,
  cancelPayment,
};
