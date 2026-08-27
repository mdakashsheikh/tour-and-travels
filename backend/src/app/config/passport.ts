/* eslint-disable @typescript-eslint/no-explicit-any */
import bcryptjs from 'bcryptjs';
import passport from "passport";
import { Strategy as GoogleStrategy, Profile, VerifyCallback } from "passport-google-oauth20";
import { envVars } from "./env";
import { User } from "../modules/user/user.model";
import { IsActive, Role } from "../modules/user/user.interface";
import { Strategy as LocalStrategy } from "passport-local";

passport.use(
    new LocalStrategy({
        usernameField: "email",
        passwordField: "password"
    }, async(email: string, password: string, done) => {
        
        try {
            const isUserExist = await User.findOne({ email })
            
            if(!isUserExist) {
                return done(null, false, {message: "User dose not exists"})
            }
            
            if(!isUserExist.isVerified) {
                // throw new AppError(httpStatus.BAD_REQUEST, "User is not verified!")
                return done(null, false, { message: "User is not verified!" })
            }
                    
            if(isUserExist.isActive === IsActive.BLOCKED || isUserExist.isActive === IsActive.INACTIVE) {
                // throw new AppError(httpStatus.BAD_REQUEST, `User is ${isUserExist.isActive}`)
                return done(null, false, { message: `User is ${isUserExist.isActive}` })
            }
            
            if(isUserExist.isDeleted) {
                // throw new AppError(httpStatus.BAD_REQUEST, "User is Deleted!")
                return done(null, false, { message: "User is Deleted!" })
            }
            
            const isGoogleAuthenticated = isUserExist.auths.some(providerObjects => providerObjects.provider === 'google')
            
            if(isGoogleAuthenticated && !isUserExist.password) {
                return done(null, false, { message: "You have authenticated through Google. So if you want to login with creadentials, then at first login with google ans set a password for your Gmail and then you can login with email and password" })    
            }
            
            const isPasswordMatched = await bcryptjs.compare(password as string, isUserExist.password as string)
            
            if(!isPasswordMatched) {
                return done(null, false, { message: "Password does not match" })
            }
            
            return done(null, isUserExist)
            
        } catch (error) {
            console.log(error)
            done(error)
        }
    })  
)

passport.use(
    new GoogleStrategy(
        {
            clientID: envVars.GOOGLE_CLIENT_ID,
            clientSecret: envVars.GOOGLE_CLIENT_SECRET,
            callbackURL: envVars.GOOGLE_CALLBACK_URL,
        }, async (accessToken: string, refreshToken: string, profile: Profile, done: VerifyCallback) => {
            
            try {
                
                const email = profile.emails?.[0].value
                
                if(!email) {
                    return done(null, false, { message: "No email found" })
                }
                
                let isUserExist = await User.findOne({ email })
                
                if(!isUserExist?.isVerified) {
                    // throw new AppError(httpStatus.BAD_REQUEST, "User is not verified!")
                    return done(null, false, { message: "User is not verified!" })
                }
                        
                if(isUserExist.isActive === IsActive.BLOCKED || isUserExist.isActive === IsActive.INACTIVE) {
                    // throw new AppError(httpStatus.BAD_REQUEST, `User is ${isUserExist.isActive}`)
                    return done(null, false, { message: `User is ${isUserExist.isActive}` })
                }
                
                if(isUserExist.isDeleted) {
                    // throw new AppError(httpStatus.BAD_REQUEST, "User is Deleted!")
                    return done(null, false, { message: "User is Deleted!" })
                }
                
                if(!isUserExist) {
                    isUserExist = await User.create({
                        email,
                        name: profile.displayName,
                        picture: profile.photos?.[0].value,
                        role: Role.USER,
                        isVerified: true,
                        auths: [
                            {
                                provider: 'google',
                                providerId: profile.id
                            }
                        ]
                    })
                }
                
                return done(null, isUserExist)
                
            } catch (error) {
                console.log('Google Strategy error', error);
                return done(error)
            }
        }
    )
)

// frontend localhost:5173 -> localhost:5000/api/v1/auth/google -> passport -> Google OAuth Consent -> gmail login -> successfully -> callback url localhost:5000/api/v1/auth/google/callback

// Bridge

// Custom -> email, password, role : USER, name... -> registration -> DB -> 1 User Create


passport.serializeUser((user: any, done: (err: any, id?: unknown) => void) => {
    done(null, user._id)
})

passport.deserializeUser(async(id: string, done: any) => {
    try {
        const user = await User.findById(id)
        done(null, user)
        
    } catch (error) {
        console.log(error);
        done(error)
    }
})