import type { articles } from "../schema";

type ArticleSeed = typeof articles.$inferInsert;

const REVIEWED = "2026-12-08";

export const SRC = {
  nia: { label: "National Immigration Administration of China (official)", url: "https://en.nia.gov.cn/" },
  embassy: { label: "Embassy of the People's Republic of China in the USA — Visas (official)", url: "http://us.china-embassy.gov.cn/eng/visas/" },
  cvasc: { label: "Chinese Visa Application Service Center (official)", url: "https://www.visaforchina.cn/" },
  state: {
    label: "U.S. Department of State — China International Travel Information (official)",
    url: "https://travel.state.gov/content/travel/en/international-travel/International-Travel-Country-Information-Pages/China.html",
  },
  step: { label: "U.S. Smart Traveler Enrollment Program (official)", url: "https://step.state.gov/" },
  cdc: { label: "CDC Travelers' Health — China (official)", url: "https://wwwnc.cdc.gov/travel/destinations/traveler/none/china" },
  rail: { label: "China Railway 12306 (official ticketing)", url: "https://www.12306.cn/en/index.html" },
  beijingPay: {
    label: "Beijing Municipal Government — Inbound tourism payment facilitation (official)",
    url: "https://english.beijing.gov.cn/travellinginbeijing/essentials/inboundtourismfacilitationmeasures/",
  },
  hkImmd: { label: "Hong Kong Immigration Department (official)", url: "https://www.immd.gov.hk/eng/" },
};

const VERIFY =
  "> **Policies change often.** This article was last reviewed on the date shown above. Always confirm entry rules with the official sources listed at the end of this page before you book flights.";

