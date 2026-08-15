import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { BookingService } from "./booking.service";

const createBooking = catchAsync(async(req: Request, res: Response) => {
    const booking = await BookingService.createBooking()
    
    
})