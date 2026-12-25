import express, { type ErrorRequestHandler } from "express";
import multer from "multer";
import sessionRoutes from "./routes/session.routes.js";
import voiceRoutes from "./routes/voice.routes.js";

const app = express();
const port = Number(process.env.PORT) || 5000;

app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

app.use("/api/session", sessionRoutes);
app.use("/api/voice", voiceRoutes);

// Express recognises error handlers by their four arguments, and this one must
// stay after all routes.
const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
    if (res.headersSent) {
        next(err);
        return;
    }

    if (err instanceof multer.MulterError) {
        const tooLarge = err.code === "LIMIT_FILE_SIZE";
        res.status(tooLarge ? 413 : 400).json({
            error: tooLarge ? "Audio file is too large" : err.message,
        });
        return;
    }

    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
};

app.use(errorHandler);

app.listen(port, (error) => {
    if (error) throw error;
    console.log(`Server running on http://localhost:${port}`);
});
