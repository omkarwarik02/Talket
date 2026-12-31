/** Emails a visitor's message to the team. Resolves only once Resend has accepted it. */
export async function sendContactEmail(email: string, message: string) {
    const settings = {
        RESEND_API_KEY: process.env.RESEND_API_KEY,
        CONTACT_EMAIL: process.env.CONTACT_EMAIL,
        CONTACT_FROM: process.env.CONTACT_FROM,
    };
    const missing = Object.entries(settings).filter(([, value]) => !value);
    if (missing.length > 0) throw new Error(`Not set: ${missing.map(([name]) => name).join(", ")}`);

    const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${settings.RESEND_API_KEY}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            from: settings.CONTACT_FROM,
            to: settings.CONTACT_EMAIL,
            reply_to: email,
            subject: "New message from the Talket website",
            text: `From: ${email}\n\n${message}`,
        }),
        signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
        // Only the error's name, because its message can repeat an email address.
        const body = await response.json().catch(() => null);
        throw new Error(`Resend refused the email: ${response.status} ${body?.name ?? ""}`);
    }
}
