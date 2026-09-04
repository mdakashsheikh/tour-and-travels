"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUserZodSchema = exports.createUserZodSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const user_interface_1 = require("./user.interface");
exports.createUserZodSchema = zod_1.default.object({
    name: zod_1.default
        .string({ message: "Name must be string" })
        .min(2, { message: "Name too short. Minimum 2 charecter " })
        .max(50, { message: "Name is too long." }),
    email: zod_1.default
        .string({ message: "Email must be string" })
        .email({ message: "Invalid email address format." })
        .min(5, { message: "Email must be at least 5 characters long." })
        .max(100, { message: "Email cannot execeed 100 characters" }),
    password: zod_1.default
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
    phone: zod_1.default.string({ message: "Phone Number must be a string" })
        .regex(/^(?:\+8801\d{9}|01\d{9})$/, {
        message: "Phone number must be valid for Bangladesh. Format: +8801XXXXXXXXX or 01XXXXXXXXX"
    })
        .optional(),
    address: zod_1.default
        .string({ message: "Address must be string" })
        .max(200, { message: "Address cannot execeed 200 character." })
        .optional()
});
exports.updateUserZodSchema = zod_1.default.object({
    name: zod_1.default
        .string({ message: "Name must be string" })
        .min(2, { message: "Name too short. Minimum 2 charecter " })
        .max(50, { message: "Name is too long." }).optional(),
    phone: zod_1.default.string({ message: "Phone Number must be a string" })
        .regex(/^(?:\+8801\d{9}|01\d{9})$/, {
        message: "Phone number must be valid for Bangladesh. Format: +8801XXXXXXXXX or 01XXXXXXXXX"
    })
        .optional(),
    role: zod_1.default
        .enum(Object.values(user_interface_1.Role))
        .optional(),
    isActive: zod_1.default
        .enum(Object.values(user_interface_1.IsActive))
        .optional(),
    isDeleted: zod_1.default
        .boolean({ message: "isDeleted must be true or false" })
        .optional(),
    isVarified: zod_1.default
        .boolean({ message: "isVarified must be true or false" })
        .optional(),
    address: zod_1.default
        .string({ message: "Address must be string" })
        .max(200, { message: "Address cannot execeed 200 character." })
        .optional()
});
