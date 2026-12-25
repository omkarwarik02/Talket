import { index, integer, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const speaker = pgEnum("speaker", ["customer", "agent"]);

export const ticketPriority = pgEnum("ticket_priority", ["Low", "Medium", "High"]);

export const ticketStatus = pgEnum("ticket_status", [
    "Open",
    "Waiting for customer",
    "Reopened",
    "Closed",
]);

/** Everyone starts as a guest. Signing in with Google fills in the Google ID and email. */
export const users = pgTable("users", {
    id: uuid().primaryKey().defaultRandom(),
    googleId: text().unique(),
    email: text(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

/** One row per browser. Only a hash of the cookie is kept, so a leaked table can't sign anyone in. */
export const sessions = pgTable(
    "sessions",
    {
        tokenHash: text().primaryKey(),
        userId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        expiresAt: timestamp({ withTimezone: true }).notNull(),
    },
    (table) => [index().on(table.userId)],
);

export const calls = pgTable(
    "calls",
    {
        id: uuid().primaryKey().defaultRandom(),
        userId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [index().on(table.userId)],
);

export const messages = pgTable(
    "messages",
    {
        id: integer().primaryKey().generatedAlwaysAsIdentity(),
        callId: uuid()
            .notNull()
            .references(() => calls.id, { onDelete: "cascade" }),
        speaker: speaker().notNull(),
        text: text().notNull(),
        createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [index().on(table.callId)],
);

/** What the team works on. Details the customer hasn't given yet are null. */
export const tickets = pgTable(
    "tickets",
    {
        /** Shown as TKT-1001. */
        id: integer().primaryKey().generatedAlwaysAsIdentity({ startWith: 1001 }),
        userId: uuid()
            .notNull()
            .references(() => users.id, { onDelete: "cascade" }),
        callId: uuid()
            .notNull()
            .unique()
            .references(() => calls.id, { onDelete: "cascade" }),
        problem: text().notNull(),
        priority: ticketPriority().notNull(),
        status: ticketStatus().notNull().default("Open"),
        customerName: text(),
        team: text(),
        startedAt: text(),
        language: text(),
        createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [index().on(table.userId)],
);
