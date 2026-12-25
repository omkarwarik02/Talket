import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { db } from "../db/index.js";
import { sessions, users } from "../db/schema.js";

export const SESSION_DAYS = 180;

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function findUserId(token: string): Promise<string | null> {
    const [session] = await db
        .select({ userId: sessions.userId })
        .from(sessions)
        .where(and(eq(sessions.tokenHash, hash(token)), gt(sessions.expiresAt, new Date())));

    return session?.userId ?? null;
}

/** Creates a guest and the secret token that signs their browser in. */
export async function createGuest() {
    const token = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

    const userId = await db.transaction(async (tx) => {
        const [user] = await tx.insert(users).values({}).returning();
        if (!user) throw new Error("The guest was not saved");
        await tx.insert(sessions).values({ tokenHash: hash(token), userId: user.id, expiresAt });
        return user.id;
    });

    return { token, userId };
}
