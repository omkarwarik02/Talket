import { and, desc, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { calls, messages } from "../db/schema.js";

export type Message = Pick<typeof messages.$inferSelect, "speaker" | "text">;

// Enough for a long conversation without sending the model an endless one.
const MAX_HISTORY = 40;

/** Earlier messages, oldest first, or null if the user has no such call. */
export async function getHistory(callId: string, userId: string): Promise<Message[] | null> {
    const [call] = await db
        .select()
        .from(calls)
        .where(and(eq(calls.id, callId), eq(calls.userId, userId)));
    if (!call) return null;

    const latest = await db
        .select({ speaker: messages.speaker, text: messages.text })
        .from(messages)
        .where(eq(messages.callId, callId))
        .orderBy(desc(messages.id))
        .limit(MAX_HISTORY);

    return latest.reverse();
}

/** Saves what was just said, starting a new call if there isn't one. Returns the call's id. */
export async function saveExchange(
    userId: string,
    callId: string | null,
    customerText: string,
    reply: string,
) {
    return db.transaction(async (tx) => {
        let id = callId;
        if (!id) {
            const [call] = await tx.insert(calls).values({ userId }).returning();
            if (!call) throw new Error("The call was not saved");
            id = call.id;
        }

        await tx.insert(messages).values([
            { callId: id, speaker: "customer", text: customerText },
            { callId: id, speaker: "agent", text: reply },
        ]);

        return id;
    });
}
