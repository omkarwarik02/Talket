import type { NextFunction, Request, Response } from "express";
import { sendContactEmail } from "../services/email.service.js";

const EMAIL = /^[\w.!#$%&'*+/=?^`{|}~-]+@[a-z\d-]+(\.[a-z\d-]+)+$/i;
const MAX_EMAIL = 254;
const MAX_MESSAGE = 1000;

/** Lets only real messages through, so the rest don't use up the daily limit. */
export function checkContact(req: Request, res: Response, next: NextFunction) {
    const { email, message, subject } = req.body ?? {};

    // People can't see the subject field, so only a bot fills it in. It isn't told it was caught.
    if (subject) {
        res.json({ sent: true });
        return;
    }

    if (typeof email !== "string" || email.length > MAX_EMAIL || !EMAIL.test(email)) {
        res.status(400).json({ error: "Enter a full email address, such as name@example.com." });
        return;
    }

    const text = typeof message === "string" ? message.trim() : "";
    if (!text || text.length > MAX_MESSAGE) {
        res.status(400).json({ error: "Write a message of up to 1,000 characters." });
        return;
    }

    res.locals.contact = { email, message: text };
    next();
}

export async function sendContact(_req: Request, res: Response) {
    const { email, message } = res.locals.contact;
    try {
        await sendContactEmail(email, message);
    } catch (error) {
        console.error("Contact message failed:", error);
        res.status(502).json({ error: "Your message wasn’t sent. Try again." });
        return;
    }
    res.json({ sent: true });
}
