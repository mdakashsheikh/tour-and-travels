"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const http_status_codes_1 = __importDefault(require("http-status-codes"));
const AppError_1 = __importDefault(require("../../errorHelpers/AppError"));
const booking_interface_1 = require("../booking/booking.interface");
const booking_model_1 = require("../booking/booking.model");
const payment_interface_1 = require("./payment.interface");
const payment_model_1 = require("./payment.model");
const sslCommerz_service_1 = require("../sslCommerz/sslCommerz.service");
const invoice_1 = require("../../utils/invoice");
const sendEmail_1 = require("../../utils/sendEmail");
const cloudinary_config_1 = require("../../config/cloudinary.config");
const initPayment = (bookingId) => __awaiter(void 0, void 0, void 0, function* () {
    const payment = yield payment_model_1.Payment.findOne({ booking: bookingId });
    if (!payment) {
        throw new AppError_1.default(http_status_codes_1.default.NOT_FOUND, "Payment Not Found!");
    }
    const booking = yield booking_model_1.Booking.findById(payment.booking);
    const userAddress = (booking === null || booking === void 0 ? void 0 : booking.user).address;
    const userEmail = (booking === null || booking === void 0 ? void 0 : booking.user).email;
    const userPhoneNumber = (booking === null || booking === void 0 ? void 0 : booking.user).phone;
    const userName = (booking === null || booking === void 0 ? void 0 : booking.user).name;
    const sslPayload = {
        address: userAddress,
        email: userEmail,
        phoneNumber: userPhoneNumber,
        name: userName,
        amount: payment.amount,
        transactionId: payment.transactionId
    };
    const sslPayment = yield sslCommerz_service_1.SSLService.sslPaymentInit(sslPayload);
    return {
        paymentUrl: sslPayment.GatewayPageURL
    };
});
const successPayment = (query) => __awaiter(void 0, void 0, void 0, function* () {
    const session = yield booking_model_1.Booking.startSession();
    try {
        session.startTransaction();
        const updatedPayment = yield payment_model_1.Payment.findOneAndUpdate({ transactionId: query.transactionId }, {
            status: payment_interface_1.PAYMENT_STATUS.PAID
        }, {
            returnDocument: "after",
            runValidators: true,
            session
        });
        if (!updatedPayment) {
            throw new Error("Payment not found");
        }
        const updatedBooking = yield booking_model_1.Booking.findByIdAndUpdate(updatedPayment.booking, {
            status: booking_interface_1.BOOKING_STATUS.COMPLETE
        }, {
            returnDocument: "after",
            runValidators: true,
            session
        })
            .populate("tour", "title")
            .populate("user", "name email");
        if (!updatedBooking) {
            throw new AppError_1.default(404, "Booking not found");
        }
        const user = updatedBooking.user;
        const tour = updatedBooking.tour;
        const invoiceData = {
            bookingDate: updatedBooking.createdAt,
            guestCount: Number(updatedBooking.guestCount),
            totalAmount: updatedPayment.amount,
            tourTitle: tour.title,
            transactionId: updatedPayment.transactionId,
            userName: user.name
        };
        const pdfBuffer = yield (0, invoice_1.generatePdf)(invoiceData);
        const cloudinaryResult = yield (0, cloudinary_config_1.uploadBufferToCloudinary)(pdfBuffer, "invoice");
        if (!cloudinaryResult) {
            throw new AppError_1.default(500, "Error uploading PDF");
        }
        yield payment_model_1.Payment.findByIdAndUpdate(updatedPayment._id, {
            invoiceUrl: cloudinaryResult.secure_url
        }, {
            runValidators: true,
            session
        });
        yield (0, sendEmail_1.sendEmail)({
            to: user.email,
            subject: "Your Booking Invoice",
            templateName: "invoice",
            templateData: invoiceData,
            attachments: [
                {
                    fileName: "invoice.pdf",
                    content: pdfBuffer,
                    contentType: "application/pdf"
                }
            ]
        });
        yield session.commitTransaction();
        return {
            success: true,
            message: "Payment Completed Successfully"
        };
    }
    catch (error) {
        if (session.inTransaction()) {
            yield session.abortTransaction();
        }
        throw error;
    }
    finally {
        yield session.endSession();
    }
});
const failPayment = (query) => __awaiter(void 0, void 0, void 0, function* () {
    // Update Booking Status to Fail
    // Update Payment Status to Fail
    const session = yield booking_model_1.Booking.startSession();
    try {
        session.startTransaction();
        const updatedPayment = yield payment_model_1.Payment.findOneAndUpdate({ transactionId: query.transactionId }, {
            status: payment_interface_1.PAYMENT_STATUS.FAILED
        }, {
            returnDocument: "after",
            runValidators: true,
            session
        });
        if (!updatedPayment) {
            throw new Error("Payment not found");
        }
        yield booking_model_1.Booking.findByIdAndUpdate(updatedPayment.booking, {
            status: booking_interface_1.BOOKING_STATUS.FAILED
        }, {
            returnDocument: "after",
            runValidators: true,
            session
        });
        yield session.commitTransaction();
        return {
            success: false,
            message: "Payment Failed"
        };
    }
    catch (error) {
        yield session.abortTransaction();
        throw error;
    }
    finally {
        yield session.endSession();
    }
});
const cancelPayment = (query) => __awaiter(void 0, void 0, void 0, function* () {
    // Update Booking Status to Cancel
    // Update Payment Status to Cancel
    const session = yield booking_model_1.Booking.startSession();
    try {
        session.startTransaction();
        const updatedPayment = yield payment_model_1.Payment.findOneAndUpdate({ transactionId: query.transactionId }, {
            status: payment_interface_1.PAYMENT_STATUS.CANCELLED
        }, {
            returnDocument: "after",
            runValidators: true,
            session
        });
        if (!updatedPayment) {
            throw new Error("Payment not found");
        }
        yield booking_model_1.Booking.findByIdAndUpdate(updatedPayment.booking, {
            status: booking_interface_1.BOOKING_STATUS.CANCEL
        }, {
            returnDocument: "after",
            runValidators: true,
            session
        });
        yield session.commitTransaction();
        return {
            success: false,
            message: "Payment Canceled"
        };
    }
    catch (error) {
        yield session.abortTransaction();
        throw error;
    }
    finally {
        yield session.endSession();
    }
});
const getInvoiceDownloadUrl = (paymentId) => __awaiter(void 0, void 0, void 0, function* () {
    const payment = yield payment_model_1.Payment.findById(paymentId)
        .select("invoiceUrl")
        .orFail(new Error("Payment not found."));
    if (!payment) {
        throw new AppError_1.default(401, "Payment not found.");
    }
    if (!payment.invoiceUrl) {
        throw new AppError_1.default(401, "No invoice found.");
    }
    return payment.invoiceUrl;
});
exports.PaymentService = {
    initPayment,
    successPayment,
    failPayment,
    cancelPayment,
    getInvoiceDownloadUrl
};
