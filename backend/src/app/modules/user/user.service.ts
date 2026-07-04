/* eslint-disable @typescript-eslint/no-non-null-assertion */
import httpStatus from 'http-status-codes';
import AppError from "../../errorHelpers/AppError";
import { IAuthProvider, IUser } from "./user.interface";
import { User } from "./user.model";
import bcryptjs from "bcryptjs"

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

export const UserServices = {
    createUserService,
    getAllUsers
}