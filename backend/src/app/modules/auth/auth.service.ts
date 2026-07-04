import bcryptjs from 'bcryptjs';
import httpStatus from 'http-status-codes';
import AppError from "../../errorHelpers/AppError";
import { IUser } from "../user/user.interface"
import { User } from "../user/user.model";
import { generateToken } from '../../utils/jwt';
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
    
    const jwtPayload = {
        userId: isUserExists._id,
        email: isUserExists.email,
        role: isUserExists.role
    }
    
    // const accessToken = jwt.sign(jwtPayload, "secret", {
    //     expiresIn: '1d',
    // })
    
    const accessToken = generateToken(jwtPayload, envVars.JWT_ACCESS_SECRET, envVars.JWT_ACCESS_EXPIRES)
    
    const refreshToken = generateToken(jwtPayload, envVars.JWT_REFRESH_SECRET, envVars.JWT_REFRESH_EXPIRES)
    
    delete isUserExists.password
    
    return {
        accessToken,
        refreshToken,
        user: isUserExists
    }
}

export const AuthServices = {
    credentialsLogin
}