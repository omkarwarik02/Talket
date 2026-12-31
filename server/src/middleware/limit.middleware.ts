import type { Request } from "express";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { currentUserId } from "../controllers/session.controller.js";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/**
 * Some hosts put the visitor's IP address in a header of their own. Set this only on such a
 * host, because anywhere else visitors could send the header themselves.
 */
const IP_HEADER = process.env.CLIENT_IP_HEADER;

function visitorIp(req: Request) {
    return ipKeyGenerator((IP_HEADER && req.get(IP_HEADER)) || req.ip || "unknown");
}

/** Counts requests for each IP address, unless `options` says otherwise. The counts start again when the server restarts. */
function limit(windowMs: number, max: number, error: string, options: Parameters<typeof rateLimit>[0] = {}) {
    return rateLimit({
        windowMs,
        limit: max,
        message: { error },
        standardHeaders: "draft-8",
        legacyHeaders: false,
        keyGenerator: visitorIp,
        ...options,
    });
}

/** Voice messages from one visitor. */
export const visitorLimits = [
    limit(MINUTE, 10, "That’s a lot of messages at once. Wait a minute, then try again."),
    limit(DAY, 60, "You’ve reached today’s limit for voice messages. Try again tomorrow."),
];

/** Voice messages from everyone together, because each one costs money. */
export const appLimit = limit(
    DAY,
    400,
    "Talket has answered all the messages it can for today. Try again tomorrow.",
    { keyGenerator: () => "everyone" },
);

/** New guests. People who already have a user pass through without being counted. */
export const guestLimit = limit(
    HOUR,
    10,
    "Too many people have started from this connection. Try again in an hour, or sign in with Google.",
    { skip: async (req: Request) => (await currentUserId(req)) !== null },
);

/** Contact form requests from one visitor, including ones that are turned away. */
export const contactLimit = limit(
    HOUR,
    5,
    "You’ve sent several messages already. Wait an hour, then try again.",
);

/** Contact messages from everyone together, so the inbox can't be flooded. */
export const contactDailyLimit = limit(
    DAY,
    50,
    "Talket can’t take any more messages today. Try again tomorrow.",
    { keyGenerator: () => "everyone" },
);
