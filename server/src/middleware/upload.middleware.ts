import multer from "multer";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

// Memory storage keeps the audio in `req.file.buffer` for the controller.
export const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_FILE_SIZE },
});
