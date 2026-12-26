/** The words on the site. Everything describes the software as it is now; no clients or figures are claimed. */
export const company = {
  name: "Dialectic Technology",
  legalName: "Dialectic Technology Pvt. Ltd.",
  description: "Dialectic Technology designs and builds business software in Nepal, including a portfolio management system for investment firms and Folio for travel agencies.",
};

export const nav = [["products", "Products"], ["work", "What we do"], ["about", "About"]] as const;

/** Each product: where its section is, its name, who it is for, and what it does. */
export const products = [
  ["product", "Portfolio management system", "For investment firms", "Client files, broker bills, valuations, fees and statements in one place."],
  ["folio", "Folio", "For travel agencies", "Outreach emails and a clear record of who has paid, what is due and what is at risk."],
] as const;

export const folio = [
  ["Outreach emails", "Write to possible new customers from the same system that keeps your bookings."],
  ["Payments on both sides", "What each client has paid you, and what your agency has paid out for their trip."],
  ["Dues and risk", "See who still owes money, and which bookings could leave the agency out of pocket."],
] as const;

/** Worked example, not real records. Price = client paid + still due. */
export const bookings = [
  { cells: ["Pokhara, 4 people", "185,000", "142,000", "0", "Settled"], state: "good" },
  { cells: ["Bangkok, 2 people", "120,000", "95,000", "120,000", "Payment due"], state: "wait", mark: 3 },
  { cells: ["Dubai, 3 people", "60,000", "210,000", "250,000", "At risk"], state: "bad", mark: 2 },
] as const;

/** What the company does besides its own products. */
export const work = [
  ["Our own products", "Ready systems that we build and keep improving, such as the portfolio management system and Folio."],
  ["Software to your requirements", "Tell us how your work is done today. We build the system around it."],
  ["Changes after launch", "Your needs will change. We make those changes quickly, and carefully."],
] as const;

export const screens = [
  { id: "files", image: "broker-bill", width: 838, height: 1086, wide: false,
    title: "Broker bills", text: "Upload the bill. Rows that do not add up, or were already recorded, come first, and you decide on each one.",
    alt: "A broker bill with three trades. One total differs from its charges and one trade was already recorded. Each has buttons to leave it out or use it anyway." },
  { id: "bonus", image: "bonus-dividends", width: 2368, height: 952, wide: true,
    title: "Bonus shares and dividends", text: "Enter the announcement once. Every client's share is worked out from what they held before book closure.",
    alt: "What a client should receive from NABIL: 550 right shares, 115 bonus shares and a cash dividend, each with a button to record it." },
  { id: "valuation", image: "valuation", width: 838, height: 1046, wide: false,
    title: "Valuations", text: "Open any value to see the shares, prices and balances behind it. One person prepares it, another approves.",
    alt: "The value of a sample portfolio broken into shares, bonus shares, dividends, broker balance and bank balance, with the price used for each company." },
  { id: "corrections", image: "correction", width: 838, height: 1452, wide: false,
    title: "Corrections", text: "The wrong entry is cancelled and the right one added. The reason, the proof and the approver stay with it.",
    alt: "A change request comparing what is in the books, 100 shares, with what it should be, 10 shares, with buttons to reject or approve." },
];

export const features = [
  ["Client records", "KYC documents, agreements and the fee terms agreed with each client."],
  ["Imports", "Broker bills, ledgers, bank statements and Meroshare files, in CSV or Excel."],
  ["Prices", "Daily NEPSE closing prices, used for every valuation."],
  ["Fees", "Management and performance fees, with hurdle rate and VAT."],
  ["Statements", "Client statements as PDF or CSV, from approved figures."],
  ["Client login", "Your clients sign in at your firm's own address and see their own portfolio."],
] as const;

/** A worked example, not real records. */
export const checks = [
  { cells: ["Buy 100 NABIL", "100 shares", "Paid", "100 shares", "Matched"], state: "good" },
  { cells: ["Buy 50 NTC", "50 shares", "Paid", "50 shares", "Matched"], state: "good" },
  { cells: ["Buy 100 HDL", "100 shares", "Paid", "10 shares", "Waiting for a person"], state: "bad", mark: 3 },
] as const;

export const people = [["Adarsha Regmi", "Chief Technology Officer"]] as const;

export const security = [
  ["Firms are kept apart", "Each firm's records are separated in the database itself, not only on the screen."],
  ["Two steps to sign in", "Staff use a password and a code from their phone."],
  ["Roles and approval", "You decide who can view, who can prepare and who can approve."],
  ["A record of every change", "Who did it, what it was and when. Entries can be added but not edited."],
  ["Protected documents", "Client documents cannot be changed or replaced while they must be kept."],
  ["Closed periods stay closed", "Once a period is locked, reopening it needs a request and an approval."],
] as const;

export const topics = ["Portfolio management system", "Folio for travel agencies", "New software for my company", "Something else"] as const;
