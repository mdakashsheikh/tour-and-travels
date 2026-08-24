/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { DivisionService } from "./division.service";
import { sendResponse } from "../../utils/sendResponse";
import { file } from "zod";
import { IDivision } from "./division.interface";


const createDivision = catchAsync(async(req: Request, res: Response, next: NextFunction) => {

    const payload: IDivision = {
        ...req.body,
        thumbnail: req.file?.path
    }
    const result = await DivisionService.createDivision(payload)
    
    sendResponse(res, {
        statusCode: 201,
        success: true,
        message: "Division is created!",
        data: result
    })
})

const getAllDivision = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    
    const results = await DivisionService.getAllDivision();
    
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "All Devision Retrived",
        data: results.data,
        meta: results.meta
    })
})

const getSingleDivision = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    
    const slug = req.params.slug;
    
    const result = await DivisionService.getSingleDivision(slug as string)
    
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Single Division Retrived",
        data: result.data
    })
})

const updateDivision = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id;
    const payload: IDivision = {
        ...req.body,
        thumbnail: req.file?.path
    }
    const result = await DivisionService.updateDivision(id as string, payload)
    
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Division updated",
        data: result
    })
})

const deleteDivision = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id;
    const result = await DivisionService.deleteDivision(id as string)
    
    sendResponse(res, {
        statusCode: 200,
        success: true,
        message: "Division deleted",
        data: result
    })
})

export const DivisionController = {
    createDivision,
    getAllDivision,
    getSingleDivision,
    updateDivision,
    deleteDivision
}