import z from "zod";
import { IsActive, Role } from "./user.interface";

export const createUserZodSchema = z.object({
    name: z
        .string({ message: "Name must be string" })
        .min(2, { message: "Name too short. Minimum 2 charecter " })
        .max(50, { message: "Name is too long." }),
    email: z
        .string({ message: "Email must be string" })
        .email({ message: "Invalid email address format." })
        .min(5, { message: "Email must be at least 5 characters long." })
        .max(100, { message: "Email cannot execeed 100 characters" }),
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

export const updateUserZodSchema = z.object({
    name: z
        .string({ message: "Name must be string" })
        .min(2, { message: "Name too short. Minimum 2 charecter " })
        .max(50, { message: "Name is too long." }).optional(),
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
        }).optional(),
    phone: z.string({ message: "Phone Number must be a string" })
        .regex(/^(?:\+8801\d{9}|01\d{9})$/, {
            message: "Phone number must be valid for Bangladesh. Format: +8801XXXXXXXXX or 01XXXXXXXXX"
        })
        .optional(),
    role: z
        .enum(Object.values(Role) as [string])
        .optional(),
    isActive: z
        .enum(Object.values(IsActive) as [string])
        .optional(),
    isDeleted: z
        .boolean({ message: "isDeleted must be true or false" })
        .optional(),
    isVarified: z
        .boolean({ message: "isVarified must be true or false" })
        .optional(),
    address: z
        .string({ message: "Address must be string" })
        .max(200, { message: "Address cannot execeed 200 character." })
        .optional()
})