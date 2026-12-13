/* eslint-disable @typescript-eslint/no-explicit-any */
import AppError from "../../errorHelpers/AppError";
import { User } from "../user/user.model";
import { BOOKING_STATUS, IBooking } from "./booking.interface";
import httpStatus from "http-status-codes"
import { Booking } from "./booking.model";
import { Payment } from "../payment/payment.model";
import { PAYMENT_STATUS } from "../payment/payment.interface";
import { Tour } from "../tour/tour.model";
import { SSLService } from "../sslCommerz/sslCommerz.service";
import { ISSLCommerz } from "../sslCommerz/sslCommerz.interface";
import { getTransactionId } from "../../utils/getTransactionId";
import { QueryBuilder } from "../../utils/QueryBuilder";

const createBooking = async(payload: Partial<IBooking>, userId: string) => {
    const transactionId = getTransactionId()

    const session = await Booking.startSession()

    session.startTransaction()

    try {
        const user = await User.findById(userId)

        if(!user?.phone || !user?.address) {
            throw new AppError(httpStatus.BAD_REQUEST, "Please Update Your Profile to Book a Tour.")
        }

        const tour = await Tour.findById(payload.tour).select("costFrom")

        if(!tour?.costFrom) {
            throw new AppError(httpStatus.BAD_REQUEST, "No Tour Cost Found!")
        }

        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
        const amount = Number(tour.costFrom) * Number(payload.guestCount!)

        const booking = await Booking.create([{
            ...payload,
            user: user._id,
            status: BOOKING_STATUS.PENDING,
        }], { session })

        const payment = await Payment.create([{
            booking: booking[0]._id,
            status: PAYMENT_STATUS.UNPAID,
            transactionId: transactionId,
            amount: amount
        }], { session })

        const updatedBooking = await Booking
            .findByIdAndUpdate(
                booking[0]._id, 
                { payment: payment[0]._id },
                { returnDocument: "after", runValidators: true, session }
            )
            .populate("user", "name email phone address")
            .populate("tour", "title costFrom")
            .populate("payment")

        const userAddress = (updatedBooking?.user as any).address
        const userEmail = (updatedBooking?.user as any).email
        const userPhoneNumber = (updatedBooking?.user as any).phone
        const userName = (updatedBooking?.user as any).name

        const sslPayload: ISSLCommerz = {
            address: userAddress,
            email: userEmail,
            phoneNumber: userPhoneNumber,
            name: userName,
            amount: amount,
            transactionId: transactionId
        }

        const sslPayment = await SSLService.sslPaymentInit(sslPayload)
        
        await session.commitTransaction()
        session.endSession()

        return {
            paymentUrl: sslPayment.GatewayPageURL,
            booking: updatedBooking
        } 

    } catch (error) {
        await session.abortTransaction()
        session.endSession()
        // throw new AppError(httpStatus.BAD_REQUEST, error)
        throw error
    }
}

const getUserBookings = async() => {
    
    return {}
}

const getBookingById = async() => {
    
    return {}
}

const updateBookingStatus = async(id: string, status: BOOKING_STATUS) => {
    const booking = await Booking.findByIdAndUpdate(id, { status }, { returnDocument: "after", runValidators: true })

    if (!booking) {
        throw new AppError(httpStatus.NOT_FOUND, "Booking not found")
    }

    return booking
}

const getAllBookings = async(query: Record<string, string>) => {
    const queryBuilder = new QueryBuilder(
        Booking.find()
            .populate("user", "name email phone")
            .populate("tour", "title slug costFrom")
            .populate("payment", "status amount transactionId invoiceUrl"),
        query
    )

    const bookings = queryBuilder.filter().sort().paginate()

    const [data, meta] = await Promise.all([bookings.build(), queryBuilder.getMeta()])

    return { data, meta }
}

export const BookingService = {
    createBooking,
    getUserBookings,
    getBookingById,
    updateBookingStatus,
    getAllBookings,
}
