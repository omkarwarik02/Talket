import type { CookieOptions, Request, Response } from "express";
import { APP_URL, readProfile, startSignIn } from "../services/google.service.js";
import {
    createGuest,
    endSession,
    findUser,
    SESSION_DAYS,
    signInWithGoogle,
} from "../services/session.service.js";
import { listTickets } from "../services/ticket.service.js";

const COOKIE = "talket_session";
const GOOGLE_COOKIE = "talket_google";

const COOKIE_OPTIONS: CookieOptions = {
    httpOnly: true, // page scripts can't read it
    sameSite: "lax",
    secure: APP_URL.startsWith("https:"),
};

function readCookie(req: Request, name: string) {
    const cookies = req.headers.cookie?.split("; ") ?? [];
    return cookies.find((cookie) => cookie.startsWith(`${name}=`))?.slice(name.length + 1);
}

function saveSession(res: Response, token: string) {
    res.cookie(COOKIE, token, { ...COOKIE_OPTIONS, maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000 });
}

async function currentUser(req: Request) {
    const token = readCookie(req, COOKIE);
    return token ? findUser(token) : null;
}

/** The user this browser belongs to, or null for a new visitor. */
export async function currentUserId(req: Request) {
    return (await currentUser(req))?.id ?? null;
}

/** Makes this browser a guest. Returns the new user's id. */
export async function startGuest(res: Response) {
    const { token, userId } = await createGuest();
    saveSession(res, token);
    return userId;
}

export async function getSession(req: Request, res: Response) {
    const user = await currentUser(req);
    res.set("Cache-Control", "no-store");
    res.json({ signedIn: user !== null, isGuest: user !== null && !user.googleId, email: user?.email ?? null });
}

export async function continueAsGuest(req: Request, res: Response) {
    // Pressing the button twice keeps the same guest.
    if (!(await currentUserId(req))) await startGuest(res);
    res.json({ signedIn: true });
}

export async function signOut(req: Request, res: Response) {
    const token = readCookie(req, COOKIE);
    if (token) await endSession(token);
    res.clearCookie(COOKIE, COOKIE_OPTIONS);
    res.json({ signedIn: false });
}

export function openGoogle(_req: Request, res: Response) {
    const { url, state, verifier } = startSignIn();
    res.cookie(GOOGLE_COOKIE, `${state}.${verifier}`, { ...COOKIE_OPTIONS, maxAge: 10 * 60 * 1000 });
    res.redirect(url);
}

/** Google sends people back here, whether they signed in or changed their mind. */
export async function finishGoogle(req: Request, res: Response) {
    const [state, verifier] = readCookie(req, GOOGLE_COOKIE)?.split(".") ?? [];
    res.clearCookie(GOOGLE_COOKIE, COOKIE_OPTIONS);

    if (req.query.error === "access_denied") {
        res.redirect(`${APP_URL}/start`);
        return;
    }

    try {
        const { code } = req.query;
        if (!state || !verifier || req.query.state !== state || typeof code !== "string") {
            throw new Error("The sign-in didn't start in this browser, or took too long");
        }

        const profile = await readProfile(code, verifier);
        const { token, userId } = await signInWithGoogle(profile, readCookie(req, COOKIE));
        saveSession(res, token);
        res.redirect(`${APP_URL}/${(await listTickets(userId)).length > 0 ? "admin" : "call"}`);
    } catch (error) {
        console.error("Google sign-in failed:", error);
        res.redirect(`${APP_URL}/start?error=google`);
    }
}
