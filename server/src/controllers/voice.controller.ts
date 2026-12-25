import type { Request, Response } from "express";
import type {} from "multer"; // adds `file` to Express's Request type
import { generateReply } from "../services/agent.service.js";
import { synthesizeSpeech, transcribeAudio } from "../services/sarvam.service.js";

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

    const { buffer, originalname, mimetype } = req.file;
    const { text, language } = await transcribeAudio(buffer, originalname, mimetype);

    const customerText = text.trim();
    if (!customerText) {
        res.status(422).json({ error: "No speech was detected in the audio" });
        return;
    }

    const reply = await generateReply(customerText);
    const audio = await synthesizeSpeech(reply, language);

    res.json({ text: customerText, language, reply, audio });
}
