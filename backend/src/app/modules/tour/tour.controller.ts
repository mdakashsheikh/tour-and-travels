/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { TourService } from "./tour.service";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from 'http-status-codes'
import { ITour } from "./tour.interface";

const createTour = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
   
    const payload: ITour = {
        ...req.body,
        images: (req.files as Express.Multer.File[]).map(file => file.path)
    }
   
    const result = await TourService.createTour(payload);
    
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Tour created Successfully",
        data: result
    })
})

const getAllTours = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    const query = req.query;
    const result = await TourService.getAllTours(query as Record<string, string>)
    
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Tours retrived Successfully!",
        data: result.data,
        meta: result.meta
    })
})

const updateTour = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id;
    
    const files = (req.files as Express.Multer.File[] | undefined) ?? []
    const payload: ITour = {
        ...req.body,
        // Only touch images when new files were uploaded; otherwise keep the existing ones.
        ...(files.length > 0 && { images: files.map(file => file.path) })
    }
    const result = await TourService.updateTour(id as string, payload)
    
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: 'Tour update Successfully!',
        data: result
    })
})

const deleteTour = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params
    const result = await TourService.deleteTour(id as string)
    
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Tour deleted Successfully!",
        data: result
    })
})

const getAllTourTypes =  catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    const result = await TourService.getAllTourTypes()
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Tour type retrived Successfully",
        data: result
    })
})

const createTourType = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    const { name } = req.body
    const result = await TourService.createTourType(req.body)
    
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: 'Tour type created Successfully',
        data: result
    })
})

const updateTourType = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params
    const { name } = req.body
    const result = await TourService.updateTourType(id as string, name)
    
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Tour type updated Successfully",
        data: result
    })
})

const deleteTourType = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params
    const result = await TourService.deleteTourType(id as string)
    
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Tour type deleted Successfully",
        data: result
    })
})

export const TourController = {
    createTour,
    getAllTours,
    updateTour,
    deleteTour,
    getAllTourTypes,
    createTourType,
    updateTourType,
    deleteTourType
}