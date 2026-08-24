/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction, Request, Response } from "express"
import { envVars } from "../config/env"
import AppError from "../errorHelpers/AppError"
import { handlerDupliateError } from "../helpers/handleDuplicateError"
import { handlerCastError } from "../helpers/handleCastError"
import { handlerZodError } from "../helpers/handleZodError"
import { handlerValidationError } from "../helpers/handleValidationError"
import { TErrorSources } from "../interfaces/error.types"
import { deleteImageFromCloudinary } from "../config/cloudinary.config"


export const globalErrorHandler = async(err: any, req: Request, res: Response, next: NextFunction) => {
    if(envVars.NODE_ENV === 'development') {
        console.log(err)
    }
    
    if(req.file) {
        await deleteImageFromCloudinary(req.file.path)
    }
    
    if(req.files && Array.isArray(req.files) && Number(req.files?.length) > 0) {
        const imageUrls = (req.files as Express.Multer.File[]).map(file => file.path)
        
        await Promise.all(imageUrls.map(url => deleteImageFromCloudinary(url)))
    }
    
    let statusCode = 500
    let message = "Something went wrong!"
    let errorSources: TErrorSources[] = []
    
    if(err.code === 11000) {
        const simplifiedError = handlerDupliateError(err)
        statusCode = simplifiedError.statusCode;
        message = simplifiedError.message
    } 
    
    else if(err.name === "CastError") {
        const simplifiedError = handlerCastError(err)
        statusCode = simplifiedError.statusCode;
        message = simplifiedError.message
    }
    
    else if(err.name === "ZodError") {
        
        const simplifiedError = handlerZodError(err)
        statusCode = simplifiedError.statusCode
        message = simplifiedError.message
        errorSources = simplifiedError.errorSources ?? []
    }
    
    // Mongoose Validation Error
    else if(err.name === "ValidationError") {
        
        const simplifiedError = handlerValidationError(err)
        
        statusCode = simplifiedError.statusCode
        errorSources = simplifiedError.errorSources ?? []
        message = simplifiedError.message
    } 
    else if(err instanceof AppError) {
        statusCode = err.staticCode
        message = err.message
    } 
    else if(err instanceof Error) {
        statusCode = 500
        message = err.message
    }
    
    res.status(statusCode).json({
        success: false,
        message,
        errorSources,
        err: envVars.NODE_ENV === 'development' ? err : null,
        stack: envVars.NODE_ENV === 'development' ? err.stack : null
    })
}