import { Router } from "express";
import { getTickets, markResolved } from "../controllers/ticket.controller.js";

const router = Router();

router.get("/", getTickets);
router.post("/:id/resolve", markResolved);

export default router;
