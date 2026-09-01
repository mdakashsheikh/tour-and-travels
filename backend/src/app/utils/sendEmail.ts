/* eslint-disable @typescript-eslint/no-explicit-any */
import nodemailer from "nodemailer";
import SMTPTransport from "nodemailer/lib/smtp-transport";
import path from "path";
import ejs from "ejs";

import { envVars } from "../config/env";
import AppError from "../errorHelpers/AppError";

const transporter = nodemailer.createTransport({
    host: envVars.EMAIL_SENDER.SMTP_HOST,
    port: Number(envVars.EMAIL_SENDER.SMTP_PORT),
    secure: true,
    family: 4,
    auth: {
        user: envVars.EMAIL_SENDER.SMTP_USER,
        pass: envVars.EMAIL_SENDER.SMTP_PASS,
    },
} as SMTPTransport.Options);

interface SendEmailOptions {
    to: string;
    subject: string;
    templateName: string;
    templateData?: Record<string, any>;
    attachments?: {
        fileName: string;
        content: Buffer | string;
        contentType: string;
    }[];
}

export const sendEmail = async ({
    to,
    subject,
    templateName,
    templateData,
    attachments,
}: SendEmailOptions) => {
    try {
        const templatePath = path.join(
            __dirname,
            `templates/${templateName}.ejs`
        );

        const html = await ejs.renderFile(
            templatePath,
            templateData
        );

        const info = await transporter.sendMail({
            from: envVars.EMAIL_SENDER.SMTP_FROM,
            to,
            subject,
            html,
            attachments: attachments?.map((attachment) => ({
                filename: attachment.fileName,
                content: attachment.content,
                contentType: attachment.contentType,
            })),
        });

        console.log(
            `✉️ Email sent to ${to}: ${info.messageId}`
        );

        return info;
    } catch (error: any) {
        console.error("Email Sending Error:", error);

        throw new AppError(
            500,
            "Failed to send email"
        );
    }
};