export const articleSeeds: ArticleSeed[] = [
  {
    slug: "china-travel-guide-for-americans",
    title: "China Travel Guide for Americans",
    excerpt: "Everything a US traveler needs to plan a first trip to China: entry rules, money, apps, getting around and where to go.",
    category: "Plan your trip",
    coverImage: "/images/hero-great-wall.jpg",
    coverAlt: "The Great Wall winding over green hills",
    requiresOfficialSource: true,
    sources: [SRC.state, SRC.embassy, SRC.nia],
    featured: true,
    readingMinutes: 9,
    body: `China is easier to visit than many Americans expect: trains are fast and punctual, cities are safe and clean, and English signage is common at airports, metros and major sights. A little preparation makes a big difference, though — especially around **entry rules, payments and internet access**.

${VERIFY}

## 1. Entry requirements

US citizens generally need either a **tourist (L) visa** or to qualify for China's **visa-free transit** program (which requires onward travel to a third country or region). See our [China visa guide for US citizens](/travel-guide/china-visa-requirements-for-us-citizens) for details.

## 2. Money and payments

China is largely cashless. Set up **Alipay** or **WeChat Pay** with your US card before you leave, and carry some cash as a backup. Read [How to pay in China as a foreigner](/travel-guide/how-to-pay-in-china-as-a-foreigner).

## 3. Phone and internet

Google, Gmail, Instagram and many Western apps are blocked on local networks. Most travelers use an **international eSIM** or roaming plan, which routes data abroad. See [Internet and eSIM in China](/travel-guide/internet-and-esim-in-china).

## 4. Getting around

The high-speed rail network links almost every city on a first trip. Book with your passport; your guide or advisor can do this for you. See our [high-speed train guide](/travel-guide/china-high-speed-train-guide).

## 5. Where to go first

The classic first trip is **Beijing, Xi'an and Shanghai** in 8–10 days. Add **Chengdu** for pandas, **Guilin** for landscapes or **Zhangjiajie** for dramatic mountains. See our [first-time itinerary](/travel-guide/first-time-china-travel-itinerary).

## 6. Before you go

- Enroll in the State Department's **STEP** program.
- Check the latest **State Department travel advisory** for China.
- Buy **travel insurance** that covers medical evacuation.
- Download offline maps, a translation app and your hotel addresses in Chinese.`,
    faq: [
      { q: "Do Americans need a visa for China?", a: "Usually yes for a standard trip, unless you qualify for visa-free transit with onward travel to a third country. Check the official embassy and immigration websites before booking." },
    ],
  },
  {
    slug: "is-china-safe-for-american-tourists",
    title: "Is China Safe for American Tourists?",
    excerpt: "An honest look at safety in China for US travelers: crime, scams, health, traffic and the official advice you should read.",
    category: "Plan your trip",
    coverImage: "/images/beijing-hutong-lane.jpg",
    coverAlt: "A quiet hutong lane in Beijing",
    requiresOfficialSource: true,
    sources: [SRC.state, SRC.step, SRC.cdc],
    readingMinutes: 6,
    body: `Violent crime against tourists is rare in Chinese cities, which are heavily policed and generally feel safe to walk at night. Most problems travelers face are everyday ones: **scams, traffic and language barriers**.

${VERIFY}

## Read the official advisory first

The U.S. Department of State publishes a travel advisory and country information page for China, including guidance on local laws, exit bans and consular access. Read it before you travel and enroll in **STEP** so the embassy can contact you in an emergency.

## Common-sense precautions

- **Tea-house and art-student scams:** be wary of friendly strangers inviting you to a tea tasting or gallery near major sights.
- **Traffic:** e-scooters are silent and often use sidewalks. Look both ways, even on one-way streets.
- **Taxis:** use ride-hailing apps (DiDi works in English inside Alipay) or official taxi lines.
- **Local laws:** carry your passport — hotels, trains and many sights require it. Avoid photographing military or government facilities and do not join political gatherings.

## Health

Check the **CDC Travelers' Health** page for China for recommended vaccines. Tap water is not drinkable; bottled water is everywhere. Good international clinics exist in major cities.

## How a local operator helps

Traveling with a licensed local guide removes most of the friction: ticket bookings with your passport, translation, and a 24/7 local contact if anything goes wrong.`,
  },
  {
    slug: "china-visa-requirements-for-us-citizens",
    title: "China Visa Requirements for US Citizens",
    excerpt: "Tourist (L) visa vs. visa-free transit: what US passport holders need to know, with links to the official sources.",
    category: "Visas & entry",
    coverImage: "/images/beijing-forbidden-city.jpg",
    coverAlt: "Aerial view of the Forbidden City",
    requiresOfficialSource: true,
    sources: [SRC.embassy, SRC.cvasc, SRC.nia, SRC.state, SRC.hkImmd],
    featured: true,
    readingMinutes: 7,
    body: `${VERIFY}

## Summary (as of our last review)

- **Standard trips:** US citizens generally need a **Chinese tourist visa (L visa)**, applied for through the Chinese Visa Application Service Center that covers your state.
- **Visa-free transit:** US citizens are eligible for China's visa-free transit policy when **traveling onward to a third country or region** (not back to the US), entering through designated ports and staying within the permitted regions and time limit. Rules, eligible ports and permitted regions are published by the National Immigration Administration.
- **Unilateral visa-free entry** (offered to citizens of a list of countries) did **not** include the United States at the time of our last review. Check the NIA website for the current list.
- **Hong Kong and Macau** have separate immigration rules from mainland China.

## Option 1: Tourist (L) visa

1. Complete the online application form on the Chinese Visa Application Service Center website.
2. Book an appointment at the center for your jurisdiction and submit your passport, photo and supporting documents (such as flight and hotel bookings or an invitation letter).
3. Check processing times and fees on the official website — they change periodically.

We provide a **detailed itinerary and hotel confirmations** for your application once your deposit is paid.

## Option 2: Visa-free transit

Visa-free transit can work well if your trip continues to another destination — for example, **Los Angeles → Beijing → Tokyo**. Key conditions include:

- A **confirmed onward ticket** to a third country or region, with a fixed date.
- Arrival through a **designated port of entry**, and staying within the **permitted regions**.
- Staying no longer than the **published maximum** stay.

Because the eligible ports, regions and maximum stay are updated from time to time, **we check your exact route against the latest NIA announcement** before you book. See the [private tours that fit the 10-day limit](/visa-free-china-tours).

## Passport validity

Your passport should be valid for at least six months beyond your arrival date and have blank visa pages.`,
    faq: [
      { q: "Can I enter China visa-free on a round trip from the US?", a: "Not under the transit policy: it requires onward travel to a third country or region. A round trip normally needs a tourist visa. Confirm with the official sources." },
      { q: "How early should I apply for a visa?", a: "We suggest starting 1–3 months before travel. Check current processing times on the official visa center website." },
    ],
  },
  {
    slug: "how-to-pay-in-china-as-a-foreigner",
    title: "How to Pay in China as a Foreigner",
    excerpt: "Mobile payments, foreign cards, cash and tipping: how to pay for everything on your China trip.",
    category: "Money & apps",
    coverImage: "/images/food-hotpot.jpg",
    coverAlt: "A Chongqing hot pot restaurant table",
    requiresOfficialSource: true,
    sources: [SRC.beijingPay],
    readingMinutes: 6,
    body: `China runs on mobile payments. Street vendors, taxis, museums and convenience stores all expect you to scan a QR code. The good news: **foreign visitors can now link international cards** to Alipay and WeChat Pay.

${VERIFY}

## Your payment toolkit

1. **Alipay** with your Visa, Mastercard, Amex, JCB or Discover card linked — the most widely accepted option for visitors.
2. **WeChat Pay** as a backup.
3. **Some cash (RMB)** for small vendors and emergencies. ATMs at airports and major banks accept US cards.
4. **A physical credit card** for international hotels and some restaurants.

## Limits and fees

Transaction limits and fees for foreign cards have changed several times as China has eased payments for visitors. Check the **current limits inside the app** and with your card issuer before departure, and tell your bank you are traveling.

## Tipping

Tipping is not customary in restaurants. For private guides and drivers, tips are appreciated but optional; we share a guideline before you travel.`,
  },
  {
    slug: "how-to-use-alipay-and-wechat-pay",
    title: "How to Use Alipay and WeChat Pay",
    excerpt: "Step-by-step setup of Alipay and WeChat Pay with a US card, before you leave home.",
    category: "Money & apps",
    coverImage: "/images/shanghai-bund.jpg",
    coverAlt: "Shanghai skyline at night",
    requiresOfficialSource: false,
    sources: [SRC.beijingPay],
    readingMinutes: 5,
    body: `Set up both apps **at home, a week before you fly**, so any verification steps are done before you need them.

## Alipay

1. Download **Alipay** (the international version) from the App Store or Google Play.
2. Sign up with your **US mobile number** and verify by SMS.
3. Add your **bank card** under *Bank Cards* and complete identity verification with your passport if asked.
4. To pay, open the app and either **scan** the merchant's QR code or **show your payment code**.

Alipay also includes useful mini-programs: **DiDi** ride-hailing, metro QR codes in many cities, and translation.

## WeChat Pay

1. Download **WeChat** and register with your US number.
2. Go to *Me → Services → Wallet* and add your card.
3. Some features require identity verification with your passport.

## Tips

- Keep your phone charged — carry a power bank (check airline rules).
- If a payment fails, try the other app or a physical card.
- Your bank may flag the first transaction; approve it in your banking app.`,
  },
  {
    slug: "internet-and-esim-in-china",
    title: "Internet and eSIM in China",
    excerpt: "How to stay connected in China: eSIMs, roaming, Wi-Fi and which apps work.",
    category: "Money & apps",
    coverImage: "/images/chongqing-skyline.jpg",
    coverAlt: "Chongqing's skyline at night",
    readingMinutes: 5,
    body: `Many Western services — Google, Gmail, WhatsApp, Instagram, Facebook and some news sites — are blocked on Chinese networks. How you connect determines what works.

## Your options

| Option | What works | Notes |
|---|---|---|
| **International eSIM** | Most Western apps (data routed abroad) | Easiest. Install before you fly. |
| **US carrier roaming** | Most Western apps | Simple but can be expensive. |
| **Local Chinese SIM** | Chinese apps only, fast | Requires passport registration. |
| **Hotel Wi-Fi** | Chinese apps only | Usually reliable in good hotels. |

## Apps to install before you go

- **Alipay** and **WeChat** (payments, rides, messaging with your guide)
- A translation app with offline Chinese
- **Amap** or Apple Maps (Google Maps is unreliable in China)
- Your airline and hotel apps

Laws on VPN use apply in China; we recommend an international eSIM or roaming plan instead.`,
  },
  {
    slug: "best-time-to-visit-china",
    title: "Best Time to Visit China",
    excerpt: "Month-by-month advice on weather, crowds and holidays across China's main destinations.",
    category: "Plan your trip",
    coverImage: "/images/longji-terraces.jpg",
    coverAlt: "Longji rice terraces",
    readingMinutes: 6,
    body: `China is the size of the continental US, so the "best" time depends on where you go. For a classic first trip (Beijing, Xi'an, Shanghai), **April–May and September–October** are ideal.

## Season by season

- **Spring (March–May):** mild almost everywhere, blossoms in the east, green terraces in the south.
- **Summer (June–August):** hot and humid in most cities, with rain in the south. Good for Yunnan's highlands and family summer vacations; book early.
- **Autumn (September–November):** clear skies and comfortable temperatures — the best all-round season.
- **Winter (December–February):** cold in the north, few crowds and lower prices. Great for Beijing on clear days, Hong Kong and southern China.

## Holidays to avoid

- **Chinese New Year / Spring Festival** (January or February): huge domestic travel, some closures.
- **Labor Day holiday** (early May) and **National Day "Golden Week"** (October 1–7): sights and trains are extremely busy.

Your advisor will check exact holiday dates for your travel year.`,
  },
  {
    slug: "china-high-speed-train-guide",
    title: "China High-Speed Train Guide",
    excerpt: "How China's bullet trains work: classes, booking with a passport, stations and luggage.",
    category: "Getting around",
    coverImage: "/images/fuxing-train-beijing.jpg",
    coverAlt: "Two Fuxing high-speed trains coupled together",
    requiresOfficialSource: true,
    sources: [SRC.rail],
    readingMinutes: 6,
    body: `China has the world's largest high-speed rail network. For most first trips, the train is faster than flying once you count airport time — Beijing to Xi'an or Shanghai takes around 4.5 hours.

## Classes

- **Second class:** 2+3 seating, comfortable and good value.
- **First class:** 2+2 seating with more legroom — recommended for longer trips.
- **Business class:** lie-flat seats on some trains, lounge access at major stations.

## Booking

Tickets are sold on the official **China Railway 12306** website and app (English version available) and are tied to your **passport number**. Popular routes sell out around holidays, so book as soon as sales open. If you travel with us, we book and manage all tickets for you.

## At the station

- Arrive **45–60 minutes early**; large stations are the size of airports.
- Have your **passport** ready for ticket checks and security.
- Luggage goes on racks at the end of each carriage; travel with medium-sized suitcases if possible.`,
  },
  {
    slug: "what-to-know-before-traveling-to-china",
    title: "What to Know Before Traveling to China",
    excerpt: "Twelve practical tips that make a first China trip smoother — from passports and apps to toilets and tipping.",
    category: "Plan your trip",
    coverImage: "/images/xian-city-wall-tower.jpg",
    coverAlt: "Xi'an's city wall",
    requiresOfficialSource: true,
    sources: [SRC.state, SRC.embassy],
    readingMinutes: 7,
    body: `${VERIFY}

1. **Check entry requirements early** — see our [visa guide](/travel-guide/china-visa-requirements-for-us-citizens).
2. **Your passport is your ID** for hotels, trains and most attractions. Carry it daily.
3. **Set up mobile payments** before you fly — [here's how](/travel-guide/how-to-use-alipay-and-wechat-pay).
4. **Get an eSIM** so your usual apps keep working.
5. **Many sights need advance booking** with passport details, especially in Beijing.
6. **Mondays** are closing days for many museums.
7. **Bring tissues and hand sanitizer**; Western-style toilets are common in hotels and malls, less so elsewhere.
8. **Tap water isn't drinkable.**
9. **Tipping isn't expected** in restaurants; it is appreciated by private guides and drivers.
10. **Smoking** has declined but you may still meet it in some places.
11. **Avoid Golden Week** (October 1–7) and Chinese New Year if you dislike crowds.
12. **Buy travel insurance** with medical coverage.`,
  },
  {
    slug: "how-much-does-a-trip-to-china-cost",
    title: "How Much Does a Trip to China Cost?",
    excerpt: "Realistic budgets for a private China tour from the US: flights, hotels, guides, food and what drives the price.",
    category: "Plan your trip",
    coverImage: "/images/west-lake-boat.jpg",
    coverAlt: "A boat on West Lake in Hangzhou",
    readingMinutes: 6,
    body: `The cost of a China trip depends mainly on **hotel level, private vs. group travel, season and how many internal flights** you take. Below are typical ranges to help you plan; your advisor will give you an exact, itemized quote.

## Typical ground costs (per person, private tour, two travelers sharing)

| Style | Per day | Example: 10 days |
|---|---|---|
| Comfort (4-star, private guide) | $180–280 | $1,800–2,800 |
| Premium (5-star, senior guides) | $300–450 | $3,000–4,500 |
| Luxury (top hotels, special access) | $500+ | $5,000+ |

These are indicative planning ranges, not prices for a specific tour. Larger groups pay less per person; solo travelers pay more.

## Flights from the US

Round-trip economy flights from major US gateways vary widely by season and route. Check current fares when you plan; peak summer and holiday periods are the most expensive.

## What affects your price

- **Season:** spring, autumn and holidays cost more.
- **Domestic transport:** trains are cheaper than flights and often faster.
- **Hotels:** the single biggest variable.

## How our pricing works

Every quote is itemized and in **US dollars**. You pay a **deposit** to confirm and the **balance** before departure. No forced shopping, no hidden extras.`,
  },
  {
    slug: "first-time-china-travel-itinerary",
    title: "First-Time China Travel Itinerary",
    excerpt: "Suggested 7, 10 and 14-day routes for a first trip to China, with what to add if you have more time.",
    category: "Itineraries",
    coverImage: "/images/guilin-li-river.jpg",
    coverAlt: "The Li River near Guilin",
    readingMinutes: 6,
    body: `## 7 days: the essentials

**Beijing (3 nights) → Xi'an (2 nights) → Shanghai (2 nights)** is tight but rewarding. Use the high-speed train from Beijing to Xi'an and fly to Shanghai. See our [Golden Triangle tour](/china-tours/classic-china-golden-triangle).

## 10 days: add pandas or scenery

Add **Chengdu** for the giant pandas and Sichuan food, or **Guilin & Yangshuo** for river and karst landscapes.

## 14 days: the complete first trip

Beijing → Xi'an → Chengdu → Guilin/Yangshuo → Hangzhou → Shanghai. This is the shape of our [Ultimate China Private Journey](/china-tours/ultimate-china-private-journey).

## Tips for routing

- Fly in to Beijing and out of Shanghai (or vice versa) to avoid backtracking.
- Plan one slower day for every 3–4 busy days.
- Every route can be customized — [tell us what you'd like](/tailor-made).`,
  },
].map((a) => ({ ...a, lastReviewedAt: REVIEWED }));

