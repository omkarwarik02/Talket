import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { ticketPriority, tickets } from "../db/schema.js";
import type { Message } from "./call.service.js";
import { client } from "./sarvam.service.js";

const TEAMS = ["Repairs", "Delivery", "Billing", "Support"] as const;

type Priority = (typeof ticketPriority.enumValues)[number];

export interface TicketDetails {
    problem: string;
    priority: Priority;
    team: string;
    customerName: string | null;
    startedAt: string | null;
}

const PROMPT = `You read a customer care conversation and fill in a ticket for the team. Write everything in English, whatever language the customer speaks.

- problem: what went wrong, or what the customer is asking for, in at most 5 words, such as "Fridge not cooling", "Order not delivered" or "Change of address". A question or a small request counts too. Use null only if they have said nothing but a greeting or their name.
- priority: "High" if there is danger, if something essential does not work at all, or if food, health or a lot of money is at risk. "Medium" if something is late, wrong or partly working. "Low" for questions and small requests.
- team: "Repairs" for broken products, "Delivery" for orders, "Billing" for payments and refunds, "Support" for everything else.
- customerName: the customer's own name in English letters. Use null if they have not said it.
- startedAt: when it started, as the customer said it, such as "2 days ago", "yesterday" or "Monday". Use null if they have not said it.

Use only what the customer said. Never guess a name or a date.`;

const nullableText = { type: ["string", "null"] };

/** Picks the ticket details out of a conversation, or null if there is no problem to report yet. */
export async function readTicket(messages: Message[]): Promise<TicketDetails | null> {
    const response = await client.chat.completionsV2({
        model: "sarvam-105b-conversations",
        temperature: 0,
        messages: [
            { role: "system", content: PROMPT },
            {
                role: "user",
                content: messages
                    .map(({ speaker, text }) => `${speaker === "customer" ? "Customer" : "Agent"}: ${text}`)
                    .join("\n"),
            },
        ],
        response_format: {
            type: "json_schema",
            json_schema: {
                name: "ticket",
                strict: true,
                schema: {
                    type: "object",
                    properties: {
                        problem: nullableText,
                        priority: { type: "string", enum: ticketPriority.enumValues },
                        team: { type: "string", enum: TEAMS },
                        customerName: nullableText,
                        startedAt: nullableText,
                    },
                    required: ["problem", "priority", "team", "customerName", "startedAt"],
                    additionalProperties: false,
                },
            },
        },
    });

    const details = JSON.parse(response.choices[0]?.message.content ?? "null");
    if (!details?.problem || !ticketPriority.enumValues.includes(details.priority)) return null;
    return details;
}

/** What the browser gets. */
function toPublic(ticket: typeof tickets.$inferSelect) {
    return {
        id: `TKT-${ticket.id}`,
        customerId: `CUS-${ticket.userId.slice(0, 4).toUpperCase()}`,
        name: ticket.customerName,
        problem: ticket.problem,
        priority: ticket.priority,
        team: ticket.team,
        startedAt: ticket.startedAt,
        language: ticket.language,
        status: ticket.status,
    };
}

/** Each call has one ticket, which fills in as the customer says more. */
export async function saveTicket(
    userId: string,
    callId: string,
    details: TicketDetails,
    language: string | null,
) {
    const [ticket] = await db
        .insert(tickets)
        .values({ userId, callId, language, ...details })
        .onConflictDoUpdate({
            target: tickets.callId,
            set: {
                problem: details.problem,
                priority: details.priority,
                team: details.team,
                // Something the customer has already said is never lost.
                customerName: details.customerName ?? sql`${tickets.customerName}`,
                startedAt: details.startedAt ?? sql`${tickets.startedAt}`,
            },
        })
        .returning();
    if (!ticket) throw new Error("The ticket was not saved");

    return toPublic(ticket);
}

export async function listTickets(userId: string) {
    const rows = await db
        .select()
        .from(tickets)
        .where(eq(tickets.userId, userId))
        .orderBy(desc(tickets.id));

    return rows.map(toPublic);
}

/** The team says it's fixed. Only the customer can close it, so it waits for them. */
export async function resolveTicket(userId: string, id: number) {
    const [ticket] = await db
        .update(tickets)
        .set({ status: "Waiting for customer" })
        .where(
            and(
                eq(tickets.id, id),
                eq(tickets.userId, userId),
                inArray(tickets.status, ["Open", "Reopened"]),
            ),
        )
        .returning();

    return ticket ? toPublic(ticket) : null;
}
