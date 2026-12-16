import nodemailer from "nodemailer";

// Set SMTP_URL (e.g. smtps://user:pass@smtp.example.com:465) to send real email.
// Without it, messages are only printed to the server log (development).
const smtp = process.env.SMTP_URL;
const transport = smtp ? nodemailer.createTransport(smtp) : null;
const from = process.env.MAIL_FROM || "Eduvate India <no-reply@eduvate.in>";

/** Public base URL of the LMS pages, e.g. https://eduvate.in/lms (no trailing slash). */
export const appUrl = () => (process.env.APP_URL || "http://localhost:8080").replace(/\/$/, "");

export async function sendMail(to: string, subject: string, text: string) {
  if (!transport) {
    if (process.env.NODE_ENV === "production") console.warn(`[mail] SMTP_URL is not set: "${subject}" to ${to} was NOT sent`);
    else console.log(`[mail:not-sent] to=${to} subject="${subject}"\n${text}\n`);
    return;
  }
  await transport.sendMail({ from, to, subject, text });
}
