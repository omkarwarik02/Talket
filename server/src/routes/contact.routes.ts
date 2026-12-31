import express, { Router } from "express";
import { checkContact, sendContact } from "../controllers/contact.controller.js";
import { contactDailyLimit, contactLimit } from "../middleware/limit.middleware.js";

const router = Router();

router.post("/", contactLimit, express.json({ limit: "16kb" }), checkContact, contactDailyLimit, sendContact);

export default router;
