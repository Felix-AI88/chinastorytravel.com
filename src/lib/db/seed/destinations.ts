import type { destinations } from "../schema";

type DestSeed = typeof destinations.$inferInsert;

export const destinationSeeds: DestSeed[] = [
  {
    slug: "beijing",
    name: "Beijing",
    region: "North China",
    heroImage: "/images/beijing-forbidden-city.jpg",
    heroAlt: "The golden roofs of the Forbidden City seen from above",
    summary: "China's capital for most of the last 800 years: the Great Wall, the Forbidden City and a maze of hutong lanes.",
    body: `Beijing is where most first trips to China begin, and for good reason. Within a day you can stand on the Great Wall, walk through the 980 buildings of the Forbidden City and eat Peking duck in a courtyard restaurant.

## How to plan your time

Give Beijing at least **three full days**: one for the Forbidden City and Tiananmen Square, one for the Great Wall, and one for the Temple of Heaven, the Summer Palace and the hutongs. Add a fourth day if you want a quieter, wilder section of the Wall such as Jinshanling.

## Getting around

The subway is cheap, signposted in English and very safe, but distances are large. A private car and driver saves a lot of time, especially for the Great Wall, which is 1–2 hours from the center.

## Local tips

- Most major sights require **advance reservation with your passport number** — your guide handles this.
- Mondays: the Forbidden City and many museums are closed (except public holidays).
- Avoid the first week of October (National Day "Golden Week") if you can.`,
    bestTime: "April–May and September–October: mild, dry and clear. Summers are hot and busy; winters are cold but crisp, with very few crowds.",
    howLong: "3–4 days",
    gettingThere: "Two international airports (PEK and PKX) with nonstop flights from several US gateways; high-speed trains to Xi'an (~4.5 h) and Shanghai (~4.5 h).",
    attractions: [
      { name: "The Great Wall (Mutianyu, Jinshanling)", description: "Mutianyu is restored and family-friendly with a cable car; Jinshanling is wilder and superb for photos." },
      { name: "The Forbidden City", description: "The world's largest palace complex, home to 24 emperors. Book ahead; closed most Mondays." },
      { name: "Temple of Heaven", description: "Ming-dynasty altar set in a park full of locals doing tai chi, singing and playing cards." },
      { name: "Summer Palace", description: "Lakeside imperial garden with the Long Corridor and Marble Boat." },
      { name: "Hutongs", description: "Traditional alleyway neighborhoods — best explored by pedicab or on foot with a local." },
    ],
    faq: [{ q: "Which section of the Great Wall is best?", a: "For most visitors Mutianyu: restored, scenic and with a cable car. For hikers and photographers, Jinshanling." }],
    lat: "39.9",
    lng: "116.4",
    sort: 1,
  },
  {
    slug: "shanghai",
    name: "Shanghai",
    region: "East China",
    heroImage: "/images/shanghai-bund.jpg",
    heroAlt: "Shanghai's Lujiazui skyline at night",
    summary: "China's most international city: Art Deco on the Bund, a futuristic skyline and excellent food.",
    body: `Shanghai is where China's past and future sit across the river from each other: 1920s banks and hotels on the Bund, and the supertall towers of Lujiazui on the other side.

## Don't miss

- **The Bund at dusk**, when the skyline lights come on.
- **Former French Concession** — plane-tree-lined streets, cafés and boutiques.
- **Yu Garden** and the old town for classical Chinese architecture.
- **Shanghai Tower** observation deck, one of the tallest in the world.

## Day trips

Shanghai is the perfect base for the canal towns of **Zhujiajiao** and **Tongli**, and high-speed trains reach **Suzhou** (25 minutes) and **Hangzhou** (about 1 hour).`,
    bestTime: "April–May and October–November. June brings the 'plum rain' season; July–August are hot and humid.",
    howLong: "2–3 days",
    gettingThere: "Pudong (PVG) has nonstop flights from many US cities; Hongqiao (SHA) handles domestic flights and the main high-speed rail station.",
    attractions: [
      { name: "The Bund", description: "A riverside promenade of colonial-era architecture facing the Pudong skyline." },
      { name: "Yu Garden", description: "A Ming-dynasty garden surrounded by a busy bazaar." },
      { name: "Former French Concession", description: "Leafy streets with historic villas, cafés and shops." },
      { name: "Shanghai Tower", description: "A 632 m tower with one of the world's highest observation decks." },
    ],
    faq: [],
    lat: "31.23",
    lng: "121.47",
    sort: 2,
  },
  {
    slug: "xian",
    name: "Xi'an",
    region: "Northwest China",
    heroImage: "/images/xian-terracotta.jpg",
    heroAlt: "Terracotta Warriors in Pit 1",
    summary: "Ancient capital of 13 dynasties and eastern end of the Silk Road — home of the Terracotta Army.",
    body: `Xi'an was China's capital for more than a thousand years and the starting point of the Silk Road. Today it is best known for the **Terracotta Army**, the 2,200-year-old clay soldiers guarding the tomb of China's first emperor.

## Plan your visit

Two days is ideal: one for the Terracotta Army (about an hour outside the city) and one for the City Wall, the Big Wild Goose Pagoda and the Muslim Quarter's food streets.

## Food

Xi'an is a noodle city. Try **biangbiang noodles**, **roujiamo** (often called the "Chinese hamburger") and **yangrou paomo**, a lamb soup with torn bread.`,
    bestTime: "March–May and September–November.",
    howLong: "2 days",
    gettingThere: "High-speed train from Beijing (~4.5 h) or flights from most Chinese cities; Xianyang Airport (XIY).",
    attractions: [
      { name: "Terracotta Army", description: "Thousands of life-size warriors, each with a unique face, in three excavated pits." },
      { name: "Ming City Wall", description: "A complete 14 km wall you can cycle on top of." },
      { name: "Muslim Quarter", description: "Busy food streets run by the city's Hui Muslim community." },
      { name: "Big Wild Goose Pagoda", description: "A Tang-dynasty Buddhist pagoda with a fountain show in the evening." },
    ],
    faq: [],
    lat: "34.34",
    lng: "108.94",
    sort: 3,
  },
  {
    slug: "chengdu",
    name: "Chengdu",
    region: "Southwest China",
    heroImage: "/images/chengdu-panda.jpg",
    heroAlt: "Giant panda at the Chengdu research base",
    summary: "Giant pandas, teahouses and Sichuan food in China's most relaxed big city.",
    body: `Chengdu is famous for two things: **giant pandas** and **Sichuan cuisine**. It is also one of China's most laid-back cities, where teahouses in public parks are full all day.

## Seeing the pandas

The Chengdu Research Base of Giant Panda Breeding is 30–40 minutes from the center. Arrive at opening time: pandas are most active when fed in the morning and sleep through the afternoon heat.

## Beyond the city

The **Leshan Giant Buddha** (1–2 hours away) and the sacred **Mount Emei** make great additions, and Chongqing is just over an hour by bullet train.`,
    bestTime: "March–June and September–November. Pandas are most active in cooler months.",
    howLong: "2–3 days",
    gettingThere: "Tianfu (TFU) and Shuangliu (CTU) airports; high-speed trains to Chongqing (~1 h) and Xi'an (~3.5 h).",
    attractions: [
      { name: "Giant Panda Base", description: "Pandas of all ages in large bamboo enclosures; arrive early." },
      { name: "People's Park", description: "Teahouses, ear-cleaners and dancing retirees." },
      { name: "Leshan Giant Buddha", description: "A 71 m Buddha carved into a riverside cliff in the 8th century." },
      { name: "Kuanzhai Alley", description: "Restored Qing-dynasty lanes with snacks and teahouses." },
    ],
    faq: [],
    lat: "30.66",
    lng: "104.07",
    sort: 4,
  },
  {
    slug: "chongqing",
    name: "Chongqing",
    region: "Southwest China",
    heroImage: "/images/chongqing-skyline.jpg",
    heroAlt: "Chongqing's Yuzhong peninsula skyline at night",
    summary: "A vertical, neon-lit megacity on the Yangtze — and the home of hot pot.",
    body: `Built on steep hills where the Yangtze and Jialing rivers meet, Chongqing has become one of China's most photographed cities: monorails through buildings, streets stacked on top of each other and skyscrapers glowing over the rivers.

## Why go

Young travelers and photographers love its "cyberpunk" nightscapes; food lovers come for **Chongqing hot pot** and noodles. It is also the starting point for **Yangtze River cruises** through the Three Gorges.`,
    bestTime: "March–May and October–November. Summers are very hot.",
    howLong: "2–3 days (plus 3–4 nights for a Yangtze cruise)",
    gettingThere: "Jiangbei Airport (CKG); bullet train from Chengdu in about 1 hour.",
    attractions: [
      { name: "Hongyadong", description: "Stilted buildings on the cliffside, spectacular at night." },
      { name: "Liziba monorail station", description: "Where the Line 2 monorail runs through a residential building." },
      { name: "Yangtze River Cableway", description: "A cable car across the river with skyline views." },
      { name: "Ciqikou Ancient Town", description: "A riverside old town with snacks and teahouses." },
    ],
    faq: [],
    lat: "29.56",
    lng: "106.55",
    sort: 5,
  },
  {
    slug: "zhangjiajie",
    name: "Zhangjiajie",
    region: "Central China (Hunan)",
    heroImage: "/images/zhangjiajie-pillars.jpg",
    heroAlt: "Sandstone pillars in Zhangjiajie National Forest Park",
    summary: "Thousands of forest-topped sandstone pillars — the landscape often linked to the floating mountains of Avatar.",
    body: `Zhangjiajie National Forest Park, part of the Wulingyuan UNESCO World Heritage Site, is famous for more than 3,000 quartz-sandstone pillars rising from the forest.

## Planning tips

- Allow **at least two full days** in the park; tickets are valid for several days.
- Stay near the Wulingyuan entrance to save time.
- Add **Tianmen Mountain**, reached by a very long cable car from the city, and a night in the old river town of **Fenghuang**.`,
    bestTime: "April–June and September–November. Mist after rain makes the best photographs.",
    howLong: "3–4 days",
    gettingThere: "Zhangjiajie Hehua Airport (DYG) or high-speed train to Zhangjiajie West.",
    attractions: [
      { name: "Yuanjiajie", description: "The classic pillar viewpoints, reached by the Bailong elevator." },
      { name: "Tianmen Mountain", description: "Cable car, cliff walkway and the natural arch of Heaven's Gate." },
      { name: "Golden Whip Stream", description: "An easy, shaded valley walk beneath the pillars." },
      { name: "Fenghuang Ancient Town", description: "Stilt houses along a river, a few hours' drive away." },
    ],
    faq: [],
    lat: "29.12",
    lng: "110.48",
    sort: 6,
  },
  {
    slug: "guilin-yangshuo",
    name: "Guilin & Yangshuo",
    region: "South China (Guangxi)",
    heroImage: "/images/guilin-li-river.jpg",
    heroAlt: "Karst mountains along the Li River",
    summary: "Limestone peaks, slow rivers and rice terraces — the landscapes of classical Chinese painting.",
    body: `The karst peaks around Guilin and Yangshuo are among China's most famous views. Most travelers base themselves in **Yangshuo**, a small town surrounded by countryside that is perfect for cycling, rafting and hiking.

## Don't miss

- The **Li River cruise** from Guilin to Yangshuo.
- **Bamboo rafting** on the quieter Yulong River.
- The **Longji rice terraces**, about three hours north of Guilin.`,
    bestTime: "April–October; rice terraces are green from May and golden in late September–October.",
    howLong: "3–4 days",
    gettingThere: "Guilin Liangjiang Airport (KWL); high-speed trains to Guilin and Yangshuo stations.",
    attractions: [
      { name: "Li River", description: "A four-hour cruise through karst scenery." },
      { name: "Yulong River", description: "Bamboo rafting and cycling past villages and fields." },
      { name: "Longji Rice Terraces", description: "Centuries-old terraces with Zhuang and Yao villages." },
      { name: "Reed Flute Cave", description: "A large, colorfully lit limestone cave in Guilin." },
    ],
    faq: [],
    lat: "25.27",
    lng: "110.29",
    sort: 7,
  },
  {
    slug: "yunnan",
    name: "Yunnan",
    region: "Southwest China",
    heroImage: "/images/yunnan-lijiang.jpg",
    heroAlt: "Lijiang Old Town lit up at night",
    summary: "Snow mountains, old towns and a mosaic of ethnic cultures in China's far southwest.",
    body: `Yunnan is China's most diverse province, home to 25 of its officially recognized ethnic minorities. The classic route links **Kunming**, **Dali**, **Lijiang** and **Shangri-La**, rising from spring-like plateaus to Tibetan monasteries.

## Highlights

- **Lijiang Old Town** and the Naxi culture.
- **Jade Dragon Snow Mountain** and the glacier park.
- **Tiger Leaping Gorge**, one of the world's deepest river gorges.
- **Dali** and the shores of Erhai Lake.`,
    bestTime: "March–May and September–November. Yunnan is mild year-round; high-altitude areas are cold in winter.",
    howLong: "6–9 days",
    gettingThere: "Kunming Changshui Airport (KMG) or Lijiang Airport; high-speed rail connects Kunming, Dali and Lijiang.",
    attractions: [
      { name: "Lijiang Old Town", description: "Cobbled lanes and canals of the Naxi people." },
      { name: "Jade Dragon Snow Mountain", description: "Cable car to glacier viewpoints at over 4,500 m." },
      { name: "Erhai Lake & Dali", description: "Bai villages and a lakeside cycling route." },
      { name: "Shangri-La", description: "Tibetan culture and the Songzanlin Monastery." },
    ],
    faq: [],
    lat: "26.87",
    lng: "100.23",
    sort: 8,
  },
  {
    slug: "hong-kong",
    name: "Hong Kong",
    region: "South China",
    heroImage: "/images/hongkong-harbour.jpg",
    heroAlt: "Victoria Harbour and the Hong Kong skyline",
    summary: "A dramatic harbor city of skyscrapers, dim sum and green hiking trails — an easy start or end to a China trip.",
    body: `Hong Kong combines one of the world's great skylines with surprisingly wild hiking trails and outlying islands. It is also a convenient gateway: high-speed trains connect it with mainland China.

**Note:** Hong Kong has its own immigration rules, separate from mainland China. Check the Hong Kong Immigration Department's website for the latest requirements for US passport holders.`,
    bestTime: "October–December: sunny, dry and comfortable.",
    howLong: "2–3 days",
    gettingThere: "Hong Kong International Airport (HKG) with nonstop US flights; high-speed trains to Guangzhou, Shenzhen and beyond.",
    attractions: [
      { name: "Victoria Peak", description: "Ride the Peak Tram for the classic harbor view." },
      { name: "Star Ferry", description: "A cheap, iconic harbor crossing." },
      { name: "Dragon's Back trail", description: "One of the city's most scenic easy hikes." },
      { name: "Tian Tan Buddha", description: "A giant bronze Buddha on Lantau Island, reached by cable car." },
    ],
    faq: [],
    lat: "22.32",
    lng: "114.17",
    sort: 9,
  },
  {
    slug: "hangzhou",
    name: "Hangzhou",
    region: "East China",
    heroImage: "/images/hangzhou-west-lake.jpg",
    heroAlt: "West Lake with the Hangzhou skyline",
    summary: "West Lake, tea plantations and temples, one hour from Shanghai by bullet train.",
    body: `Marco Polo is said to have called Hangzhou the finest city in the world. Its centerpiece, **West Lake**, is a UNESCO World Heritage Site ringed by gardens, causeways and pagodas, while the hills behind it grow China's most famous green tea, **Longjing (Dragon Well)**.

## Ideal for

Travelers who want a slower day or two after Beijing or Shanghai: boat rides, cycling, tea tasting and temple visits.`,
    bestTime: "March–May (tea-picking season) and September–November.",
    howLong: "1–2 days",
    gettingThere: "High-speed train from Shanghai (about 1 hour); Xiaoshan Airport (HGH).",
    attractions: [
      { name: "West Lake", description: "Boats, causeways and lakeside gardens." },
      { name: "Lingyin Temple", description: "One of China's most important Buddhist temples, with cliff carvings." },
      { name: "Longjing tea villages", description: "Tea fields and tastings with farming families." },
    ],
    faq: [],
    lat: "30.27",
    lng: "120.15",
    sort: 10,
  },
  {
    slug: "suzhou",
    name: "Suzhou",
    region: "East China",
    heroImage: "/images/suzhou-garden.jpg",
    heroAlt: "The Humble Administrator's Garden in Suzhou",
    summary: "Classical gardens and canals — the 'Venice of the East', 25 minutes from Shanghai.",
    body: `Suzhou's classical gardens, nine of which are UNESCO World Heritage Sites, are masterpieces of landscape design. The old city is crossed by canals, and nearby water towns such as **Tongli** and **Zhouzhuang** preserve centuries-old architecture.

Visit as a day trip from Shanghai or spend a night to enjoy the gardens and canals in the quiet of the evening.`,
    bestTime: "March–May and September–November.",
    howLong: "1 day",
    gettingThere: "High-speed train from Shanghai (25–30 minutes).",
    attractions: [
      { name: "Humble Administrator's Garden", description: "The largest and most famous of Suzhou's gardens." },
      { name: "Pingjiang Road", description: "A canal-side street of teahouses and shops." },
      { name: "Tongli water town", description: "A quieter canal town with traditional bridges." },
    ],
    faq: [],
    lat: "31.3",
    lng: "120.58",
    sort: 11,
  },
];

