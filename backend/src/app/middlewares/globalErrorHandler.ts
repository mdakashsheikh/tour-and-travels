/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction, Request, Response } from "express"
import { envVars } from "../config/env"
import AppError from "../errorHelpers/AppError"

export const globalErrorHandler = ((err: any, req: Request, res: Response, next: NextFunction) => {
    
    let statusCode = 500
    let message = "Something went wrong!"
    let errorSources: any[] = []
    
    if(err.code === 11000) {
        const matchedArray = err.message.match(/"([^"]*)"/)
        statusCode = 400;
        message = `${matchedArray[1]} already exists!!`
    } 
    else if(err.name === "CastError") {
        statusCode = 400;
        message = "Invalid MongDB ObjectID. Please provide a valid id"
    }
    else if(err.name === "ZodError") {
        statusCode = 400
        message = "Zod Error"
    }
    else if(err.name === "ValidationError") {
        statusCode = 400
        const errors = Object.values(err.errors)
        
        errors.forEach((errorObject: any) => errorSources.push({
            path: errorObject.path,
            message: errorObject.message
        })) 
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
        err,
        stack: envVars.NODE_ENV === 'development' ? err.stack : null
    })
})