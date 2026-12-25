import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { db } from "../db/index.js";
import { calls, sessions, tickets, users } from "../db/schema.js";
import type { GoogleProfile } from "./google.service.js";

export const SESSION_DAYS = 180;

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function findUser(token: string) {
    const [row] = await db
        .select({ user: users })
        .from(sessions)
        .innerJoin(users, eq(users.id, sessions.userId))
        .where(and(eq(sessions.tokenHash, hash(token)), gt(sessions.expiresAt, new Date())));

    return row?.user ?? null;
}

async function addUser(tx: Transaction, profile: Partial<GoogleProfile> = {}) {
    const [user] = await tx.insert(users).values(profile).returning();
    if (!user) throw new Error("The user was not saved");
    return user;
}

/** Returns the secret token that signs a browser in. */
async function addSession(tx: Transaction, userId: string) {
    const token = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
    await tx.insert(sessions).values({ tokenHash: hash(token), userId, expiresAt });
    return token;
}

export async function createGuest() {
    return db.transaction(async (tx) => {
        const { id: userId } = await addUser(tx);
        return { userId, token: await addSession(tx, userId) };
    });
}

/** Signs a browser in with Google. A guest keeps their conversations and tickets. */
export async function signInWithGoogle(profile: GoogleProfile, oldToken: string | undefined) {
    const current = oldToken ? await findUser(oldToken) : null;
    const guest = current && !current.googleId ? current : null;

    return db.transaction(async (tx) => {
        const [account] = await tx.select().from(users).where(eq(users.googleId, profile.googleId));

        let userId: string;
        if (account) {
            userId = account.id;
            await tx.update(users).set({ email: profile.email }).where(eq(users.id, userId));
            if (guest) {
                await tx.update(calls).set({ userId }).where(eq(calls.userId, guest.id));
                await tx.update(tickets).set({ userId }).where(eq(tickets.userId, guest.id));
                await tx.delete(users).where(eq(users.id, guest.id));
            }
        } else if (guest) {
            userId = guest.id;
            await tx.update(users).set(profile).where(eq(users.id, userId));
        } else {
            userId = (await addUser(tx, profile)).id;
        }

        // A new token, so one that leaked before signing in is useless afterwards.
        if (oldToken) await tx.delete(sessions).where(eq(sessions.tokenHash, hash(oldToken)));
        return { userId, token: await addSession(tx, userId) };
    });
}

/** Logs a browser out. Nobody can get back to a guest, so everything of theirs is deleted. */
export async function endSession(token: string) {
    const user = await findUser(token);
    if (user && !user.googleId) await db.delete(users).where(eq(users.id, user.id));
    else await db.delete(sessions).where(eq(sessions.tokenHash, hash(token)));
}
