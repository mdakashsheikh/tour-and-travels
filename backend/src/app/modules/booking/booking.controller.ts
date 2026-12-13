import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { BookingService } from "./booking.service";
import { JwtPayload } from "jsonwebtoken";
import { sendResponse } from "../../utils/sendResponse";
import { BOOKING_STATUS } from "./booking.interface";

const createBooking = catchAsync(async(req: Request, res: Response) => {
    const decodedToken = req.user as JwtPayload
    const booking = await BookingService.createBooking(req.body, decodedToken.userId)
    
    sendResponse(res, {
        statusCode: 201,
        success: true,
        message: "Booking created successfully!",
        data: booking
    })
})

const getAllBookings = catchAsync(async(req: Request, res: Response) => {
    const result = await BookingService.getAllBookings(req.query as Record<string, string>)

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Bookings retrieved successfully",
        data: result.data,
        meta: result.meta
    })
})

const updateBookingStatus = catchAsync(async(req: Request, res: Response) => {
    const booking = await BookingService.updateBookingStatus(req.params.id as string, req.body.status as BOOKING_STATUS)

    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Booking status updated",
        data: booking
    })
})

export const BookingController = {
    createBooking,
    getAllBookings,
    updateBookingStatus,
}