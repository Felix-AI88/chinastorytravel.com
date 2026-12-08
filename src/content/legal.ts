import type { SiteConfig, BusinessSettings } from "@/config/site";

/**
 * Legal page templates. These are STARTING DRAFTS written for a US-facing travel seller.
 * They MUST be reviewed and adapted by qualified counsel (US and PRC) before launch.
 */

export function privacyPolicy(s: SiteConfig) {
  return `_Last updated: [DATE — set on approval]_

This policy explains how ${s.brandName} ("we", "us"), operated by ${s.company.legalName ?? "[LEGAL ENTITY NAME]"}, collects and uses personal information when you visit this website or book travel with us.

## Information we collect

- **Information you give us:** name, email, phone/WhatsApp number, travel dates, number of travelers, interests, special requests, and — after you book — passport details needed to reserve tickets, trains and hotels in China.
- **Payment information:** payments are processed by our payment providers (such as Stripe, PayPal or Airwallex) on their own secure pages. **We do not receive or store your full card number.** We receive confirmation of payment, the amount and a transaction reference.
- **Automatic information:** pages visited, device and browser type, approximate location from your IP address, and how you reached our site (for example, an advertising campaign), collected through cookies and similar technologies.

## How we use it

To respond to inquiries and prepare quotes; to book and deliver your trip; to process payments and refunds; to send service messages (confirmations, payment reminders, pre-trip information); to send marketing emails if you opted in; to measure and improve our website and advertising; and to meet legal obligations.

## Sharing

We share information only as needed to deliver your trip and run our business: with hotels, guides, transport and attraction operators in China; payment processors; email and hosting providers; and advertising/analytics partners (Google, Meta) subject to your cookie choices. To deliver travel services in China, your information is transferred to and processed in the People's Republic of China. We do not sell your personal information for money.

## Cookies

We use essential cookies to run the site and, with your consent where required, analytics and advertising cookies (Google Analytics 4, Google Tag Manager, Google Ads, Meta Pixel). You can change your choice at any time with the "Cookie settings" link in the footer.

## Your choices and rights

You can unsubscribe from marketing emails at any time. Depending on your state of residence (for example California, Colorado, Connecticut, Virginia and others), you may have rights to access, correct, delete or obtain a copy of your personal information, and to opt out of "sharing" for cross-context behavioral advertising. To make a request, email **${s.contact.email}**. We will not discriminate against you for exercising your rights.

## Retention and security

We keep booking records for as long as needed for the trip, accounting, tax and legal purposes, and inquiry records for up to [X] years. We use encryption in transit, access controls and reputable service providers to protect your data.

## Children

Our website is not directed to children under 13. We collect information about minors only from their parent or guardian when booking a family trip.

## Contact

${s.company.legalName ?? "[LEGAL ENTITY NAME]"} · ${s.company.registeredAddress ?? "[REGISTERED ADDRESS]"} · ${s.contact.email}`;
}

export function terms(s: SiteConfig, b: BusinessSettings) {
  return `_Last updated: [DATE — set on approval]_

These terms apply to travel services booked with ${s.brandName}, operated by ${s.company.legalName ?? "[LEGAL ENTITY NAME]"} (China travel agency license: ${s.company.chinaTravelAgencyLicense ?? "[LICENSE NO.]"}).

## 1. Quotes and prices

Prices on this website are "from" prices per person in US dollars and are for guidance. Your final price is set out in a written quote from your advisor, which reflects your dates, group size, hotels and services. Quotes are valid until the date shown on them and are subject to availability until you pay a deposit.

## 2. Booking and payment

- A booking is confirmed when you have paid the deposit (currently **${b.depositPercent}%** of the quoted total) and we have sent written confirmation.
- The balance is due **${b.balanceDueDaysBeforeDeparture} days before departure** unless your quote states otherwise. For bookings made inside this period, the full amount is due at booking.
- If the balance is not received by the due date, we may treat the booking as cancelled by you and apply the cancellation charges below.
- Payments are made through third-party payment providers. Card details are entered on the provider's secure page and are never stored by us.

## 3. Changes and cancellations

See our [Cancellation & Refund Policy](/cancellation-policy).

## 4. Travel documents and health

You are responsible for holding a valid passport and any required visa, and for meeting entry and health requirements. We provide information and supporting documents but cannot guarantee visa approval.

## 5. Insurance

We strongly recommend comprehensive travel insurance covering cancellation, medical expenses and evacuation.

## 6. Our responsibilities

We will provide the services described in your confirmation with reasonable skill and care. We are not responsible for events beyond our reasonable control (force majeure), such as natural disasters, epidemics, government actions, strikes or severe weather, but will help you make alternative arrangements.

## 7. Complaints

If something isn't right during your trip, tell your guide or our 24/7 support line immediately so we can fix it. Written complaints may be sent to ${s.contact.email} within 30 days of your return.

## 8. Governing law

[TO BE DETERMINED BY COUNSEL — including any disclosures required under US state seller-of-travel laws: ${s.company.usSellerOfTravel ?? "[REGISTRATION NO. IF APPLICABLE]"}].`;
}

export function cancellationPolicy(s: SiteConfig, b: BusinessSettings) {
  return `_Last updated: [DATE — set on approval]_

We understand plans change. This policy applies unless your written quote or confirmation states different terms (for example, for special-event hotels or non-refundable flights).

## Cancellation by you

| When you cancel (days before departure) | Cancellation charge |
|---|---|
| 60 days or more | Deposit refunded, minus any non-refundable third-party costs already paid on your behalf (itemized) |
| 30–59 days | 50% of the deposit |
| 15–29 days | 25% of the total trip price |
| 14 days or fewer / no-show | 50% of the total trip price |

Cancellations must be made in writing to ${s.contact.email}. Refunds are issued to the original payment method within [10] business days of written cancellation.

## Changes by you

Date changes requested more than 30 days before departure are free, subject to availability and any price difference. Later changes may incur third-party charges.

## Cancellation or changes by us

If we must cancel your trip for reasons within our control, you will receive a **full refund** of all payments made to us. If a significant change is necessary, you may accept the change, choose an alternative, or cancel for a full refund.

## Force majeure

If travel cannot go ahead because of events beyond our control, we will offer a new date or a refund of all amounts not yet irrecoverably paid to suppliers.

## Deposits and balance

- Deposit: ${b.depositPercent}% of the confirmed trip price.
- Balance: due ${b.balanceDueDaysBeforeDeparture} days before departure.`;
}
