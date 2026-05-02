import { NextFunction, Request, Response, Router } from "express";
import { UserControllers } from "./user.controller";
import z from "zod";

const router = Router()

router.post('/register', 
    async(req: Request, res: Response, next: NextFunction) => {
        const createUserZodSchema = z.object({
            name: z
                .string({ message: "Name must be string" })
                .min(2, { message: "Name too short. Minimum 2 charecter " })
                .max(50, { message: "Name is too long." }),
            password: z
                .string()
                .min(8)
                .regex(/^(?=.*[A-Z])/, {
                    message: "Password must contain at least 1 uppercase letter."
                })
                .regex(/^(?=.*[!@#$%^&*])/, {
                    message: "Password must contain at least 1 speacial character."
                })
                .regex(/^(?=.*\d)/, {
                    message: "Password must contain at least 1 number."
                }),
            phone: z.string({ message: "Phone Number must be a string" })
                .regex(/^(?:\+8801\d{9}|01\d{9})$/, {
                    message: "Phone number must be valid for Bangladesh. Format: +8801XXXXXXXXX or 01XXXXXXXXX"
                })
                .optional(),
            address: z
                .string({ message: "Address must be string" })
                .max(200, { message: "Address cannot execeed 200 character." })
                .optional()
        })
        
        req.body = await createUserZodSchema.parseAsync(req.body)
        
        next()
    }
 , UserControllers.createUser)
router.get('/all-user', UserControllers.getAllUser)

export const UserRoutes = router