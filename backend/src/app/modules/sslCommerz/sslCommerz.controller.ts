import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { SSLService } from "./sslCommerz.service";

const successPayment = catchAsync(async (req: Request, res: Response) => {
  const { transactionId, amount } = req.query;

  const result = await SSLService.handleSuccessPayment(
    transactionId as string,
    Number(amount),
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Payment successful",
    data: result,
  });
});

const failPayment = catchAsync(async (req: Request, res: Response) => {
  const { transactionId, amount } = req.query;

  const result = await SSLService.handleFailPayment(
    transactionId as string,
    Number(amount),
  );

  sendResponse(res, {
    statusCode: 200,
    success: false,
    message: "Payment failed",
    data: result,
  });
});

const cancelPayment = catchAsync(async (req: Request, res: Response) => {
  const { transactionId, amount } = req.query;

  const result = await SSLService.handleCancelPayment(
    transactionId as string,
    Number(amount),
  );

  sendResponse(res, {
    statusCode: 200,
    success: false,
    message: "Payment cancelled",
    data: result,
  });
});

export const SSLCommerzController = {
  successPayment,
  failPayment,
  cancelPayment,
};
