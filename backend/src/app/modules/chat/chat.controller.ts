import { Request, Response } from "express";
import httpStatus from "http-status-codes";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { ChatService } from "./chat.service";

const sendMessage = catchAsync(async (req: Request, res: Response) => {
    const reply = await ChatService.sendMessage(req.body);

    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Reply generated",
        data: { reply },
    });
});

export const ChatController = { sendMessage };
