import { Router } from "express";
import { talk } from "../controllers/voice.controller.js";
import { appLimit, guestLimit, visitorLimits } from "../middleware/limit.middleware.js";
import { upload } from "../middleware/upload.middleware.js";

const router = Router();

// The first message also creates a guest, so it counts as one.
router.post("/talk", visitorLimits, guestLimit, appLimit, upload.single("audio"), talk);

export default router;
