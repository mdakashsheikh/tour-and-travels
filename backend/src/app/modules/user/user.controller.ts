/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextFunction, Request, Response } from "express";
import httpStatus from 'http-status-codes'
import { UserServices } from "./user.service";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { JwtPayload } from "jsonwebtoken";
// import AppError from "../../errorHelpers/AppError";

const createUser = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    const user = await UserServices.createUserService(req.body)
        
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: 'User Created Successfully',
        data: user
    })
})

const updateUser = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    const userId = req.params.id as string;
    // const token = req.headers.authorization
    // const verifiedToken = verifyToken(token as string, envVars.JWT_ACCESS_SECRET) as JwtPayload
    
    const verifiedToken = req.user as JwtPayload;
    
    const payload = req.body;
    const user = await UserServices.updateUser(userId, payload, verifiedToken)
        
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: 'User Updated Successfully',
        data: user
    })
})

const getAllUsers = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const query = req.query;
    const result = await UserServices.getAllUsers(query as Record<string, string>);

    // res.status(httpStatus.OK).json({
    //     success: true,
    //     message: "All Users Retrieved Successfully",
    //     data: users
    // })
    sendResponse(res, {
        success: true,
        statusCode: httpStatus.CREATED,
        message: "All Users Retrieved Successfully",
        data: result.data,
        meta: result.meta
    })
})

const getMe = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    const decodedToken = req.user as JwtPayload
    const result = await UserServices.getMe(decodedToken.userId)
    
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: 'Your Profile Retrived Successfully',
        data: result.data
    })
})

const getSingleUser = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    const id = req.params.id;
    const result = await UserServices.getSingleUser(id as string)
    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "User Retrived Successfully",
        data: result.data
    })
})

export const UserControllers = {
    createUser,
    getAllUsers,
    updateUser,
    getMe,
    getSingleUser
}