/* eslint-disable @typescript-eslint/no-non-null-assertion */
import httpStatus from 'http-status-codes';
import AppError from "../../errorHelpers/AppError";
import { IAuthProvider, IUser, Role } from "./user.interface";
import { User } from "./user.model";
import bcryptjs from "bcryptjs"
import { JwtPayload } from 'jsonwebtoken';
import { envVars } from '../../config/env';

const createUserService = async(payload: Partial<IUser>) => {
    const { email, password, ...rest } = payload;
    
    const isUserExist = await User.findOne({ email })
    
    if(isUserExist) {
        throw new AppError(httpStatus.BAD_REQUEST, "User Already Exists")
    }
    
    const hashedPassword = await bcryptjs.hash(password as string, 10)
            
    const authProvider: IAuthProvider = { provider: "credentials", providerId: email! }
    
    const user = await User.create({
        email,
        password: hashedPassword,
        auths: [authProvider],
        ...rest
    })
    
    return user;
}

const updateUser = async( userId: string, payload: Partial<IUser>, decodedToken: JwtPayload ) => {
    
    if(decodedToken.role === Role.USER || decodedToken.role === Role.GUIDE) {
        if(userId !== decodedToken.userId) {
            throw new AppError(401, "You are not authorized")
        }
    }
    
    const isUserExist = await User.findById(userId)
    
    if(!isUserExist) {
        throw new AppError(httpStatus.NOT_FOUND, "User Not Found")
    }
    
    if(payload.role) {
        if(decodedToken.role === Role.USER || decodedToken.role === Role.GUIDE) {
            throw new AppError(httpStatus.FORBIDDEN, "You are not authorized!")
        }
        
        if(payload.role === Role.SUPER_ADMIN && decodedToken.role === Role.ADMIN) {
            throw new AppError(httpStatus.FORBIDDEN, "You are not authorized!")
        }
    }
    
    if(payload.isActive || payload.isDeleted || payload.isVerified) {
        if(decodedToken.role === Role.USER || decodedToken.role === Role.GUIDE) {
            throw new AppError(httpStatus.FORBIDDEN, "You are not authorized!")
        }
    }
    
    if(payload.password) {
        payload.password = await bcryptjs.hash(payload.password, Number(envVars.BCRYPT_SALT_ROUND))
    }
    
    const newUpdateUser = await User.findByIdAndUpdate(userId, payload, { returnDocument: "after", runValidators: true })
    
    return newUpdateUser
}

const getAllUsers = async() => {
    const users = await User.find({});
    
    const totalUser = await User.countDocuments()
    
    return {
        data: users,
        meta: {
            total: totalUser
        }
    }
}

const getMe = async(userId: string) => {
    const user = await User.findById(userId).select('-password');
    
    return {
        data: user,
    }
}

export const UserServices = {
    createUserService,
    getAllUsers,
    updateUser,
    getMe,
}