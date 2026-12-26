import { topics } from "./content";

export interface Enquiry {
  name: string;
  email: string;
  firm: string;
  topic: string;
  message: string;
}
export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;

export const limits = { name: 100, email: 200, firm: 160, message: 4000 } as const;

const clean = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max + 1) : "";

/** The same rules run in the browser and again on the server. */
export function validate(input: Record<string, unknown>): { value: Enquiry; errors: EnquiryErrors } {
  const value: Enquiry = {
    name: clean(input.name, limits.name).replace(/[\r\n]+/g, " "),
    email: clean(input.email, limits.email).replace(/[\r\n]+/g, ""),
    firm: clean(input.firm, limits.firm).replace(/[\r\n]+/g, " "),
    topic: clean(input.topic, 80),
    message: clean(input.message, limits.message),
  };
  const errors: EnquiryErrors = {};
  if (!value.name) errors.name = "Enter your name.";
  else if (value.name.length > limits.name) errors.name = `Keep your name under ${limits.name} characters.`;
  if (!value.email) errors.email = "Enter an email address so we can reply.";
  else if (value.email.length > limits.email || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>".]{2,}$/.test(value.email))
    errors.email = "Check the email address. It should look like name@company.com.";
  if (value.firm.length > limits.firm) errors.firm = `Keep the company name under ${limits.firm} characters.`;
  if (!(topics as readonly string[]).includes(value.topic)) errors.topic = "Choose what this is about.";
  if (value.message.length < 10) errors.message = "Tell us a little more, at least a sentence.";
  else if (value.message.length > limits.message) errors.message = `Keep the message under ${limits.message} characters.`;
  return { value, errors };
}
