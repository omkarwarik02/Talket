import type { Request, Response } from "express";
import { listTickets, resolveTicket } from "../services/ticket.service.js";
import { currentUserId } from "./session.controller.js";

export async function getTickets(req: Request, res: Response) {
    const userId = await currentUserId(req);
    res.set("Cache-Control", "no-store");
    res.json({ tickets: userId ? await listTickets(userId) : [] });
}

export async function markResolved(req: Request, res: Response) {
    const id = /^TKT-(\d{1,9})$/.exec(String(req.params.id))?.[1];
    const userId = await currentUserId(req);
    const ticket = id && userId ? await resolveTicket(userId, Number(id)) : null;
    if (!ticket) {
        res.status(404).json({ error: "This ticket isn’t open. Refresh the page to see its status." });
        return;
    }

    res.json({ ticket });
}
