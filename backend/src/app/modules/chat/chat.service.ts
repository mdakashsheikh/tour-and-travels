/* eslint-disable no-console */
import axios from "axios";
import httpStatus from "http-status-codes";
import { envVars } from "../../config/env";
import { redisClient } from "../../config/redis.config";
import AppError from "../../errorHelpers/AppError";
import { Division } from "../division/division.model";
import { Tour } from "../tour/tour.model";
import { ChatPayload } from "./chat.validation";

const CATALOG_CACHE_KEY = "chat:catalog";
const CATALOG_CACHE_SECONDS = 300;

const formatDate = (date?: Date) =>
    date ? new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "TBA";

// A compact text list of divisions and tours that the model answers from.
const buildCatalog = async (): Promise<string> => {
    const [divisions, tours] = await Promise.all([
        Division.find().select("name description").lean(),
        Tour.find()
            .select("title slug location costFrom startDate endDate departureLocation arrivalLocation maxGuest minAge included amenities division tourType")
            .populate("division", "name")
            .populate("tourType", "name")
            .sort({ startDate: 1 })
            .limit(100)
            .lean(),
    ]);

    const divisionLines = divisions.map((d) => `- ${d.name}${d.description ? `: ${d.description.slice(0, 150)}` : ""}`);

    const tourLines = tours.map((t) => {
        const division = (t.division as unknown as { name?: string })?.name ?? "";
        const tourType = (t.tourType as unknown as { name?: string })?.name ?? "";
        return [
            `- ${t.title} (link: /tours/${t.slug})`,
            `  division: ${division}; type: ${tourType}; location: ${t.location ?? "N/A"}`,
            `  price from: ${t.costFrom ? `৳${t.costFrom}` : "not set"} per person`,
            `  dates: ${formatDate(t.startDate)} to ${formatDate(t.endDate)}`,
            `  from ${t.departureLocation ?? "N/A"} to ${t.arrivalLocation ?? "N/A"}; max guests: ${t.maxGuest ?? "N/A"}; min age: ${t.minAge ?? "N/A"}`,
            t.included?.length ? `  included: ${t.included.join(", ")}` : "",
            t.amenities?.length ? `  amenities: ${t.amenities.join(", ")}` : "",
        ]
            .filter(Boolean)
            .join("\n");
    });

    return `DIVISIONS:\n${divisionLines.join("\n") || "none"}\n\nTOURS:\n${tourLines.join("\n") || "none"}`;
};

const getCatalog = async (): Promise<string> => {
    // Redis is optional here: fall back to the database if it's down.
    if (redisClient.isReady) {
        try {
            const cached = await redisClient.get(CATALOG_CACHE_KEY);
            if (cached) return cached;
        } catch (err) {
            console.log("Chat catalog cache read failed", err);
        }
    }

    const catalog = await buildCatalog();

    if (redisClient.isReady) {
        redisClient.set(CATALOG_CACHE_KEY, catalog, { EX: CATALOG_CACHE_SECONDS }).catch(() => undefined);
    }
    return catalog;
};

const systemPrompt = (catalog: string) => `You are the friendly travel assistant for "Tour & Travels", a company that sells guided tours across Bangladesh.

Rules:
- For questions about our tours, prices, dates or divisions, answer ONLY from the catalog below. If something isn't in the catalog, say you don't know and suggest contacting the team.
- When you mention a tour, include its link exactly as given, formatted as a markdown link, e.g. [Tour title](/tours/slug).
- You may also give general travel help for Bangladesh (trip ideas, best season, packing, local tips).
- To book, users open a tour page and click book; payment is handled on the site. You cannot make or change bookings yourself.
- Politely decline topics unrelated to travel.
- Keep answers short and clear. Reply in the same language the user writes in (e.g. English or Bangla).
- Today's date is ${new Date().toDateString()}.

CATALOG:
${catalog}`;

interface GeminiResponse {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
}

const sendMessage = async ({ messages }: ChatPayload): Promise<string> => {
    const { GEMINI_API_KEY, GEMINI_MODEL } = envVars.GEMINI;
    if (!GEMINI_API_KEY) {
        throw new AppError(httpStatus.SERVICE_UNAVAILABLE, "The chat assistant is not configured yet.");
    }

    const catalog = await getCatalog();

    try {
        const { data } = await axios.post<GeminiResponse>(
            `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`,
            {
                systemInstruction: { parts: [{ text: systemPrompt(catalog) }] },
                contents: messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
                generationConfig: { temperature: 0.4, maxOutputTokens: 2048 },
            },
            {
                headers: { "x-goog-api-key": GEMINI_API_KEY, "Content-Type": "application/json" },
                timeout: 30000,
            },
        );

        const reply = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
        return reply || "Sorry, I couldn't come up with an answer. Please try rephrasing your question.";
    } catch (err) {
        if (axios.isAxiosError(err)) {
            // Log the provider's error, but never send it (or the key) to the client.
            console.log("Gemini request failed", err.response?.status, JSON.stringify(err.response?.data));
            if (err.response?.status === 429) {
                throw new AppError(httpStatus.TOO_MANY_REQUESTS, "The assistant is busy right now. Please try again in a minute.");
            }
        }
        throw new AppError(httpStatus.BAD_GATEWAY, "The assistant is unavailable right now. Please try again later.");
    }
};

export const ChatService = { sendMessage };
