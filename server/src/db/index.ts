import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema.js";

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing from .env");
}

export const db = drizzle({
    connection: process.env.DATABASE_URL,
    casing: "snake_case",
    schema,
});

// The database closes idle connections. Without this, that would stop the server.
db.$client.on("error", (error) => console.error("Database connection lost:", error.message));
