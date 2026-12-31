import { join } from "node:path";
import express, { type ErrorRequestHandler } from "express";
import multer from "multer";
import contactRoutes from "./routes/contact.routes.js";
import sessionRoutes from "./routes/session.routes.js";
import ticketRoutes from "./routes/ticket.routes.js";
import voiceRoutes from "./routes/voice.routes.js";

const app = express();
const port = Number(process.env.PORT) || 5000;

/** The built website. In development Vite serves it instead. */
const WEBSITE = join(import.meta.dirname, "../../client/dist");

// The host puts one proxy in front of the server. Trusting only that one gives the
// visitor's real IP address, and stops people from making one up.
app.set("trust proxy", 1);

app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});

app.use("/api/contact", contactRoutes);
app.use("/api/session", sessionRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/voice", voiceRoutes);
app.use("/api", (_req, res) => {
    res.status(404).json({ error: "There is nothing at this address" });
});

// Asset names change with their content, so browsers can keep them.
app.use("/assets", express.static(join(WEBSITE, "assets"), { immutable: true, maxAge: "1y" }));
app.use(express.static(WEBSITE));

// Every other address is a page, and React decides which one.
app.get("/{*page}", (_req, res) => {
    res.sendFile("index.html", { root: WEBSITE });
});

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

    // The request body couldn't be read. Not logged, because the error holds what the visitor wrote.
    if (err.type?.startsWith("entity.")) {
        res.status(err.status).json({ error: "This message couldn’t be read. Shorten it, then try again." });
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
