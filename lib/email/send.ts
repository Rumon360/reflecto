import { Resend } from "resend";

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

let client: Resend | null = null;

export async function sendEmail({ to, subject, html, text }: SendEmailInput) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    throw new Error("RESEND_API_KEY and EMAIL_FROM must be set to send email");
  }

  client ??= new Resend(apiKey);
  const { error } = await client.emails.send({ from, to, subject, html, text });

  if (error) {
    throw new Error(`Resend send failed: ${error.name}: ${error.message}`);
  }
}
