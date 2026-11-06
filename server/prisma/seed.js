const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const monasteriesData = [
  {
    name: "Rumtek Monastery",
    slug: "rumtek-monastery",
    sect: "Kagyu",
    era: "1734 (original), 1966 (current Dharma Chakra Centre)",
    latitude: 27.3156,
    longitude: 88.6314,
    address: "Rumtek, East Sikkim, Sikkim 737135",
    timings: "6:00 AM – 6:00 PM daily",
    description: "The Dharma Chakra Centre and main seat of the Karma Kagyu lineage in exile, surrounded by lush forested hills and rich sacred art.",
    history: "The original Rumtek Gonpa was founded in 1734 AD by the fourth Chhogyal Gyurmed Namgyal and is regarded as one of the major Kagyupa monasteries. The current Dharma Chakra Centre was established in 1962 by the 16th Gyalwa Karmapa Rangjung Rigpe Dorje after the King Sir Tashi Namgyal offered 74 acres of land. It serves as the main seat of the Karma Kagyu lineage in exile.",
    images: [
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80"
    ],
    festivals: [
      {
        name: "Saga Dawa",
        date: new Date("2026-06-04T00:00:00.000Z"),
        description: "Birth anniversary of Lord Buddha celebrated with grand procession, recitation of holy scriptures, and prayer ceremonies."
      },
      {
        name: "Guru Trungkar Tshechu",
        date: new Date("2026-07-24T00:00:00.000Z"),
        description: "Birth anniversary of Guru Padmasambhava with sacred Cham masked dances and invocation rituals."
      },
      {
        name: "Gutor Chham",
        date: new Date("2027-02-08T00:00:00.000Z"),
        description: "Eve of Losar/Tibetan New Year — mask dances performed during these festivals depicting victory of good over evil."
      }
    ],
    virtualTours: [
      {
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        hotspots: [
          {
            pitch: -2.1,
            yaw: 132.9,
            type: "info",
            text: "Main Prayer Hall (Lhakhang) - housing sacred thangkas and golden stupa."
          },
          {
            pitch: 1.5,
            yaw: -50.2,
            type: "info",
            text: "Courtyard of Sacred Cham Mask Dances."
          },
          {
            pitch: -15.0,
            yaw: 10.0,
            type: "info",
            text: "Monastic College (Karma Shri Nalanda Institute)."
          }
        ]
      }
    ],
    archiveItems: [
      {
        title: "Golden Stupa of the 16th Karmapa",
        category: "ARTIFACT",
        description: "Sacred golden reliquary stupa studded with precious turquoise, coral, and jewels preserving holy relics.",
        fileUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
      {
        title: "Kagyu Golden Rosary Lineage Murals",
        category: "MURAL",
        description: "Hand-painted frescoes detailing the transmission of Mahamudra teachings through Tilopa, Naropa, Marpa, and Milarepa.",
        fileUrl: "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
      {
        title: "18th-century Woodblock Kangyur Manuscript",
        category: "MANUSCRIPT",
        description: "Rare canonical Buddhist scripture printed from hand-carved Tibetan xylograph blocks.",
        fileUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Enchey Monastery",
    slug: "enchey-monastery",
    sect: "Nyingma",
    era: "1840 (original), 1909-1910 (current structure)",
    latitude: 27.3389,
    longitude: 88.6139,
    address: "Enchey, Gangtok, East Sikkim 737101",
    timings: "6:00 AM – 6:00 PM daily",
    description: "Perched gracefully above Gangtok with sweeping vistas of Mount Kanchenjunga, revered as the solitary hermitage blessed by Lama Druptob Karpo.",
    history: "Originally built in 1840 by Lama Druptob Karpo, Enchey is one of the most important seats of the Nyingma order. The present structure was built during 1909-1910 under the rule of Sidkeong Tulku, Namgyal ruler of Sikkim.",
    images: [
      "https://images.unsplash.com/photo-1582650625119-3a31f8418b7d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1609137144820-21f4ec38d8f0?auto=format&fit=crop&w=1200&q=80"
    ],
    festivals: [
      {
        name: "Detor Cham",
        date: new Date("2027-01-22T00:00:00.000Z"),
        description: "18th-19th day of 12th lunar month, Jan/Feb — vibrant mask dance festival celebrating tantric deities."
      },
      {
        name: "Singhe Chaam",
        date: new Date("2026-11-15T00:00:00.000Z"),
        description: "Held once every 3 years — rare sacred lion dance honouring the mythical snow lion and regional protective deities."
      },
      {
        name: "Pang Lhabsol",
        date: new Date("2026-09-08T00:00:00.000Z"),
        description: "Aug/Sep — commemorates blood-brotherhood oath between Bhutia and Lepcha communities with Kanchenjunga as witness."
      }
    ],
    virtualTours: [
      {
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        hotspots: [
          {
            pitch: 0,
            yaw: 100,
            type: "info",
            text: "Main Sanctuary dedicated to Guru Padmasambhava, Loketeswara, and Buddha."
          },
          {
            pitch: -10,
            yaw: -30,
            type: "info",
            text: "Entrance Porch with wheel of life and guardian deities."
          }
        ]
      }
    ],
    archiveItems: [
      {
        title: "Tantric Protective Deities Cham Mask",
        category: "ARTIFACT",
        description: "Carved wooden mask worn during the annual Detor Cham rituals to banish negative forces.",
        fileUrl: "https://images.unsplash.com/photo-1582650625119-3a31f8418b7d?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
      {
        title: "Mount Kanchenjunga Guardian Fresco",
        category: "MURAL",
        description: "Vibrant wall painting representing Dzonga, the guardian mountain deity of Sikkim riding a white snow lion.",
        fileUrl: "https://images.unsplash.com/photo-1609137144820-21f4ec38d8f0?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
      {
        title: "1910 Royal Charter of Sidkeong Tulku",
        category: "DOCUMENT",
        description: "Historical decree regulating the renovation and monastic code of Enchey Monastery.",
        fileUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Pemayangtse Monastery",
    slug: "pemayangtse-monastery",
    sect: "Nyingma",
    era: "1650-1651 (original shrine), 1705 (current site)",
    latitude: 27.3006,
    longitude: 88.2406,
    address: "Pelling, West Sikkim 737113",
    timings: "8:00 AM – 5:00 PM daily",
    description: "One of the oldest and premier monasteries of Sikkim, renowned for the supreme Sangtok Palri seven-tiered wooden sculpture.",
    history: "Began as a small shrine called 'Tsangkhang' founded by Lhatsun Chhenpo between 1650-1651 AD. In 1705, it was shifted to the present site and established as a monastery by Chhogyal Chhagdor Namgyal and Lama Khanchhen Rolpai Dorje (first head lama) in honour of Guru Padmasambhava. It is among Sikkim's oldest and most revered monastic institutions, housing rare artifacts, thangka paintings, and sacred relics.",
    images: [
      "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80"
    ],
    festivals: [
      {
        name: "Guru Drakmar Chamm festival",
        date: new Date("2027-02-14T00:00:00.000Z"),
        description: "Traditional masked dances embodying Guru Drakmar (wrathful manifestation of Guru Padmasambhava), held annually on 28th-29th day of 12th lunar month (Feb)."
      },
      {
        name: "Leu Dun Bum-Ther Monlam Chenmo",
        date: new Date("2026-10-20T00:00:00.000Z"),
        description: "10-day prayer recitation festival for universal peace and spiritual merit."
      }
    ],
    virtualTours: [
      {
        panoramaUrl: "https://pannellum.org/images/bma-0.jpg",
        hotspots: [
          {
            pitch: 5,
            yaw: 15,
            type: "info",
            text: "Top Floor housing the celestial palace model Zandog Palri."
          },
          {
            pitch: -8,
            yaw: 120,
            type: "info",
            text: "Main Altar with supreme statues of Guru Rinpoche."
          }
        ]
      }
    ],
    archiveItems: [
      {
        title: "Sangtok Palri (Zandog Palri) Masterpiece",
        category: "ARTIFACT",
        description: "Intricately carved 7-tiered wooden celestial palace sculpted entirely by Dungzin Rinpoche over five uninterrupted years.",
        fileUrl: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
      {
        title: "17th Century Lhatsun Chhenpo Thangka",
        category: "MURAL",
        description: "Sacred silk embroidered thangka portraying Lhatsun Namkha Jigme, patron saint of Sikkim.",
        fileUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
      {
        title: "Rare Nyingma Monastic Constitution Manuscript",
        category: "DOCUMENT",
        description: "Gold and silver ink calligraphed guidelines on Tibetan handmade daphne paper.",
        fileUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  }
];

async function main() {
  console.log("Seeding Monastery360 database...");

  // Seed Users
  const adminPassword = await bcrypt.hash("Admin123!", 10);
  const visitorPassword = await bcrypt.hash("Visitor123!", 10);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@monastery360.org" },
    update: {},
    create: {
      email: "admin@monastery360.org",
      password: adminPassword,
      name: "Heritage Administrator",
      role: "ADMIN"
    }
  });

  const visitorUser = await prisma.user.upsert({
    where: { email: "visitor@monastery360.org" },
    update: {},
    create: {
      email: "visitor@monastery360.org",
      password: visitorPassword,
      name: "Tashi Namgyal",
      role: "VISITOR"
    }
  });

  console.log(`Users seeded: ${adminUser.email} (ADMIN), ${visitorUser.email} (VISITOR)`);

  for (const m of monasteriesData) {
    const existing = await prisma.monastery.findUnique({
      where: { slug: m.slug }
    });

    let monastery;
    if (existing) {
      monastery = await prisma.monastery.update({
        where: { slug: m.slug },
        data: {
          name: m.name,
          sect: m.sect,
          era: m.era,
          latitude: m.latitude,
          longitude: m.longitude,
          address: m.address,
          timings: m.timings,
          description: m.description,
          history: m.history,
          images: m.images
        }
      });
      // Delete old related records for clean reload
      await prisma.festival.deleteMany({ where: { monasteryId: monastery.id } });
      await prisma.virtualTour.deleteMany({ where: { monasteryId: monastery.id } });
      await prisma.archiveItem.deleteMany({ where: { monasteryId: monastery.id } });
    } else {
      monastery = await prisma.monastery.create({
        data: {
          name: m.name,
          slug: m.slug,
          sect: m.sect,
          era: m.era,
          latitude: m.latitude,
          longitude: m.longitude,
          address: m.address,
          timings: m.timings,
          description: m.description,
          history: m.history,
          images: m.images
        }
      });
    }

    // Seed Festivals
    for (const f of m.festivals) {
      await prisma.festival.create({
        data: {
          name: f.name,
          date: f.date,
          description: f.description,
          monasteryId: monastery.id
        }
      });
    }

    // Seed Virtual Tours
    for (const t of m.virtualTours) {
      await prisma.virtualTour.create({
        data: {
          panoramaUrl: t.panoramaUrl,
          hotspots: t.hotspots,
          monasteryId: monastery.id
        }
      });
    }

    // Seed Archive Items
    for (const a of m.archiveItems) {
      await prisma.archiveItem.create({
        data: {
          title: a.title,
          category: a.category,
          description: a.description,
          fileUrl: a.fileUrl,
          fileType: a.fileType,
          monasteryId: monastery.id
        }
      });
    }

    console.log(`Seeded monastery: ${monastery.name}`);
  }

  console.log("Seeding completed successfully.");
}

if (require.main === module) {
  main()
    .catch((e) => {
      console.error("Error during seed:", e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

module.exports = { monasteriesData, main };
