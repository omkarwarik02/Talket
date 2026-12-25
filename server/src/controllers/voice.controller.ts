import type { Request, Response } from "express";
import type {} from "multer"; // adds `file` to Express's Request type
import { generateReply, languageName } from "../services/agent.service.js";
import { getHistory, saveExchange } from "../services/call.service.js";
import { synthesizeSpeech, transcribeAudio } from "../services/sarvam.service.js";
import { readTicket, saveTicket } from "../services/ticket.service.js";
import { currentUserId, startGuest } from "./session.controller.js";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** A problem with the ticket never costs the customer their reply. The next message tries again. */
function logTicketError(error: unknown) {
    console.error("The ticket was not made:", error);
    return null;
}

export async function talk(req: Request, res: Response) {
    if (!req.file) {
        res.status(400).json({ error: "Audio file is required" });
        return;
    }

    // Sent from the second message on, so the agent remembers the conversation.
    const callId: unknown = req.body.callId;
    if (callId !== undefined && (typeof callId !== "string" || !UUID.test(callId))) {
        res.status(400).json({ error: "The call ID is not valid" });
        return;
    }

    const { buffer, originalname, mimetype } = req.file;
    const { text, language } = await transcribeAudio(buffer, originalname, mimetype);

    const customerText = text.trim();
    if (!customerText) {
        res.status(422).json({ error: "No speech was detected in the audio" });
        return;
    }

    const userId = await currentUserId(req);
    const history = userId && callId ? await getHistory(callId, userId) : null;

    // The ticket is read while the reply is being made, so the customer doesn't wait for it.
    const [{ reply, audio }, details] = await Promise.all([
        generateReply(customerText, history ?? [], language).then(async (reply) => ({
            reply,
            audio: await synthesizeSpeech(reply, language),
        })),
        readTicket([...(history ?? []), { speaker: "customer", text: customerText }]).catch(logTicketError),
    ]);

    // Saved last, so sending again after an error doesn't save a message twice.
    // A call that no longer exists starts again as a new one.
    // Someone who speaks before pressing "Get started" becomes a guest here.
    const savedUserId = userId ?? (await startGuest(res));
    const savedCallId = await saveExchange(
        savedUserId,
        history && callId ? callId : null,
        customerText,
        reply,
    );
    const ticket =
        details &&
        (await saveTicket(
            savedUserId,
            savedCallId,
            details,
            language && languageName(language),
        ).catch(logTicketError));

    res.json({ callId: savedCallId, text: customerText, language, reply, audio, ticket });
}
