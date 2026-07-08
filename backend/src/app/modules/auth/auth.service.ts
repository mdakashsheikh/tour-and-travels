import bcryptjs from 'bcryptjs';
import httpStatus from 'http-status-codes';
import AppError from "../../errorHelpers/AppError";
import { IUser } from "../user/user.interface"
import { User } from "../user/user.model";
import { createNewAccessTokenWithRefreshToken, createUserToken } from '../../utils/userTokens';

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
    const newAccessToken = await createNewAccessTokenWithRefreshToken(refreshToken)
    
    return {
        accessToken: newAccessToken
    }
}

export const AuthServices = {
    credentialsLogin,
    getNewAccessToken
}