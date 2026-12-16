import z from "zod";

export const chatZodSchema = z.object({
    // Full conversation so far, oldest first; the last item is the new user message.
    messages: z
        .array(
            z.object({
                role: z.enum(["user", "model"]),
                text: z.string().trim().min(1).max(1000),
            }),
        )
        .min(1)
        .max(20)
        .refine((messages) => messages[messages.length - 1]?.role === "user", {
            message: "The last message must be from the user",
        }),
});

export type ChatPayload = z.infer<typeof chatZodSchema>;
