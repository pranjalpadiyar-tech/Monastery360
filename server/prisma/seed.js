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
        title: "1962 Royal Welcome of the 16th Karmapa",
        category: "PHOTO",
        description: "Historical archival black-and-white photograph documenting the sacred arrival of the 16th Gyalwa Karmapa at Rumtek hosted by Sir Tashi Namgyal, Maharaja of Sikkim.",
        fileUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
      {
        title: "Vintage Photograph: 1960s Cham Dance at Rumtek",
        category: "PHOTO",
        description: "Rare archival sepia-toned gelatin print of Rumtek lamas performing sacred Cham dances wearing silk brocade and wrathful Mahakala masks.",
        fileUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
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
        title: "1910 Archival Photo: Sidkeong Tulku Rebuilding Enchey",
        category: "PHOTO",
        description: "Rare historical glass-plate negative photograph showing the reconstruction of Enchey Monastery under the patronage of Maharaja Sidkeong Tulku Namgyal in 1910.",
        fileUrl: "https://images.unsplash.com/photo-1582650625119-3a31f8418b7d?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
      {
        title: "Historical Photo: Early 20th Century Singhe Chaam Lion Dance",
        category: "PHOTO",
        description: "Vintage archival photograph capturing the sacred Snow Lion mask dance (Singhe Chaam) performed at Enchey with backdrop of Mount Kanchenjunga.",
        fileUrl: "https://images.unsplash.com/photo-1609137144820-21f4ec38d8f0?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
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
        title: "1894 John Claude White Archival Photo of Pemayangtse",
        category: "PHOTO",
        description: "Historical British archival photograph captured by Political Officer John Claude White in 1894, showing the grand three-storied timber architecture and lamas of Pemayangtse.",
        fileUrl: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
      {
        title: "Archival Photo: 1960s Sculpting of Sangtok Palri",
        category: "PHOTO",
        description: "Historical archival photograph of the late Dungzin Rinpoche intricately sculpting the 7-tier Zandog Palri wooden masterpiece inside Pemayangtse.",
        fileUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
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
  },
  {
    name: "Tashiding Monastery",
    slug: "tashiding-monastery",
    sect: "Nyingma",
    era: "1641 AD (original), 1717 AD",
    latitude: 27.3167,
    longitude: 88.2981,
    address: "Tashiding, West Sikkim 737111",
    timings: "6:00 AM – 6:00 PM daily",
    description: "Revered as the holiest spiritual sanctuary of Sikkim perched on a sacred conical hill between the Rangeet and Rathong rivers, home to the prophetic Bhumchu festival.",
    history: "Founded in 1641 AD by Ngadak Sempa Chempo Phunshok Rigzing, one of the three pioneer lamas who sanctified Sikkim and crowned the first Chhogyal. According to Buddhist prophecy, Guru Padmasambhava shot an arrow to consecrate this heart-shaped hill. Tashiding houses the famous Chorten Thongwa Rangdrol (the Stupa that cleanses sins upon mere sight).",
    images: [
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80"
    ],
    festivals: [
      {
        name: "Bhumchu Holy Water Festival",
        date: new Date("2027-03-02T00:00:00.000Z"),
        description: "Sacred ceremony on the 14th-15th day of the first Tibetan lunar month where the sealed sacred water vase is opened to divine the destiny, prosperity, and peace of Sikkim."
      },
      {
        name: "Saga Dawa Chamm",
        date: new Date("2026-06-04T00:00:00.000Z"),
        description: "Sacred masked dances honoring Lord Buddha's enlightenment around the holy stupas."
      }
    ],
    virtualTours: [
      {
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        hotspots: [
          {
            pitch: 0,
            yaw: 45,
            type: "info",
            text: "Chorten Thongwa Rangdrol — the stupa that liberates upon sight."
          },
          {
            pitch: -5,
            yaw: -80,
            type: "info",
            text: "Main Temple housing Guru Padmasambhava image."
          }
        ]
      }
    ],
    archiveItems: [
      {
        title: "1905 Historical Photo: Lamas at Tashiding Chorten",
        category: "PHOTO",
        description: "Archival expedition photograph showing the senior lamas of Tashiding congregated before the Chorten Thongwa Rangdrol during the Bhumchu festival in 1905.",
        fileUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
      {
        title: "Sacred Bhumchu Copper-Gilt Holy Water Urn",
        category: "ARTIFACT",
        description: "The 8th-century sacred consecrated brass and copper urn blessed by Guru Padmasambhava that preserves the holy water across centuries.",
        fileUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
      {
        title: "Tashiding Consecration Stone Inscription",
        category: "DOCUMENT",
        description: "Ancient stone edict inscribed with sacred mantras by Ngadak Sempa Chempo in 1641 AD.",
        fileUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Dubdi Monastery",
    slug: "dubdi-monastery",
    sect: "Nyingma",
    era: "1701 AD",
    latitude: 27.3695,
    longitude: 88.2238,
    address: "Yuksom, West Sikkim 737113",
    timings: "7:00 AM – 5:00 PM daily",
    description: "The oldest monastery in Sikkim, affectionately called 'The Hermitage', perched peacefully amid dense chestnut and pine forests above historic Yuksom.",
    history: "Dubdi Monastery, established in 1701 AD by Lhatsun Namkha Jigme during the reign of Sikkim's first king Phuntsog Namgyal, is widely regarded as the first Buddhist monastery ever built in Sikkim. Located at an altitude of 2,100 meters, this stone sanctuary served as a secluded meditative retreat for pioneer ascetics.",
    images: [
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80"
    ],
    festivals: [
      {
        name: "Lhabab Duchen",
        date: new Date("2026-11-01T00:00:00.000Z"),
        description: "Celebration of Lord Buddha's descent from the heavenly realm of Tushita back to Earth."
      },
      {
        name: "Guru Rinpoche Tshechu",
        date: new Date("2026-07-24T00:00:00.000Z"),
        description: "Annual special prayer ceremony honoring the great tantric saint who sanctified Yuksom."
      }
    ],
    virtualTours: [
      {
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        hotspots: [
          {
            pitch: 0,
            yaw: 120,
            type: "info",
            text: "Historic stone entrance and pine ridge view."
          },
          {
            pitch: 5,
            yaw: -30,
            type: "info",
            text: "Upper shrine housing statues of the three pioneer lamas."
          }
        ]
      }
    ],
    archiveItems: [
      {
        title: "1890s Archival Photograph of Dubdi Hermitage",
        category: "PHOTO",
        description: "Vintage archival gelatin photograph capturing the solitary stone shrine of Dubdi atop the pine crest above Yuksom, taken during the 1890s British Survey of Sikkim.",
        fileUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
      {
        title: "18th-century Daphne Paper Prayer Text",
        category: "MANUSCRIPT",
        description: "Rare handwritten liturgy used by Lhatsun Namkha Jigme's lineage disciples at Dubdi.",
        fileUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Ralang Monastery",
    slug: "ralang-monastery",
    sect: "Kagyu",
    era: "1768 AD (Old Ralang), 1995 (Palchen Chosling)",
    latitude: 27.3072,
    longitude: 88.3845,
    address: "Ralang, Namchi, South Sikkim 737139",
    timings: "6:00 AM – 6:00 PM daily",
    description: "The major Karma Kagyu monastic seat in South Sikkim, consecrated when grains of rice tossed by the 9th Karmapa from Tibet miraculously landed here.",
    history: "Legend tells that when the fourth Chhogyal visited Tibet, the 9th Karmapa promised to establish a seat in Sikkim and tossed sacred grains into the sky, which showered down on the hills of Ralang. In 1768 AD, the original monastery was built on that spot. In 1995, the colossal Palchen Chosling Monastery was consecrated by the 12th Gyaltsab Rinpoche.",
    images: [
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=1200&q=80"
    ],
    festivals: [
      {
        name: "Pang Lhabsol Cham",
        date: new Date("2026-09-08T00:00:00.000Z"),
        description: "Grand masked dances performed by resident monks celebrating Sikkim's sacred mountain deity Kanchenjunga."
      },
      {
        name: "Mahakala Cham",
        date: new Date("2026-11-28T00:00:00.000Z"),
        description: "Annual November mask dance festival honoring Yeshe Gonpo (Mahakala) to eliminate obstacles."
      }
    ],
    virtualTours: [
      {
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        hotspots: [
          {
            pitch: 2,
            yaw: 70,
            type: "info",
            text: "Palchen Chosling Grand Assembly Hall with massive Buddha statues."
          }
        ]
      }
    ],
    archiveItems: [
      {
        title: "1924 Historical Photo: Old Ralang Monks Assembly",
        category: "PHOTO",
        description: "Archival glass plate photograph of the Kagyu monks assembly in front of the historic 1768 Ralang Gonpa sanctuary.",
        fileUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
      {
        title: "Black Mahakala Silk Brocade Thangka",
        category: "MURAL",
        description: "Masterwork 18th-century silk thangka embodying the wrathful protector Mahakala, embroidered with silver threads.",
        fileUrl: "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Phodong Monastery",
    slug: "phodong-monastery",
    sect: "Kagyu",
    era: "1740 AD",
    latitude: 27.4183,
    longitude: 88.5839,
    address: "Phodong, North Sikkim 737116",
    timings: "7:00 AM – 5:30 PM daily",
    description: "One of the six premier monasteries of Sikkim, celebrated for ancient 18th-century frescoes and vibrant annual mask dances.",
    history: "Commissioned in 1740 AD by the fourth Chhogyal Gyurmed Namgyal, Phodong Monastery belongs to the Karma Kagyu sect. It was built as one of Sikkim's major spiritual centers, safeguarding ancient religious art, ancient texts, and rare mural depictions of the Kagyu mahasiddhas.",
    images: [
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=1200&q=80"
    ],
    festivals: [
      {
        name: "Phodong Cham Dance",
        date: new Date("2026-12-07T00:00:00.000Z"),
        description: "Celebrated on the 28th-29th day of the 10th Tibetan month with spectacular costumed mask dances."
      }
    ],
    virtualTours: [
      {
        panoramaUrl: "https://pannellum.org/images/bma-0.jpg",
        hotspots: [
          {
            pitch: 0,
            yaw: 0,
            type: "info",
            text: "Main shrine hall housing ancient Kagyu murals."
          }
        ]
      }
    ],
    archiveItems: [
      {
        title: "1912 Historical Photo: Phodong Masked Dancers",
        category: "PHOTO",
        description: "Rare historical black-and-white photograph depicting the monks of Phodong during the annual December Cham festival in 1912.",
        fileUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
      {
        title: "18th Century Kagyu Mahasiddha Fresco",
        category: "MURAL",
        description: "Original mineral-pigment fresco depicting Saraha and Tilopa on the interior sanctuary walls.",
        fileUrl: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Lingdum (Ranka) Monastery",
    slug: "lingdum-monastery",
    sect: "Kagyu",
    era: "1999 AD",
    latitude: 27.3090,
    longitude: 88.5670,
    address: "Ranka, East Sikkim 737102",
    timings: "6:00 AM – 6:00 PM daily",
    description: "Pal Zurmang Kagyud Monastery, an awe-inspiring architectural masterpiece in East Sikkim nestled among verdant hills, featuring golden stupas and monastic colleges.",
    history: "Constructed between 1992 and 1999 under the visionary spiritual direction of the 12th Zurmang Gharwang Rinpoche, Lingdum Monastery is the supreme seat of the Zurmang Kagyu lineage. Renowned for its classical Tibetan proportions, intricate hand-carved woodwork, and ornate gold-leaf pagodas.",
    images: [
      "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80"
    ],
    festivals: [
      {
        name: "Losar Mask Dances",
        date: new Date("2027-02-12T00:00:00.000Z"),
        description: "Spectacular New Year ritual mask dances in the grand paved courtyard attended by thousands of pilgrims."
      }
    ],
    virtualTours: [
      {
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        hotspots: [
          {
            pitch: -2,
            yaw: 15,
            type: "info",
            text: "Grand Monastic Courtyard with two-tiered Tibetan colonnades."
          }
        ]
      }
    ],
    archiveItems: [
      {
        title: "1999 Consecration Photo: Pal Zurmang Kagyud Inauguration",
        category: "PHOTO",
        description: "Archival color photograph documenting the grand opening and consecration ceremonies of Lingdum Monastery in 1999.",
        fileUrl: "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      },
      {
        title: "Intricate Hand-Hammered Copper-Gilt Stupa",
        category: "ARTIFACT",
        description: "Consecrated miniature reliquary stupa fashioned with Himalayan repoussé techniques.",
        fileUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  }
];

async function main() {
  console.log("Seeding Monastery360 database with 8 monasteries & rich historical archives...");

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
