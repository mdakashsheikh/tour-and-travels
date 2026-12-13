/* eslint-disable @typescript-eslint/no-explicit-any */
import httpStatus from 'http-status-codes';
import AppError from "../../errorHelpers/AppError"
import { BOOKING_STATUS } from "../booking/booking.interface"
import { Booking } from "../booking/booking.model"
import { PAYMENT_STATUS } from "./payment.interface"
import { Payment } from "./payment.model"
import { ISSLCommerz } from '../sslCommerz/sslCommerz.interface';
import { SSLService } from '../sslCommerz/sslCommerz.service';
import { generatePdf, IInvoiceData } from '../../utils/invoice';
import { ITour } from '../tour/tour.interface';
import { IUser } from '../user/user.interface';
import { sendEmail } from '../../utils/sendEmail';
import { uploadBufferToCloudinary } from '../../config/cloudinary.config';
import { QueryBuilder } from '../../utils/QueryBuilder';

const initPayment = async(bookingId: string) => {
    const payment = await Payment.findOne({ booking: bookingId })
    
    if(!payment) {
        throw new AppError(httpStatus.NOT_FOUND, "Payment Not Found!")
    }
    
    const booking = await Booking.findById(payment.booking)
    
    const userAddress = (booking?.user as any).address
    const userEmail = (booking?.user as any).email
    const userPhoneNumber = (booking?.user as any).phone
    const userName = (booking?.user as any).name

    const sslPayload: ISSLCommerz = {
        address: userAddress,
        email: userEmail,
        phoneNumber: userPhoneNumber,
        name: userName,
        amount: payment.amount,
        transactionId: payment.transactionId
    }

    const sslPayment = await SSLService.sslPaymentInit(sslPayload)

    return {
        paymentUrl: sslPayment.GatewayPageURL
    }
}

const successPayment = async (query: Record<string, string>) => {
    const session = await Booking.startSession()

    try {
        session.startTransaction()

        const updatedPayment = await Payment.findOneAndUpdate(
            { transactionId: query.transactionId },
            {
                status: PAYMENT_STATUS.PAID
            },
            {
                returnDocument: "after",
                runValidators: true,
                session
            }
        )

        if (!updatedPayment) {
            throw new Error("Payment not found")
        }

        const updatedBooking = await Booking.findByIdAndUpdate(
            updatedPayment.booking,
            {
                status: BOOKING_STATUS.COMPLETE
            },
            {
                returnDocument: "after",
                runValidators: true,
                session
            }
        )
            .populate("tour", "title")
            .populate("user", "name email")

        if (!updatedBooking) {
            throw new AppError(
                404,
                "Booking not found"
            )
        }

        const user = updatedBooking.user as unknown as IUser
        const tour = updatedBooking.tour as unknown as ITour

        const invoiceData: IInvoiceData = {
            bookingDate: updatedBooking.createdAt as Date,
            guestCount: Number(updatedBooking.guestCount),
            totalAmount: updatedPayment.amount,
            tourTitle: tour.title,
            transactionId: updatedPayment.transactionId,
            userName: user.name
        }

        const pdfBuffer = await generatePdf(invoiceData)

        const cloudinaryResult = await uploadBufferToCloudinary(
            pdfBuffer,
            "invoice"
        )

        if (!cloudinaryResult) {
            throw new AppError(
                500,
                "Error uploading PDF"
            )
        }

        await Payment.findByIdAndUpdate(
            updatedPayment._id,
            {
                invoiceUrl: cloudinaryResult.secure_url
            },
            {
                runValidators: true,
                session
            }
        )

        await sendEmail({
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
        })

        await session.commitTransaction()

        return {
            success: true,
            message: "Payment Completed Successfully"
        }
    } catch (error) {
        if (session.inTransaction()) {
            await session.abortTransaction()
        }

        throw error
    } finally {
        await session.endSession()
    }
}

const failPayment = async(query: Record<string, string>) => {
    // Update Booking Status to Fail
    // Update Payment Status to Fail
    
    const session = await Booking.startSession()

    try {
        session.startTransaction()

        const updatedPayment = await Payment.findOneAndUpdate(
            { transactionId: query.transactionId },
            {
                status: PAYMENT_STATUS.FAILED
            },
            {
                returnDocument: "after",
                runValidators: true,
                session
            }
        )

        if (!updatedPayment) {
            throw new Error("Payment not found")
        }

        await Booking.findByIdAndUpdate(
            updatedPayment.booking,
            {
                status: BOOKING_STATUS.FAILED
            },
            {
                returnDocument: "after",
                runValidators: true,
                session
            }
        )
        
        await session.commitTransaction()

        return {
            success: false,
            message: "Payment Failed"
        }
    } catch (error) {
        await session.abortTransaction()
        throw error
    } finally {
        await session.endSession()
    }
}

const cancelPayment = async(query: Record<string, string>) => {
    // Update Booking Status to Cancel
    // Update Payment Status to Cancel
    
    const session = await Booking.startSession()

    try {
        session.startTransaction()

        const updatedPayment = await Payment.findOneAndUpdate(
            { transactionId: query.transactionId },
            {
                status: PAYMENT_STATUS.CANCELLED
            },
            {
                returnDocument: "after",
                runValidators: true,
                session
            }
        )

        if (!updatedPayment) {
            throw new Error("Payment not found")
        }

        await Booking.findByIdAndUpdate(
            updatedPayment.booking,
            {
                status: BOOKING_STATUS.CANCEL
            },
            {
                returnDocument: "after",
                runValidators: true,
                session
            }
        )
        
        await session.commitTransaction()

        return {
            success: false,
            message: "Payment Canceled"
        }
    } catch (error) {
        await session.abortTransaction()
        throw error
    } finally {
        await session.endSession()
    }
}

const getInvoiceDownloadUrl = async(paymentId: string) => {
    const payment = await Payment.findById(paymentId)
        .select("invoiceUrl")
        .orFail(new Error("Payment not found."))
        
    if(!payment) {
        throw new AppError(401, "Payment not found.")
    }
        
    if(!payment.invoiceUrl) {
        throw new AppError(401, "No invoice found.")
    }
    
    return payment.invoiceUrl
}

const getAllPayments = async (query: Record<string, string>) => {
    const queryBuilder = new QueryBuilder(
        Payment.find()
            .select("-paymentGatewayData")
            .populate({
                path: "booking",
                select: "status guestCount user tour",
                populate: [
                    { path: "user", select: "name email" },
                    { path: "tour", select: "title slug" },
                ],
            }),
        query
    )

    const payments = queryBuilder.filter().sort().paginate()

    const [data, meta] = await Promise.all([payments.build(), queryBuilder.getMeta()])

    return { data, meta }
}

export const PaymentService = {
    getAllPayments,
    initPayment,
    successPayment,
    failPayment,
    cancelPayment,
    getInvoiceDownloadUrl
}