export const faqSeeds = [
  { category: "Booking", question: "How does booking work?", answer: "Choose a tour or tell us what you'd like. An advisor confirms the itinerary and final price in US dollars, then you pay a deposit to secure your trip. The balance is due before departure.", showOnHome: true, sort: 1 },
  { category: "Booking", question: "How much is the deposit?", answer: "The deposit is a percentage of the confirmed tour price (currently 30%). The exact amount and the balance due date are shown on your quote before you pay.", showOnHome: true, sort: 2 },
  { category: "Booking", question: "Are your tours private?", answer: "Most of our tours are private: just you, your guide and driver. You choose the start date and can adjust the itinerary.", showOnHome: true, sort: 3 },
  { category: "Booking", question: "Can I customize a tour?", answer: "Yes. Every itinerary can be changed, or we can design a trip from scratch. Use our tailor-made form or contact an advisor.", showOnHome: true, sort: 4 },
  { category: "Payments", question: "How do I pay?", answer: "Once you approve your final itinerary and price, your advisor sends payment instructions in writing (for example an international bank transfer or a secure payment link). We never ask for card numbers by email.", showOnHome: true, sort: 5 },
  { category: "Payments", question: "Are prices in US dollars?", answer: "Yes. All prices and quotes are in USD. 'From' prices are per person and depend on group size, season and hotel choice.", showOnHome: false, sort: 6 },
  { category: "Travel", question: "Do I need a visa?", answer: "Most US travelers need a tourist visa unless they qualify for visa-free transit. See our visa guide, which links to the official sources.", showOnHome: true, sort: 7 },
  { category: "Travel", question: "Will there be shopping stops?", answer: "No. We never include forced or commission-based shopping stops.", showOnHome: true, sort: 8 },
  { category: "Travel", question: "Are your guides English-speaking?", answer: "Yes. All guides are licensed, English-speaking locals chosen for their knowledge and friendliness.", showOnHome: false, sort: 9 },
  { category: "Travel", question: "What happens if something goes wrong during my trip?", answer: "You'll have a 24/7 local support number. Our team in China can rebook transport, change plans or find medical help.", showOnHome: false, sort: 10 },
];
