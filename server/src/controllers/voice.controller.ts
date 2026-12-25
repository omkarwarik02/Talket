import type { Request, Response } from "express";
import type {} from "multer"; // adds `file` to Express's Request type
import { generateReply } from "../services/agent.service.js";
import { getHistory, saveExchange } from "../services/call.service.js";
import { synthesizeSpeech, transcribeAudio } from "../services/sarvam.service.js";
import { currentUserId, startGuest } from "./session.controller.js";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function transcribe(req: Request, res: Response) {
    if (!req.file) {
        res.status(400).json({ error: "Audio file is required" });
        return;
    }

    const { buffer, originalname, mimetype } = req.file;
    const result = await transcribeAudio(buffer, originalname, mimetype);

    res.json(result);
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
    const reply = await generateReply(customerText, history ?? [], language);
    const audio = await synthesizeSpeech(reply, language);

    // Saved last, so sending again after an error doesn't save a message twice.
    // A call that no longer exists starts again as a new one.
    // Someone who speaks before pressing "Get started" becomes a guest here.
    const savedCallId = await saveExchange(
        userId ?? (await startGuest(res)),
        history && callId ? callId : null,
        customerText,
        reply,
    );

    res.json({ callId: savedCallId, text: customerText, language, reply, audio });
}
