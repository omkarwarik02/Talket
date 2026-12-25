import { Router } from "express";
import { continueAsGuest, getSession } from "../controllers/session.controller.js";

const router = Router();

router.get("/", getSession);
router.post("/guest", continueAsGuest);

export default router;
