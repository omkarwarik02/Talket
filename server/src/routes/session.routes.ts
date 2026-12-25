import { Router } from "express";
import {
    continueAsGuest,
    finishGoogle,
    getSession,
    openGoogle,
    signOut,
} from "../controllers/session.controller.js";
import { guestLimit } from "../middleware/limit.middleware.js";

const router = Router();

router.get("/", getSession);
router.post("/guest", guestLimit, continueAsGuest);
router.post("/sign-out", signOut);
router.get("/google", openGoogle);
router.get("/google/callback", finishGoogle);

export default router;
