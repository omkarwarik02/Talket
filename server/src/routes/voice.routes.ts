import { Router } from "express";
import { talk, transcribe } from "../controllers/voice.controller.js";
import { upload } from "../middleware/upload.middleware.js";

const router = Router();

router.post("/transcribe", upload.single("audio"), transcribe);
router.post("/talk", upload.single("audio"), talk);

export default router;
