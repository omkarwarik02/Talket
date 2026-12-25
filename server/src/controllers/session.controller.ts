import type { Request, Response } from "express";
import { createGuest, findUserId, SESSION_DAYS } from "../services/session.service.js";

const COOKIE = "talket_session";

function readToken(req: Request) {
    const cookies = req.headers.cookie?.split("; ") ?? [];
    return cookies.find((cookie) => cookie.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
}

/** The user this browser belongs to, or null for a new visitor. */
export async function currentUserId(req: Request) {
    const token = readToken(req);
    return token ? findUserId(token) : null;
}

/** Makes this browser a guest. Returns the new user's id. */
export async function startGuest(res: Response) {
    const { token, userId } = await createGuest();
    res.cookie(COOKIE, token, {
        httpOnly: true, // page scripts can't read it
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
    });
    return userId;
}

export async function getSession(req: Request, res: Response) {
    res.set("Cache-Control", "no-store");
    res.json({ signedIn: (await currentUserId(req)) !== null });
}

export async function continueAsGuest(req: Request, res: Response) {
    // Pressing the button twice keeps the same guest.
    if (!(await currentUserId(req))) await startGuest(res);
    res.json({ signedIn: true });
}
