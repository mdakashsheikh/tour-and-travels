import { JwtPayload } from 'jsonwebtoken';
import bcryptjs from 'bcryptjs';
import httpStatus from 'http-status-codes';
import AppError from "../../errorHelpers/AppError";
import { IsActive, IUser } from "../user/user.interface"
import { User } from "../user/user.model";
import { createUserToken } from '../../utils/userTokens';
import { generateToken, verifyToken } from '../../utils/jwt';
import { envVars } from '../../config/env';

const credentialsLogin = async(payload: Partial<IUser>) => {
    const { email, password } = payload;
    
    const isUserExists = await User.findOne({ email })
    
    if(!isUserExists) {
        throw new AppError(httpStatus.BAD_REQUEST, "Email does not exists")
    }
    
    const isPasswordMatch = await bcryptjs.compare(password as string, isUserExists.password as string)
    
    if(!isPasswordMatch) {
        throw new AppError(httpStatus.BAD_REQUEST, "Incorrect Password")
    }
    
    const userToken = createUserToken(isUserExists)
    
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: pass, ...rest } = isUserExists.toObject()
    
    return {
        accessToken: userToken.accessToken,
        refreshToken: userToken.refreshToken,
        user: rest
    }
}

const getNewAccessToken = async(refreshToken: string) => {
    const verifiedRefreshToken = verifyToken(refreshToken, envVars.JWT_REFRESH_SECRET) as JwtPayload
    
    const isUserExists = await User.findOne({ email: verifiedRefreshToken.email })
    
    if(!isUserExists) {
        throw new AppError(httpStatus.BAD_REQUEST, "User does not exists")
    }
    
    if(isUserExists.isActive === IsActive.BLOCKED || isUserExists.isActive === IsActive.INACTIVE) {
        throw new AppError(httpStatus.BAD_REQUEST, `User is ${isUserExists.isActive}`)
    }
    
    if(isUserExists.isDeleted) {
        throw new AppError(httpStatus.BAD_REQUEST, "User is Deleted!")
    }
    
    const jwtPayload = {
        userId: isUserExists._id,
        email: isUserExists.email,
        role: isUserExists.role
    }
    
    const accessToken = generateToken(jwtPayload, envVars.JWT_ACCESS_SECRET, envVars.JWT_ACCESS_EXPIRES)
    
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: pass, ...rest } = isUserExists.toObject()
    
    return {
        accessToken
    }
}

export const AuthServices = {
    credentialsLogin,
    getNewAccessToken
}