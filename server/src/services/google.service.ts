import { createHash, randomBytes } from "node:crypto";

/** Where people open Talket. Google sends them back here after they sign in. */
export const APP_URL = (process.env.APP_URL || "http://localhost:5173").replace(/\/+$/, "");

const REDIRECT_URI = `${APP_URL}/api/session/google/callback`;

export interface GoogleProfile {
    googleId: string;
    email: string | null;
}

const random = () => randomBytes(32).toString("base64url");

function credentials() {
    const { GOOGLE_CLIENT_ID: id, GOOGLE_CLIENT_SECRET: secret } = process.env;
    if (!id || !secret) throw new Error("GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is not set");
    return { id, secret };
}

/** The Google page to open, and the two secrets that prove the answer belongs to this browser. */
export function startSignIn() {
    const state = random();
    const verifier = random();
    const url = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
        client_id: credentials().id,
        redirect_uri: REDIRECT_URI,
        response_type: "code",
        scope: "openid email",
        state,
        code_challenge: createHash("sha256").update(verifier).digest("base64url"),
        code_challenge_method: "S256",
        prompt: "select_account",
    })}`;

    return { url, state, verifier };
}

/** Swaps the one-time code from Google for the person's Google ID and email. */
export async function readProfile(code: string, verifier: string): Promise<GoogleProfile> {
    const { id, secret } = credentials();
    const response = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        body: new URLSearchParams({
            client_id: id,
            client_secret: secret,
            code,
            code_verifier: verifier,
            grant_type: "authorization_code",
            redirect_uri: REDIRECT_URI,
        }),
        signal: AbortSignal.timeout(10_000),
    });
    const body = await response.json();
    if (!response.ok) throw new Error(`Google refused the sign-in: ${body.error}`);

    // The token comes straight from Google over HTTPS, so its signature needs no separate check.
    const payload = String(body.id_token).split(".")[1] ?? "";
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString());
    const isFromGoogle = ["https://accounts.google.com", "accounts.google.com"].includes(claims.iss);
    if (!isFromGoogle || claims.aud !== id || claims.exp * 1000 < Date.now() || !claims.sub) {
        throw new Error("Google sent a sign-in that isn't for Talket");
    }

    return { googleId: claims.sub, email: claims.email_verified ? claims.email : null };
}
