/* eslint-disable no-console */
import { NextFunction, Request, Response, Router } from "express";
import httpStatus from "http-status-codes";
import { redisClient } from "../../config/redis.config";
import AppError from "../../errorHelpers/AppError";
import { validateRequest } from "../../middlewares/validateRequest";
import { ChatController } from "./chat.controller";
import { chatZodSchema } from "./chat.validation";

const LIMIT_PER_MINUTE = 10;

// Per-IP limit so public visitors can't burn through the free Gemini quota.
// If Redis is down, requests are let through rather than blocking the chat.
const chatRateLimit = async (req: Request, res: Response, next: NextFunction) => {
    if (!redisClient.isReady) return next();

    try {
        const forwarded = req.headers["x-forwarded-for"];
        const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0].trim() || req.ip || "unknown";
        const key = `chat:rate:${ip}`;

        const count = await redisClient.incr(key);
        if (count === 1) await redisClient.expire(key, 60);

        if (count > LIMIT_PER_MINUTE) {
            return next(new AppError(httpStatus.TOO_MANY_REQUESTS, "Too many messages. Please wait a minute and try again."));
        }
    } catch (err) {
        console.log("Chat rate limit check failed", err);
    }
    next();
};

const router = Router();

router.post("/", chatRateLimit, validateRequest(chatZodSchema), ChatController.sendMessage);

export const ChatRoutes = router;
