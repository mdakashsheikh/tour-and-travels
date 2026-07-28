import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { TourService } from "./tour.service";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from 'http-status-codes'

const createTour = catchAsync(async(req: Request, res: Response) => {
    const result = await TourService.createTour(req.body);
    
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Tour created Successfully",
        data: result
    })
})

export const TourController = {
    createTour
}