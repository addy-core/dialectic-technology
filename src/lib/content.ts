/** The words on the site. Everything describes the software as it is now; no clients or figures are claimed. */
export const company = {
  name: "Dialectic Technology",
  legalName: "Dialectic Technology Pvt. Ltd.",
  description: "Dialectic Technology designs and builds business software in Nepal, including a portfolio management system for investment firms.",
};

export const nav = [["work", "What we do"], ["product", "Portfolio management"], ["about", "About"]] as const;

/** What the company does. Add a line here, or a section of its own, for each further product. */
export const work = [
  ["Our own products", "Ready systems that we build and keep improving. The portfolio management system below is one of them."],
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
  { trade: "Buy 100 NABIL", broker: "100 shares", bank: "Paid", demat: "100 shares", ok: true },
  { trade: "Buy 50 NTC", broker: "50 shares", bank: "Paid", demat: "50 shares", ok: true },
  { trade: "Buy 100 HDL", broker: "100 shares", bank: "Paid", demat: "10 shares", ok: false },
] as const;

export const security = [
  ["Firms are kept apart", "Each firm's records are separated in the database itself, not only on the screen."],
  ["Two steps to sign in", "Staff use a password and a code from their phone."],
  ["Roles and approval", "You decide who can view, who can prepare and who can approve."],
  ["A record of every change", "Who did it, what it was and when. Entries can be added but not edited."],
  ["Protected documents", "Client documents cannot be changed or replaced while they must be kept."],
  ["Closed periods stay closed", "Once a period is locked, reopening it needs a request and an approval."],
] as const;

export const topics = ["Portfolio management system", "Another of your products", "New software for my company", "Something else"] as const;
