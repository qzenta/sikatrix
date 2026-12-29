/**
 * Business startup checklist.
 *
 * Every step a new South African business takes, from the first decision to the dates that
 * repeat each year. Each step names where the rule comes from, and the page shows it. The visitor
 * picks a business type and answers three questions; only the steps that apply are listed.
 *
 * Read at the source on 29 December 2026. When a rule changes, change it here, move
 * REVIEWED_ON and update tests/startup-checklist.test.ts. Points that are easy to get wrong:
 *  - Public officer: the one-month grace period in the Tax Administration Act s246(2)(d) was
 *    deleted by Act 43 of 2024 s31 (Gazette 51827, 24 December 2024).
 *  - CIPC compliance checklist: the full form is only for companies whose annual financial
 *    statements are audited or independently reviewed.
 *  - PAIA manual: the exemption for smaller private companies ended on 31 December 2021
 *    (Information Regulator, PAIA Guide, 9.2.3 and 9.2.4).
 *  - VAT: a sales forecast alone does not trigger compulsory registration. Sales over the
 *    threshold in 12 consecutive months, or a written contract that commits to it, does.
 *
 * Runs in the browser only. Nothing about the visitor is sent.
 */

import { addBusinessDays } from "./client-calendar";
import type { RuleSource } from "./compliance-calendar";

export const REVIEWED_ON = "29 December 2026";

export type StartupEntity = "pty" | "npc" | "sole";

export const STARTUP_ENTITIES: { id: StartupEntity; name: string; short: string }[] = [
  { id: "pty", name: "Private company (Pty) Ltd", short: "private company" },
  { id: "npc", name: "Non-profit company (NPC)", short: "non-profit company" },
  { id: "sole", name: "Sole proprietor (in my own name)", short: "sole proprietor" },
];

export interface StartupProfile {
  entity: StartupEntity;
  /** Pays anyone a salary or wage, including a director of the company. */
  pays: boolean;
  /** Sells meals or perishable food, or runs a health or entertainment venue. */
  licence: boolean;
  /** Expects taxable sales above the compulsory VAT threshold within 12 months. */
  bigSales: boolean;
}

export const DEFAULT_PROFILE: StartupProfile = { entity: "pty", pays: false, licence: false, bigSales: false };

export type PhaseId = "plan" | "register" | "bank" | "sars" | "staff" | "records" | "repeat";

export const PHASES: { id: PhaseId; title: string; intro: string }[] = [
  { id: "plan", title: "Before you register", intro: "These decisions are cheap to change now and expensive to change later." },
  { id: "register", title: "Register with CIPC", intro: "This is what makes the company exist. Do these in order." },
  { id: "bank", title: "Open a bank account", intro: "Keep the business's money apart from your own from the first day." },
  { id: "sars", title: "Set up your tax profile", intro: "Some of this happens by itself. These are the parts that don't." },
  { id: "staff", title: "Before you pay anyone", intro: "Three registrations in three different places, each with its own clock." },
  { id: "records", title: "Information and records", intro: "These are easy to miss when you are busy starting." },
  { id: "repeat", title: "Dates that come back", intro: "Put these in your calendar now, while you are thinking about it." },
];

export interface StartupStep {
  id: string;
  phase: PhaseId;
  title: string;
  /** The time limit, in a few words. */
  when: string;
  text: string;
  /** What to have ready. */
  have?: string[];
  /** Useful, but not a legal requirement for everyone. */
  optional?: boolean;
  sources: RuleSource[];
  /** A page on this site that helps with the step. */
  help?: { label: string; href: string };
  applies: (p: StartupProfile) => boolean;
}

const company = (p: StartupProfile) => p.entity !== "sole";
const is = (...e: StartupEntity[]) => (p: StartupProfile) => e.includes(p.entity);
const all = () => true;