export const themeSeeds = [
  { slug: "first-time-china", name: "First-Time China Tours", description: "The classic highlights, paced for travelers visiting China for the first time.", image: "/images/hero-great-wall.jpg", sort: 1 },
  { slug: "family", name: "Family Tours", description: "Kid-friendly pacing, pandas, hands-on activities and family rooms.", image: "/images/chengdu-panda.jpg", sort: 2 },
  { slug: "luxury-private", name: "Luxury Private Tours", description: "5-star hotels, senior guides and exclusive experiences.", image: "/images/west-lake-boat.jpg", sort: 3 },
  { slug: "cultural-historical", name: "Cultural & Historical Tours", description: "Imperial capitals, ancient wonders and living traditions.", image: "/images/beijing-temple-of-heaven.jpg", sort: 4 },
  { slug: "food", name: "Food Tours", description: "Peking duck, Sichuan spice, dumplings and street food with local experts.", image: "/images/food-peking-duck.jpg", sort: 5 },
  { slug: "nature-adventure", name: "Nature & Adventure", description: "Karst rivers, sandstone pillars, rice terraces and mountain trails.", image: "/images/zhangjiajie-pillars.jpg", sort: 6 },
  { slug: "modern-china", name: "Modern China & Technology", description: "Futuristic skylines, bullet trains and the cities shaping China today.", image: "/images/chongqing-hongyadong.jpg", sort: 7 },
  { slug: "photography", name: "Photography Tours", description: "Golden-hour timing and the best viewpoints, planned with photographers.", image: "/images/longji-terraces.jpg", sort: 8 },
];
