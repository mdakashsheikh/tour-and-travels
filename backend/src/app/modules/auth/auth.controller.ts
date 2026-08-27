/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-useless-assignment */
/* eslint-disable @typescript-eslint/no-unused-vars */
import httpStatus from 'http-status-codes';
import { NextFunction, Request, Response } from 'express';
import { catchAsync } from "../../utils/catchAsync"
import { sendResponse } from '../../utils/sendResponse';
import { AuthServices } from './auth.service';
import AppError from '../../errorHelpers/AppError';
import { setAuthCookie } from '../../utils/setCookie';
import { createUserToken } from '../../utils/userTokens';
import { envVars } from '../../config/env';
import { JwtPayload } from 'jsonwebtoken';
import passport from 'passport';

const credentialsLogin = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    // const loginInfo = await AuthServices.credentialsLogin(req.body)
    
    passport.authenticate('local', async(error: any, user: any, info: any) => {
        
        if(error) {
            // return next(error)
            return next(new AppError(error.statusCode || 401, error.message))
            // return new AppError(401, error)
        }
        
        if(!user) {
            // throw new AppError(401, info.message)
            return next(new AppError(info.statusCode || 401, info.message))
        }
        
        const userTokens = await createUserToken(user)
        
        // delete user.toObject().password
        const { password: pass, ...rest } = user.toObject()
        
        setAuthCookie(res, userTokens)
    
        sendResponse(res, {
            success: true,
            statusCode: httpStatus.OK,
            message: "User Logged In Successfully",
            data: {
                accessToken: userTokens.accessToken,
                refreshToken: userTokens.refreshToken,
                user: rest
            }
        })
        
    })(req, res, next)
    
    // res.cookie("accessToken", loginInfo.accessToken, {
    //     httpOnly: true,
    //     secure: false,
    // })
    
    
    // res.cookie("refreshToken", loginInfo.refreshToken, {
    //     httpOnly: true,
    //     secure: false,
    
    // }) 
})

const getNewAccessToken = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    const refreshToken =  req.cookies.refreshToken
    if(!refreshToken) {
        throw new AppError(httpStatus.BAD_REQUEST, "No refresh token received from cookies")
    }
    const tokenInfo = await AuthServices.getNewAccessToken(refreshToken)
    
    // res.cookie("accessToken", tokenInfo.accessToken, {
    //     httpOnly: true,
    //     secure: false,
    // })
    
    setAuthCookie(res, tokenInfo)
    
    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "New Access Token Retrived Successfully",
        data: tokenInfo
    })
})

const logout = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    
    res.clearCookie("accessToken", {
        httpOnly: true,
        secure: false,
        sameSite: "lax"
    })
    
    res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: false,
        sameSite: "lax"
    })
    
    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Successfully Logout",
        data: null
    })
})

const changePassword = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    
    const newPassword = req.body.newPassword;
    const oldPassword = req.body.oldPassword
    const decodedToken = req.user;
    
    await AuthServices.resetPassword(oldPassword, newPassword, decodedToken as JwtPayload)
    
    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Password Change Successfully!",
        data: null
    })
})

const resetPassword = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    
    const newPassword = req.body.newPassword;
    const oldPassword = req.body.oldPassword
    const decodedToken = req.user;
    
    await AuthServices.resetPassword(oldPassword, newPassword, decodedToken as JwtPayload)
    
    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Password Change Successfully!",
        data: null
    })
})

const setPassword = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    
    const decodedToken = req.user as JwtPayload;
    const { password } = req.body;
        
    await AuthServices.setPassword(decodedToken.userId, password)
    
    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Password Set Successfully!",
        data: null
    })
})

const forgetPassword = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    
    const { email } = req.body
        
    const data = await AuthServices.forgetPassword(email)
    
    await sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "Email Sent Successfully!",
        data: data
    })
})

const googleCallbackController = catchAsync(async(req: Request, res: Response, next: NextFunction) => {
    
    let redirectTo = req.query.state ? req.query.state as string : ""
    
    if(redirectTo.startsWith("/")) {
        redirectTo = redirectTo.slice(1)
    }
    
    const user = req.user;
    
    if(!user) {
        throw new AppError(httpStatus.NOT_FOUND, 'User Not Found')
    }
    
    const tokenInfo = await createUserToken(user)
    
    setAuthCookie(res, tokenInfo)
    
    res.redirect(`${envVars.FRONTEND_URL}/${redirectTo}`)
})

export const AuthControllers = {
    credentialsLogin,
    getNewAccessToken,
    logout,
    changePassword,
    resetPassword,
    setPassword,
    forgetPassword,
    googleCallbackController
}