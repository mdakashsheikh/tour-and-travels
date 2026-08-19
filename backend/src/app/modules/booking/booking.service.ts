import AppError from "../../errorHelpers/AppError";
import { User } from "../user/user.model";
import { BOOKING_STATUS, IBooking } from "./booking.interface";
import httpStatus from "http-status-codes"
import { Booking } from "./booking.model";
import { Payment } from "../payment/payment.model";
import { PAYMENT_STATUS } from "../payment/payment.interface";
import { Tour } from "../tour/tour.model";

const getTransactionId = () => {
    return `tran_${Date.now()}_${Math.floor( Math.random() * 1000 )}`
}

const createBooking = async(payload: Partial<IBooking>, userId: string) => {
    const user = await User.findById(userId)
    
    const transactionId = getTransactionId()
    
    if(!user?.phone || !user?.address) {
        throw new AppError(httpStatus.BAD_REQUEST, "Please Update Your Profile to Book a Tour.")
    }
    
    const tour = await Tour.findById(payload.tour)
    
    const booking = await Booking.create({
        user: userId,
        status: BOOKING_STATUS.PENDING,
        ...payload
    })
    
    const payment = await Payment.create({
        booking: booking._id,
        status: PAYMENT_STATUS.UNPAID,
        transactionId: transactionId
    })
    
    return { }
}

export const BookingService = {
    createBooking
}