const S = {
  sarsGuide: {
    title: "SARS: Tax Guide for Small Businesses",
    url: "https://www.sars.gov.za/wp-content/uploads/Ops/Guides/Legal-Pub-Guide-Gen09-Tax-Guide-for-Small-Businesses.pdf",
  },
  sarsLeaflet: {
    title: "SARS: Small business essential tax guide, April 2026",
    url: "https://www.sars.gov.za/wp-content/uploads/Docs/SmallBusiness/Small-business-leaflet-English-2026_updated-13-April-2026.pdf",
  },
  sarsCit: { title: "SARS: Corporate Income Tax", url: "https://www.sars.gov.za/types-of-tax/corporate-income-tax/" },
  sarsRep: { title: "SARS: Registered Representatives", url: "https://www.sars.gov.za/client-segments/registered-representatives/" },
  talaa: {
    title: "Tax Administration Laws Amendment Act 43 of 2024, section 31",
    url: "https://www.sars.gov.za/wp-content/uploads/Legal/AmendActs/Legal-LPrim-AA-2024-03-Tax-Administration-Laws-Amendment-Act-43-of-2024-GG-51827-24-December-2024.pdf",
  },
  sarsExempt: {
    title: "SARS: How to apply for Public Benefit Status",
    url: "https://www.sars.gov.za/latest-news/tax-exempt-institutions-how-to-apply-for-public-benefit-status/",
  },
  sarsExemptFiling: {
    title: "SARS: Compliance obligations for tax exempt institutions",
    url: "https://www.sars.gov.za/businesses-and-employers/tax-exempt-institutions/compliance-obligations-for-tax-exempt-institutions/",
  },
  sarsTurnover: { title: "SARS: Turnover Tax, how to register", url: "https://www.sars.gov.za/types-of-tax/turnover-tax/how-to-register/" },
  sarsTurnoverWho: {
    title: "SARS FAQ: Who does not qualify to be registered for Turnover Tax?",
    url: "https://www.sars.gov.za/faq/faq-who-does-not-qualify-to-be-registered-for-turnover-tax/",
  },
  sarsVat: { title: "SARS: Register for VAT", url: "https://www.sars.gov.za/types-of-tax/value-added-tax/register-for-vat/" },
  sarsPaye: {
    title: "SARS: Guide for Employers in respect of Employees' Tax, 2027",
    url: "https://www.sars.gov.za/wp-content/uploads/Ops/Guides/PAYE-GEN-01-G21-Guide-for-Employers-iro-Employees-Tax-for-2027-External-Guide.pdf",
  },
  sarsSdl: { title: "SARS: Skills Development Levy", url: "https://www.sars.gov.za/types-of-tax/skills-development-levy/" },
  sarsItr14: {
    title: "SARS FAQ: When must the ITR14 return be submitted to SARS?",
    url: "https://www.sars.gov.za/faq/faq-when-must-the-itr14-return-be-submitted-to-sars",
  },
  sarsCalendar: { title: "SARS: Calendar", url: "https://www.sars.gov.za/individuals/i-need-help-with-my-tax/calendar/" },
  cipcName: { title: "CIPC: Name Reservation", url: "https://www.cipc.co.za/?page_id=10102" },
  cipcRegister: {
    title: "CIPC: Company registration, BizPortal services and compliance, July 2026",
    url: "https://www.cipc.co.za/wp-content/uploads/2026/07/International-SMME-Day-Company-Information-Compliance-Presentation.pdf",
  },
  cipcNpc: { title: "CIPC: Non-profit company", url: "https://www.cipc.co.za/?page_id=2132" },
  cipcRecords: { title: "CIPC: Company Records", url: "https://www.cipc.co.za/?page_id=15683" },
  cipcOwners: { title: "CIPC: Beneficial Ownership", url: "https://www.cipc.co.za/?page_id=16055" },
  cipcBee: { title: "CIPC: Notice 25 of 2025, B-BBEE certificates", url: "https://www.cipc.co.za/wp-content/uploads/2025/06/BEE-Notice-25-of-2025.pdf" },
  annualReturn: {
    title: "Companies Regulations, 2011, regulation 30 (company annual returns)",
    url: "https://www.acts.co.za/companies-act-2008/r351_30__company_annual_returns",
  },
  afs: {
    title: "Companies Act 71 of 2008, section 30 (annual financial statements)",
    url: "https://www.acts.co.za/Companies_Act_2008/30_annual_financial_statements",
  },
  checklist: {
    title: "CIPC: Compliance Checklist Report, 31 March 2026",
    url: "https://www.cipc.co.za/wp-content/uploads/2026/03/Compliance-Checklist-Report-NPC-March-2026-pdf-final.pdf",
  },
  licence: { title: "City of Johannesburg: Business Licenses", url: "https://joburg.org.za/economic-development/business-licenses/" },
  byLaw: {
    title: "Standard Draft By-Law for Township Economies, Gazette 51529, 7 November 2024",
    url: "https://www.cogta.gov.za/cgta_2016/wp-content/uploads/2024/11/Local-Government-Municipal-Systems-Act-2000.pdf",
  },
  bank: {
    title: "Standard Bank: Opening a business bank account, what to have ready",
    url: "https://www.standardbank.co.za/southafrica/business/bizconnect/help-me-start-my-business/articles/opening-a-business-bank-account-heres-what-to-have-ready",
  },
  contract: {
    title: "Basic Conditions of Employment Act 75 of 1997, sections 28 and 29",
    url: "https://www.labour.gov.za/DocumentCenter/Acts/Basic%20Conditions%20of%20Employment/Act%20-%20Basic%20Conditions%20of%20Employment.pdf",
  },
  wage: {
    title: "Department of Employment and Labour: National Minimum Wage, 2026",
    url: "https://www.gov.za/news/media-statements/minister-nomakhosazana-meth-increases-statutory-national-minimum-wage-r3023",
  },
  coida: {
    title: "Compensation Fund: COIDA Service Book",
    url: "https://www.labour.gov.za/DocumentCenter/Publications/Compensation%20for%20Occupational%20Injuries%20and%20Diseases/COIDA_SERVICE_BOOK_VERSION_23.pdf",
  },
  uif: {
    title: "UIF and CCMA: Employer registration, declaration and contributions",
    url: "https://www.ccma.org.za/wp-content/uploads/2025/08/EMPLOYER-REGISTRATION-DECLARATION-CONTRIBUTIONS-PLATFORMS.pdf",
  },
  popia: { title: "Information Regulator: POPIA questions and answers", url: "https://inforegulator.org.za/popia/" },
  paia: {
    title: "Information Regulator: PAIA Guide, part 9.2",
    url: "https://inforegulator.org.za/wp-content/uploads/2020/07/PAIA-Guide-English_20210905.pdf",
  },
} satisfies Record<string, RuleSource>;

export const STEPS: StartupStep[] = [
  // Before you register
  {
    id: "structure-company",
    phase: "plan",
    title: "Confirm that a company is the right structure",
    when: "Before you register",
    text: "A company is a separate person in law, with its own tax number, returns and yearly filings, even in a year with no sales. A sole proprietor has less to file but is personally responsible for the business's debts and tax.",
    sources: [S.sarsGuide],
    applies: company,
  },
  {
    id: "structure-sole",
    phase: "plan",
    title: "Confirm that trading in your own name is right",
    when: "Before you start",
    text: "You don't register with CIPC, and the income goes on your own tax return. The business isn't separate from you in law, so its debts and tax are yours personally.",
    sources: [S.sarsGuide],
    applies: is("sole"),
  },
  {
    id: "name-pty",
    phase: "plan",
    title: "Choose and reserve a name",
    when: "Before you register",
    text: "Give CIPC up to four names in order of preference. An online reservation costs R50 and lasts six months. You can also register without a name.",
    optional: true,
    sources: [S.cipcName],
    applies: is("pty"),
  },
  {
    id: "name-npc",
    phase: "plan",
    title: "Choose and reserve a name",
    when: "Before you register",
    text: "A non-profit company can't be registered without a name. Give CIPC up to four in order of preference. An online reservation costs R50 and lasts six months.",
    sources: [S.cipcName],
    applies: is("npc"),
  },
  {
    id: "licence-yes",
    phase: "plan",
    title: "Apply for a business licence at your municipality",
    when: "Before you open",
    text: "The Businesses Act requires a licence to sell meals or perishable food, and to run certain health and entertainment venues. Expect inspections of the premises, so apply before you sign a long lease. The list here is Johannesburg's, and your own municipality has its own forms and fees.",
    have: ["Zoning certificate and building plan for the premises", "Menu, if you sell food", "ID and company documents"],
    sources: [S.licence],
    applies: (p) => p.licence,
  },
  {
    id: "licence-check",
    phase: "plan",
    title: "Ask your municipality about permits and zoning",
    when: "Before you open",
    text: "The Businesses Act only asks certain trades for a licence, such as food. Some municipalities also have by-laws that make every business in an area register or get a permit, so ask before you open, also if you work from home.",
    sources: [S.licence, S.byLaw],
    applies: (p) => !p.licence,
  },

  // Register with CIPC
  {
    id: "register-pty",
    phase: "register",
    title: "Register the company",
    when: "When your name and directors are settled",
    text: "Register on BizPortal or CIPC e-Services with the standard Memorandum of Incorporation. It costs R175, name reservation included. Save the registration certificate (CoR14.3) and the Memorandum, because your bank and SARS will ask for them.",
    have: ["ID of every director", "Email address and cellphone number of each director, all different", "The company's address in South Africa"],
    sources: [S.cipcRegister],
    help: { label: "Our guide to registering a company", href: "/resources/registering-a-company-cipc-guide" },
    applies: is("pty"),
  },
  {
    id: "register-npc",
    phase: "register",
    title: "Register the non-profit company",
    when: "When your name and directors are settled",
    text: "You need at least three incorporators and three directors. Without members, you can register online with the standard Memorandum of Incorporation for R175, name reservation included. With members, or with your own Memorandum, you register manually.",
    have: ["ID of every director and incorporator", "Email address and cellphone number of each director, all different", "The company's address in South Africa"],
    sources: [S.cipcNpc, S.cipcRegister],
    applies: is("npc"),
  },
  {
    id: "records-pty",
    phase: "register",
    title: "Write up the share register and company records",
    when: "Before the next step",
    text: "The company must keep a register of its shares, its Memorandum, its directors' details and its resolutions. CIPC asks for the share register when you declare who owns the company.",
    sources: [S.cipcRecords],
    applies: is("pty"),
  },
  {
    id: "records-npc",
    phase: "register",
    title: "Set up the company records",
    when: "Before the next step",
    text: "The company must keep its Memorandum, its directors' details and its board's minutes and resolutions, and a list of members if it has any.",
    sources: [S.cipcRecords],
    applies: is("npc"),
  },
  {
    id: "owners",
    phase: "register",
    title: "Declare the beneficial owners",
    when: "Within 10 business days after registration",
    text: "Tell CIPC which real people own or control the company, even if it is only you. When that changes, you have 10 business days to update it.",
    have: ["Mandate for the person who files", "Certified ID copies", "Share register, or members' list for a non-profit company"],
    sources: [S.cipcOwners],
    help: { label: "Our guide to beneficial ownership", href: "/resources/cipc-annual-returns-beneficial-ownership-guide" },
    applies: company,
  },

  // Bank
  {
    id: "bank-company",
    phase: "bank",
    title: "Open an account in the company's name",
    when: "Once you have the registration certificate",
    text: "Pay every business cost from it and bank every sale into it. Each bank has its own list, so check it first. This is what one large bank asks for.",
    have: ["CIPC registration documents", "Share certificate or proof of who owns the company, if it has shares", "ID of directors and shareholders", "Proof of address, usually not older than three months"],
    sources: [S.bank],
    applies: company,
  },
  {
    id: "bank-sole",
    phase: "bank",
    title: "Open a separate account for the business",
    when: "Before your first sale",
    text: "The law doesn't make you, but it keeps your tax return simple, because every line in that account belongs to the business.",
    have: ["Your ID", "Proof of where you live"],
    optional: true,
    sources: [S.bank],
    applies: is("sole"),
  },

  // SARS
  {
    id: "tax-company",
    phase: "sars",
    title: "Find your income tax number and register on eFiling",
    when: "As soon as CIPC has registered the company",
    text: "SARS gets the details from CIPC and creates the company's income tax number by itself. You still have to register the company on eFiling to use it.",
    sources: [S.sarsCit],
    help: { label: "Our eFiling guide for businesses", href: "/resources/sars-efiling-business-registration" },
    applies: company,
  },
  {
    id: "tax-sole",
    phase: "sars",
    title: "Register for income tax",
    when: "Within 21 business days after you become liable for tax",
    text: "Register on eFiling or at a SARS branch if you don't have a tax number. If you already have one, the business income goes on the same personal return.",
    sources: [S.sarsGuide],
    applies: is("sole"),
  },
  {
    id: "public-officer",
    phase: "sars",
    title: "Appoint a public officer and register them with SARS",
    when: "As soon as the company starts trading",
    text: "Every company needs one person living in South Africa who answers to SARS for it, usually a director. SARS checks the documents before it opens the profile. The old one-month grace period fell away in December 2024.",
    have: ["Registration certificate", "Appointment letter, unless you are the only director", "ID, a photo of the person holding it, and proof of address"],
    sources: [S.sarsRep, S.talaa],
    applies: company,
  },
  {
    id: "provisional-company",
    phase: "sars",
    title: "Plan for provisional tax",
    when: "First payment within six months after the tax year starts",
    text: "A company is registered for provisional tax automatically. It pays twice a year on estimated profit, the second time by its year-end.",
    sources: [S.sarsCit],
    help: { label: "Provisional Tax Estimator", href: "/tools/provisional-tax-estimator" },
    applies: is("pty"),
  },
  {
    id: "provisional-sole",
    phase: "sars",
    title: "Register for provisional tax",
    when: "First payment by 31 August",
    text: "Business income that isn't a salary makes you a provisional taxpayer. You pay twice a year on estimated income, by the end of August and the end of February.",
    sources: [S.sarsLeaflet],
    help: { label: "Provisional Tax Estimator", href: "/tools/provisional-tax-estimator" },
    applies: is("sole"),
  },
  {
    id: "exempt-npc",
    phase: "sars",
    title: "Apply for income tax exemption",
    when: "Soon after registration",
    text: "Being a non-profit company doesn't make you exempt. You apply to SARS on form EI1, with your founding documents, and SARS has to approve it.",
    sources: [S.sarsExempt],
    applies: is("npc"),
  },
  {
    id: "turnover",
    phase: "sars",
    title: "See whether turnover tax would suit you better",
    when: "Within two months after you start, or before 1 March",
    text: "A small business with yearly turnover up to R2.3 million can choose one simple tax on turnover in place of income tax. Some can't, for example if more than 20% of the income is from professional services, or if a company's year-end isn't February.",
    optional: true,
    sources: [S.sarsTurnover, S.sarsTurnoverWho],
    applies: (p) => p.entity !== "npc" && !p.bigSales,
  },
  {
    id: "vat-watch",
    phase: "sars",
    title: "Watch your sales for VAT",
    when: "Check every month",
    text: "Registration is compulsory once taxable sales pass R2.3 million in any 12 months in a row, and you then have 21 business days to apply. You can choose to register once they have passed R120,000.",
    sources: [S.sarsVat],
    help: { label: "When to register for VAT", href: "/resources/vat-registration-when-and-how" },
    applies: (p) => !p.bigSales,
  },
  {
    id: "vat-register",
    phase: "sars",
    title: "Register for VAT",
    when: "Within 21 business days after you pass R2.3 million",
    text: "The clock starts when taxable sales pass R2.3 million in any 12 months in a row, or when a written contract commits you to that much. A forecast alone doesn't start it, but you can choose to register once sales have passed R120,000.",
    sources: [S.sarsVat],
    help: { label: "When to register for VAT", href: "/resources/vat-registration-when-and-how" },
    applies: (p) => p.bigSales,
  },

  // Staff
  {
    id: "contract",
    phase: "staff",
    title: "Give each person their terms in writing",
    when: "On or before their first day",
    text: "It must cover the job, the hours, the pay, leave and notice. This applies to everyone who works 24 hours a month or more for you.",
    sources: [S.contract],
    applies: (p) => p.pays,
  },
  {
    id: "wage",
    phase: "staff",
    title: "Check the pay against the national minimum wage",
    when: "Before you agree on pay",
    text: "It is R30.23 for each ordinary hour from 1 March 2026. Transport, tools, food, tips and bonuses don't count towards it. The rate is reviewed every year.",
    sources: [S.wage],
    applies: (p) => p.pays,
  },
  {
    id: "coida",
    phase: "staff",
    title: "Register with the Compensation Fund",
    when: "Within 7 days after the first person starts",
    text: "The Fund covers injuries at work. You register with form W.As.2, and later get the letter of good standing that many clients ask for.",
    have: ["Company documents, or your ID if you are a sole proprietor", "Completed W.As.2 form"],
    sources: [S.coida],
    help: { label: "Our guide to workmen's compensation", href: "/resources/workmens-compensation-south-africa" },
    applies: (p) => p.pays,
  },
  {
    id: "uif",
    phase: "staff",
    title: "Register with the UIF",
    when: "As soon as you become an employer",
    text: "Register on BizPortal, or email forms UI-8 and UI-19. You and the employee each pay 1% of the pay. After that, tell the UIF about anyone who joins, leaves or changes before the 7th of the next month.",
    have: ["Name, ID number, pay and work address of each person"],
    sources: [S.uif],
    applies: (p) => p.pays,
  },
  {
    id: "paye",
    phase: "staff",
    title: "Register as an employer with SARS",
    when: "Within 21 business days after you become an employer",
    text: "You then declare PAYE, UIF and the skills levy on one monthly return, the EMP201. A company director's salary counts too. You don't have to register for PAYE if nobody earns enough to pay tax, and UIF then goes straight to the Fund.",
    sources: [S.sarsPaye],
    help: { label: "PAYE, UIF and SDL explained", href: "/resources/paye-uif-sdl-explained" },
    applies: (p) => p.pays,
  },
  {
    id: "sdl",
    phase: "staff",
    title: "Check whether you pay the skills levy",
    when: "When yearly pay is likely to pass R500,000",
    text: "The Skills Development Levy is 1% of total pay. You are exempt while you expect to pay R500,000 or less over the next 12 months.",
    sources: [S.sarsSdl],
    applies: (p) => p.pays,
  },

  // Information and records
  {
    id: "info-officer",
    phase: "records",
    title: "Register your information officer",
    when: "Before you collect customers' details",
    text: "If you keep people's details, the privacy law (POPIA) needs one named person in charge of them. In a small business that is normally the owner. Registering with the Information Regulator is free and online, and applies to sole proprietors too.",
    sources: [S.popia],
    applies: all,
  },
  {
    id: "paia",
    phase: "records",
    title: "Write a PAIA manual",
    when: "Once you are trading",
    text: "This short document tells people what records you hold and how to ask for them. Smaller companies were exempt until 31 December 2021. Now every business needs one, and the Information Regulator has a template to fill in.",
    sources: [S.paia],
    applies: all,
  },
  {
    id: "keep-company",
    phase: "records",
    title: "Keep every invoice, slip and statement",
    when: "From the first day",
    text: "Company records must be kept for seven years, which also covers the five years that SARS asks for. Cloud accounting makes this much easier than a box.",
    sources: [S.cipcRecords],
    help: { label: "Monthly bookkeeping checklist", href: "/resources/monthly-bookkeeping-checklist-south-african-small-businesses" },
    applies: company,
  },
  {
    id: "keep-sole",
    phase: "records",
    title: "Keep every invoice, slip and statement",
    when: "From the first day",
    text: "SARS can ask for them for five years after you submit the return they belong to.",
    sources: [S.sarsGuide],
    help: { label: "Monthly bookkeeping checklist", href: "/resources/monthly-bookkeeping-checklist-south-african-small-businesses" },
    applies: is("sole"),
  },
  {
    id: "bee-company",
    phase: "records",
    title: "Get a B-BBEE certificate",
    when: "When a client or tender asks for one",
    text: "With turnover of R10 million or less, actual or expected, you count as an exempted micro enterprise. CIPC issues the certificate on BizPortal, and some sectors have their own rules. If a director is a foreign national, you use a sworn affidavit instead.",
    optional: true,
    sources: [S.cipcBee],
    help: { label: "B-BBEE for small businesses", href: "/resources/bbee-compliance-small-business-south-africa" },
    applies: company,
  },

  // Dates that come back
  {
    id: "annual-return",
    phase: "repeat",
    title: "File the CIPC annual return",
    when: "Every year, within 30 business days after your registration date",
    text: "This isn't a tax return, and a company with no sales still files. It goes in with your beneficial ownership declaration, and costs R100 for turnover under R1 million. CIPC starts removing companies that miss it.",
    sources: [S.annualReturn, S.cipcRegister],
    help: { label: "Our guide to annual returns", href: "/resources/cipc-annual-returns-beneficial-ownership-guide" },
    applies: company,
  },
  {
    id: "afs",
    phase: "repeat",
    title: "Prepare annual financial statements",
    when: "Every year, within six months after year-end",
    text: "Every company prepares them. If yours are audited or independently reviewed, CIPC also wants its yearly compliance checklist.",
    sources: [S.afs, S.checklist],
    applies: company,
  },
  {
    id: "itr14",
    phase: "repeat",
    title: "Submit the company's income tax return",
    when: "Every year, within 12 months after year-end",
    text: "Form ITR14 is due even if the company made no profit.",
    sources: [S.sarsItr14],
    help: { label: "How to submit an ITR14", href: "/resources/how-to-submit-company-tax-return-itr14" },
    applies: is("pty"),
  },
  {
    id: "return-npc",
    phase: "repeat",
    title: "Submit the income tax return",
    when: "Every year, within 12 months after year-end",
    text: "An exempt organisation still files, on form IT12EI. Without the exemption you file an ITR14.",
    sources: [S.sarsExemptFiling, S.sarsItr14],
    applies: is("npc"),
  },
  {
    id: "itr12",
    phase: "repeat",
    title: "Submit your personal income tax return",
    when: "Every year, in SARS filing season",
    text: "Your business income and costs go on your ITR12. Provisional taxpayers get a later closing date than other people.",
    sources: [S.sarsCalendar],
    help: { label: "SARS Compliance Calendar", href: "/tools/sars-compliance-calendar" },
    applies: is("sole"),
  },
  {
    id: "payroll-dates",
    phase: "repeat",
    title: "File the payroll returns",
    when: "Every month by the 7th, plus yearly returns",
    text: "The EMP201 and its payment are due by the 7th, or the last business day before it. The EMP501 reconciliation and the Compensation Fund's Return of Earnings follow during the year.",
    sources: [S.sarsPaye],
    help: { label: "SARS Compliance Calendar", href: "/tools/sars-compliance-calendar" },
    applies: (p) => p.pays,
  },
];

export function stepsFor(p: StartupProfile): StartupStep[] {
  return STEPS.filter((s) => s.applies(p));
}

/** Registration dates for which the site's public holiday list covers the 10 business days. */
export const REGISTRATION_RANGE = { from: "2026-01-01", to: "2028-01-31" };

export function registrationInRange(iso: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) && iso >= REGISTRATION_RANGE.from && iso <= REGISTRATION_RANGE.to;
}

/** Last day for the first beneficial ownership declaration: 10 business days after registration. */
export function ownersDueDate(registration: string): string {
  return addBusinessDays(registration, 10);
}

/** First anniversary of registration, from which the 30 business days for the annual return run. */
export function firstAnniversary(registration: string): string {
  const next = `${Number(registration.slice(0, 4)) + 1}${registration.slice(4)}`;
  return next.endsWith("-02-29") ? next.replace("-02-29", "-02-28") : next;
}
