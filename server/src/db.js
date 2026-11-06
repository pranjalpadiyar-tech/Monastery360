const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

let prisma;
let isPostgresAvailable = false;

try {
  prisma = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error']
  });
} catch (err) {
  console.warn("PrismaClient initialization warning:", err.message);
}

// In-Memory store
const inMemoryStore = {
  users: [],
  monasteries: [],
  archiveItems: [],
  virtualTours: [],
  festivals: [],
  feedbacks: []
};

const comprehensiveMonasteriesData = [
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
    nearbyAttractions: [
      { name: "Jawaharlal Nehru Botanical Garden", distance: "1.5 km", description: "Lush botanical gardens with rare Himalayan flora and tranquil walking trails." },
      { name: "Saramsa Garden", distance: "14 km", description: "Renowned fruit and orchid nursery garden with colorful alpine flower beds." },
      { name: "Shanti Viewpoint", distance: "2 km", description: "Scenic vantage point offering panoramic views of Gangtok city across the valley." }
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
        title: "Main Prayer Hall (Lhakhang & Golden Stupa)",
        roomName: "Main Prayer Hall",
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80",
        description: "Grand central sanctuary housing silk brocade thangkas, sacred relics, and the golden throne of the 16th Gyalwa Karmapa.",
        hotspots: [
          { pitch: -2.1, yaw: 132.9, type: "info", text: "Sacred Golden Stupa containing the holy relics of the 16th Karmapa." },
          { pitch: 1.5, yaw: -50.2, type: "info", text: "Central Altar & Golden Buddha Shakyamuni statue." },
          { pitch: -15.0, yaw: 10.0, type: "info", text: "Thangka galleries of the Karma Kagyu Golden Rosary masters." }
        ]
      },
      {
        title: "Grand Courtyard of Sacred Cham Mask Dances",
        roomName: "Cham Courtyard",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "Expansive flagstone arena where monks in silk costumes perform sacred Gutor Chham dances on Losar eve.",
        hotspots: [
          { pitch: 0, yaw: 90, type: "info", text: "Central ceremonial flagpole (Darchok) with consecrated prayer flags." },
          { pitch: -5, yaw: -45, type: "info", text: "Spectator galleries overlooking the Gangtok hill ridges." },
          { pitch: 10, yaw: 170, type: "info", text: "Entrance stairs leading to the upper shrine halls." }
        ]
      },
      {
        title: "Karma Shri Nalanda Institute (Monastic College)",
        roomName: "Nalanda Institute",
        panoramaUrl: "https://pannellum.org/images/bma-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=400&q=80",
        description: "Renowned international center of higher Buddhist studies, dialectics, debate halls, and philosophical classrooms.",
        hotspots: [
          { pitch: 5, yaw: 40, type: "info", text: "Dialectical debate floor where senior monks engage in Buddhist logic debates." },
          { pitch: -8, yaw: 120, type: "info", text: "Golden statues of Nagarjuna, Asanga, and Mahayana philosophers." }
        ]
      },
      {
        title: "Ancient Scripture & Xylograph Library Vault",
        roomName: "Scripture Vault",
        panoramaUrl: "https://pannellum.org/images/jfk.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=400&q=80",
        description: "Sacred library preserving rare hand-printed Tibetan block-print scriptures, Kangyur, and Sanskrit commentaries.",
        hotspots: [
          { pitch: 0, yaw: 60, type: "info", text: "Hand-carved Derge wooden xylograph printing blocks." },
          { pitch: -10, yaw: -70, type: "info", text: "Silk-wrapped Sanskrit palm-leaf manuscripts preserved in glass reliquaries." }
        ]
      },
      {
        title: "Entrance Gateway & Himalayan Ridge Path",
        roomName: "Entrance Gateway",
        panoramaUrl: "https://pannellum.org/images/charles-street.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=400&q=80",
        description: "Scenic paved mountain trail lined with massive copper prayer wheels and pine trees leading into the monastery.",
        hotspots: [
          { pitch: 0, yaw: 0, type: "info", text: "Four Great Heavenly Kings (Lokapala) entrance wall murals." },
          { pitch: -12, yaw: 110, type: "info", text: "Copper prayer wheels turned by arriving pilgrims." }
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
    nearbyAttractions: [
      { name: "Ganesh Tok Viewpoint", distance: "2.5 km", description: "Temple and observation deck with panoramic views of Kanchenjunga and Gangtok." },
      { name: "Tashi Viewpoint", distance: "5.5 km", description: "Famous sunrise viewpoint showcasing the snow-capped Himalayan peaks." },
      { name: "Gangtok Ropeway (Cable Car)", distance: "3.2 km", description: "Breathtaking zigzag aerial tramway overlooking the Gangtok hillside." }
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
        title: "Main Tantric Sanctuary & Guru Shrine",
        roomName: "Main Sanctuary",
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1582650625119-3a31f8418b7d?auto=format&fit=crop&w=400&q=80",
        description: "Intimate inner sanctum housing statues of Guru Padmasambhava, Avalokiteshvara, and protective wrathful deities.",
        hotspots: [
          { pitch: 0, yaw: 100, type: "info", text: "Main Sanctuary dedicated to Guru Padmasambhava, Loketeswara, and Buddha." },
          { pitch: -10, yaw: -30, type: "info", text: "Entrance Porch with wheel of life and guardian deities." }
        ]
      },
      {
        title: "Detor Cham Sacred Dance Courtyard",
        roomName: "Detor Cham Arena",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1609137144820-21f4ec38d8f0?auto=format&fit=crop&w=400&q=80",
        description: "Courtyard overlooking the Gangtok ridge where monks perform the miraculous Singhe Chaam snow lion dance.",
        hotspots: [
          { pitch: 0, yaw: 120, type: "info", text: "Spectacular panoramic viewpoint of Gangtok city and Kanchenjunga." },
          { pitch: -12, yaw: -60, type: "info", text: "Lama Musicians pavilion where cymbals, long horns (dungchen), and drums resonate." }
        ]
      },
      {
        title: "Hermit Lama Druptob Karpo Meditation Grove",
        roomName: "Meditation Grove",
        panoramaUrl: "https://pannellum.org/images/bma-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80",
        description: "Historic hermitage shrine built on the original 1840 site where the flying tantric master Druptob Karpo meditated.",
        hotspots: [
          { pitch: 5, yaw: 50, type: "info", text: "Altar of Flying Master Druptob Karpo." }
        ]
      },
      {
        title: "Pine Forest Approach & Prayer Flag Pathway",
        roomName: "Pine Forest Pathway",
        panoramaUrl: "https://pannellum.org/images/charles-street.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=400&q=80",
        description: "Peaceful hillside path shaded by towering Himalayan pine trees and colorful lungta prayer flags fluttering in the breeze.",
        hotspots: [
          { pitch: 0, yaw: 10, type: "info", text: "Gateway chorten greeting visitors with auspicious Sanskrit mantras." }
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
    nearbyAttractions: [
      { name: "Rabdentse Ruins", distance: "2 km", description: "The historic stone ruins of the second capital of Sikkim from 1670 to 1814." },
      { name: "Singshore Bridge", distance: "25 km", description: "Highest suspension bridge in Sikkim offering dramatic gorge views." },
      { name: "Khecheopalri Sacred Lake", distance: "28 km", description: "Sacred wish-fulfilling lake revered by both Buddhists and Hindus." }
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
        title: "Sangtok Palri (7-Tiered Wooden Celestial Palace)",
        roomName: "Sangtok Palri Palace",
        panoramaUrl: "https://pannellum.org/images/bma-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=400&q=80",
        description: "The crown jewel of Sikkim: a miraculous 7-tiered wooden sculpture representing Guru Padmasambhava's heavenly realm Zangdok Palri.",
        hotspots: [
          { pitch: 5, yaw: 15, type: "info", text: "Top Floor housing the celestial palace model Zandog Palri." },
          { pitch: -8, yaw: 120, type: "info", text: "Main Altar with supreme statues of Guru Rinpoche." }
        ]
      },
      {
        title: "Premier Nyingma Grand Assembly Hall (Lhakhang)",
        roomName: "Main Assembly Hall",
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80",
        description: "Three-storied timber hall where the Ta-tshang monks (pure monks of Tibetan descent) conduct sovereign state pujas.",
        hotspots: [
          { pitch: 0, yaw: -70, type: "info", text: "Head Lama (Khanchhen) ceremonial throne." },
          { pitch: -10, yaw: 80, type: "info", text: "Mural of the Three Pioneer Saints of Sikkim (Lhatsun, Kathok, and Ngadak)." }
        ]
      },
      {
        title: "Monastic Library of Tantric Manuscripts",
        roomName: "Tantric Library",
        panoramaUrl: "https://pannellum.org/images/jfk.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=400&q=80",
        description: "Ancient archival archive storing hand-written xylographs and secret Nyingma Dzogchen meditation texts.",
        hotspots: [
          { pitch: 0, yaw: 45, type: "info", text: "17th-century original Terma scriptures revealed by Lhatsun Namkha Jigme." }
        ]
      },
      {
        title: "Pelling High Ridge & Kanchenjunga Vantage Point",
        roomName: "Himalayan Ridge",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "High-altitude courtyard at 2,085 meters offering breathtaking uninterrupted views of the five peaks of Mount Kanchenjunga.",
        hotspots: [
          { pitch: 0, yaw: 0, type: "info", text: "Direct line-of-sight to the historic ruins of Rabdentse royal palace below." }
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
    nearbyAttractions: [
      { name: "Ravangla Buddha Park (Tathagata Tsal)", distance: "28 km", description: "Spectacular 130-foot high seated golden Buddha statue surrounded by gardens." },
      { name: "Legship Kirateshwar Temple & River", distance: "14 km", description: "Ancient Shiva temple on the banks of holy Rangeet river." },
      { name: "Yuksom Historic Coronation Throne", distance: "22 km", description: "Stone coronation site where the first Chhogyal of Sikkim was crowned in 1642." }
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
        title: "Chorten Thongwa Rangdrol (Stupa of Liberation)",
        roomName: "Holy Stupa Courtyard",
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "The sacred stupa believed to wash away all negative karma and sins upon mere sight.",
        hotspots: [
          { pitch: 0, yaw: 45, type: "info", text: "Chorten Thongwa Rangdrol — the stupa that liberates upon sight." },
          { pitch: -5, yaw: -80, type: "info", text: "Main Temple housing Guru Padmasambhava image." }
        ]
      },
      {
        title: "Bhumchu Holy Water Sealed Sanctuary",
        roomName: "Bhumchu Sanctuary",
        panoramaUrl: "https://pannellum.org/images/bma-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80",
        description: "The mystical locked inner chamber where the consecrated holy water vase is kept under police and lamas' seal.",
        hotspots: [
          { pitch: 5, yaw: 0, type: "info", text: "Sacred Bhumchu altar where the sealed holy water vase is divined each March." }
        ]
      },
      {
        title: "River Confluence Ridge (Rangeet & Rathong Rivers)",
        roomName: "River Ridge Overlook",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80",
        description: "The sacred heart-shaped hill crowned by Tashiding, flanked by two turquoise glacial rivers.",
        hotspots: [
          { pitch: 0, yaw: 110, type: "info", text: "Rathong and Rangeet rivers confluence gorge view." }
        ]
      },
      {
        title: "Historic Woodblock Mani Stone Sanctuary",
        roomName: "Mani Stone Terrace",
        panoramaUrl: "https://pannellum.org/images/charles-street.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=400&q=80",
        description: "Terrace carved with thousands of slate stones inscribed with 'Om Mani Padme Hum'.",
        hotspots: [
          { pitch: 0, yaw: 30, type: "info", text: "Centuries-old stone inscriptions carved by devoted pilgrims." }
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
    nearbyAttractions: [
      { name: "Norbugang Coronation Throne", distance: "1.8 km", description: "Ancient stone coronation throne of the first Chhogyal under a massive pine tree." },
      { name: "Kathok Lake", distance: "2 km", description: "Sacred lake where lamas consecrated holy water for royal ceremonies." },
      { name: "Dzongri & Goecha La Trek Base", distance: "0.5 km", description: "Starting portal for high-altitude trekking into Kanchenjunga National Park." }
    ],
    festivals: [
      {
        name: "Lhabab Duchen",
        date: new Date("2026-11-01T00:00:00.000Z"),
        description: "Celebration of Lord Buddha's descent from the heavenly realm of Tushita back to Earth."
      }
    ],
    virtualTours: [
      {
        title: "Historic Two-Tiered Stone Lhakhang & Altar",
        roomName: "Stone Lhakhang",
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80",
        description: "Oldest existing monastery structure in Sikkim, crafted from solid river stones in 1701 AD.",
        hotspots: [
          { pitch: 0, yaw: 120, type: "info", text: "Historic stone entrance and consecrated ancient altar." }
        ]
      },
      {
        title: "Yuksom Pine Crest & Hermitage Trail",
        roomName: "Pine Crest Overlook",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "Secluded forest ridge at 2,100 meters where hermit monks retreated in silent meditation.",
        hotspots: [
          { pitch: 0, yaw: 90, type: "info", text: "Forest trail descending toward the Norbugang Coronation Throne." }
        ]
      },
      {
        title: "Lhatsun Chempo Memorial Meditation Shrine",
        roomName: "Lhatsun Shrine",
        panoramaUrl: "https://pannellum.org/images/jfk.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=400&q=80",
        description: "Inner memorial hall preserving holy statues of the pioneer saint who flew over Mount Kanchenjunga.",
        hotspots: [
          { pitch: 5, yaw: 0, type: "info", text: "Gilded statue of pioneer sage Lhatsun Namkha Jigme." }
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
      }
    ]
  },
  {
    name: "Sanga Choeling Monastery",
    slug: "sanga-choeling-monastery",
    sect: "Nyingma",
    era: "1697 AD",
    latitude: 27.3056,
    longitude: 88.2274,
    address: "Pelling, West Sikkim 737113",
    timings: "6:00 AM – 5:00 PM daily",
    description: "Perched on a high ridge opposite Pemayangtse at 2,150m, Sanga Choeling is the second oldest monastery in Sikkim, reachable by a beautiful 45-minute walking trail through pine groves.",
    history: "Founded in 1697 AD by Lhatsun Namkha Jigme, Sanga Choeling ('Island of the Guhyamantra Teaching') was built to preserve sacred esoteric Nyingma practices. It features antique statues, rare xylographs, and a monumental Chenrezig statue on the adjacent ridge with breathtaking Himalayan vistas.",
    images: [
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80"
    ],
    nearbyAttractions: [
      { name: "Chenrezig Skywalk", distance: "0.2 km", description: "Glass skywalk offering a thrilling aerial view over Pelling valley and Mount Kanchenjunga." },
      { name: "Pelling Helipad Viewpoint", distance: "2 km", description: "Vantage point with uninterrupted views of the Kanchenjunga range at sunrise." }
    ],
    festivals: [
      {
        name: "Lhabab Duchen & Sangha Prayers",
        date: new Date("2026-11-01T00:00:00.000Z"),
        description: "Annual congregational prayer and butter lamp offerings honoring Guru Padmasambhava."
      }
    ],
    virtualTours: [
      {
        title: "Main Guhyamantra Prayer Hall & Ancient Relics",
        roomName: "Main Sanctuary",
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80",
        description: "Founded in 1697 AD, this hall houses 17th-century clay statues and sacred Guhyamantra esoteric scriptures.",
        hotspots: [
          { pitch: 0, yaw: 0, type: "info", text: "Altar of Guru Padmasambhava consecrated in 1697 AD." },
          { pitch: 5, yaw: 90, type: "info", text: "Ancient xylograph scripture library preserved on silk woodblocks." }
        ]
      },
      {
        title: "Chenrezig Skywalk & Kanchenjunga Ridge",
        roomName: "Chenrezig Ridge Overlook",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "Panoramic cliffside overlook at 2,150m offering an unobstructed view of Mount Kanchenjunga and the glass skywalk.",
        hotspots: [
          { pitch: 0, yaw: -45, type: "info", text: "Monumental Chenrezig statue and glass skywalk platform." },
          { pitch: 5, yaw: 120, type: "info", text: "Panoramic view of Mount Kanchenjunga peak (8,586m)." }
        ]
      },
      {
        title: "Sacred Pine Hermitage Meditation Trail",
        roomName: "Hermitage Trail",
        panoramaUrl: "https://pannellum.org/images/charles-street.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80",
        description: "The peaceful forest path where pioneer yogis retreated for three-year silent meditation retreats.",
        hotspots: [
          { pitch: 0, yaw: 60, type: "info", text: "Ancient stone meditation cave and prayer flag grove." }
        ]
      }
    ],
    archiveItems: [
      {
        title: "17th Century Bronze Padmasambhava Relic",
        category: "ARTIFACT",
        description: "Consecrated bronze figurine placed during the initial 1697 foundation by pioneer saint Lhatsun Namkha Jigme.",
        fileUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Ralang Monastery",
    slug: "ralang-monastery",
    sect: "Kagyu",
    era: "1768 AD (Old Ralang), 1995 (Palchen Chosling)",
    latitude: 27.2889,
    longitude: 88.3583,
    address: "Ralang, Namchi, South Sikkim 737139",
    timings: "6:00 AM – 6:00 PM daily",
    description: "A prominent Karma Kagyu monastery established after the 9th Karmapa blessed the site with miraculous rice grains from Tibet. Home to the monumental Palchen Chosling temple.",
    history: "Ralang Monastery in South Sikkim was founded in 1768 AD by the fourth Chhogyal to commemorate the miraculous arrival of consecrated rice cast into the air from Tibet by the 9th Karmapa Wangchuk Dorje. In 1995, the colossal Palchen Chosling Monastery was consecrated by the 12th Gyaltsab Rinpoche, housing magnificent golden Buddha statues and hundreds of monks.",
    images: [
      "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80"
    ],
    nearbyAttractions: [
      { name: "Ravangla Buddha Park", distance: "12 km", description: "Giant 130ft seated Buddha statue surrounded by manicured Himalayan meditation gardens." },
      { name: "Ralong Hot Springs (Chachu)", distance: "7 km", description: "Natural sulfur thermal springs believed to hold therapeutic healing properties." }
    ],
    festivals: [
      {
        name: "Mahakala Cham Dance",
        date: new Date("2026-11-25T00:00:00.000Z"),
        description: "Spectacular masked dance festival performed annually in November in honor of protector deity Mahakala."
      }
    ],
    virtualTours: [
      {
        title: "Palchen Chosling Grand Assembly Hall & Golden Buddhas",
        roomName: "Palchen Assembly Hall",
        panoramaUrl: "https://pannellum.org/images/bma-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=400&q=80",
        description: "Monumental hall housing colossal gilded statues of the Buddha, Guru Padmasambhava, and Karma Kagyu lineage masters.",
        hotspots: [
          { pitch: 5, yaw: 90, type: "info", text: "Colossal gilded statues of Buddha and Kagyu masters." },
          { pitch: -5, yaw: -60, type: "info", text: "Intricate traditional timber pillars carved with auspicious dragons." }
        ]
      },
      {
        title: "Mahakala Sacred Cham Dance Courtyard",
        roomName: "Cham Arena",
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "Vast outdoor arena where hundreds of lamas gather annually in November for the dramatic Mahakala Cham.",
        hotspots: [
          { pitch: 0, yaw: 0, type: "info", text: "Central Cham arena marked for the sacred monastic circle dances." }
        ]
      },
      {
        title: "Old Ralang Historic Shrine (1768 AD)",
        roomName: "Old Ralang Sanctuary",
        panoramaUrl: "https://pannellum.org/images/jfk.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80",
        description: "The original 18th-century sanctuary blessed by the miraculous rice grains thrown from Tibet by the 9th Karmapa.",
        hotspots: [
          { pitch: 0, yaw: 45, type: "info", text: "Original 1768 stone shrine housing sacred relics and thangkas." }
        ]
      },
      {
        title: "Ravangla Himalayan Crest Viewpoint",
        roomName: "Ravangla Crest",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80",
        description: "Sweeping views of the southern Sikkim peaks and rolling tea gardens of Temi.",
        hotspots: [
          { pitch: 0, yaw: 135, type: "info", text: "Himalayan panoramic horizon overlooking Ravangla valley." }
        ]
      }
    ],
    archiveItems: [
      {
        title: "18th-century Mahakala Silk Appliqué Thangka",
        category: "ARTIFACT",
        description: "Rare five-meter silk tapestry brought out exclusively during the November Mahakala Cham festival.",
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
    latitude: 27.4194,
    longitude: 88.5833,
    address: "Phodong, North Sikkim 737116",
    timings: "7:00 AM – 5:30 PM daily",
    description: "Commissioned in 1740 AD by the fourth Chhogyal Gyurmed Namgyal, Phodong is one of Sikkim's six foremost monasteries, preserving ancient frescoes, murals, and scriptures.",
    history: "Phodong Monastery belongs to the Karma Kagyu lineage and is situated 38 km north of Gangtok in North Sikkim. Reconstructed with stone and timber following the 1905 earthquake, it retains its priceless 18th-century murals, thangkas, and an active community of over 260 ordained monks.",
    images: [
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80"
    ],
    nearbyAttractions: [
      { name: "Labrang Monastery", distance: "4 km", description: "Unique octagonal stone monastery built in 1814 AD." },
      { name: "Seven Sisters Waterfalls", distance: "18 km", description: "Breathtaking cascade dropping down seven distinct tiers along the North Sikkim highway." }
    ],
    festivals: [
      {
        name: "Phodong Cham Mask Dance",
        date: new Date("2026-12-18T00:00:00.000Z"),
        description: "Annual monastic Cham dance celebrated on the 28th and 29th days of the 10th Tibetan lunar month."
      }
    ],
    virtualTours: [
      {
        title: "Ancient Frescoes Inner Sanctuary & Altar",
        roomName: "Frescoes Sanctuary",
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80",
        description: "Sacred 18th-century inner shrine with authentic mural paintings depicting the 84 Mahasiddhas and Karma Kagyu gurus.",
        hotspots: [
          { pitch: 0, yaw: 0, type: "info", text: "Original 18th-century wall frescoes of the Mahasiddhas." },
          { pitch: 5, yaw: 75, type: "info", text: "Consecrated gilded altar of Gyurmed Namgyal era." }
        ]
      },
      {
        title: "North Sikkim Teesta Valley Monastic Terrace",
        roomName: "Valley Overlook",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80",
        description: "Terrace offering majestic vistas across the green mountain ranges and the winding Teesta river basin in North Sikkim.",
        hotspots: [
          { pitch: 0, yaw: 180, type: "info", text: "Courtyard overlooking the Teesta valley in North Sikkim." }
        ]
      },
      {
        title: "Phodong Cham Dance Outer Courtyard",
        roomName: "Monastic Courtyard",
        panoramaUrl: "https://pannellum.org/images/charles-street.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "Open flagstone court where over 260 monks assemble for sacred ritual prayers and lunar mask dances.",
        hotspots: [
          { pitch: 0, yaw: 45, type: "info", text: "Monastic assembly flags and entrance to monastic quarters." }
        ]
      }
    ],
    archiveItems: [
      {
        title: "18th-Century Kagyu Lineage Frescoes",
        category: "MURAL",
        description: "Detailed wall paintings preserved on the monastery's second-tier shrine depicting the 84 Mahasiddhas.",
        fileUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Labrang Monastery",
    slug: "labrang-monastery",
    sect: "Nyingma",
    era: "1814 AD",
    latitude: 27.4250,
    longitude: 88.5910,
    address: "Tumlong, North Sikkim 737116",
    timings: "7:00 AM – 5:00 PM daily",
    description: "Famous for its unique octagonal three-storied stone architecture and ancient museum of antique statues, musical horns, and royal regalia from Tumlong capital.",
    history: "Constructed in 1814 AD by Gyalshe Rigzing Chempow near Tumlong (the third capital of the Namgyal kingdom), Labrang Monastery ('Lamas' Residence') follows the Nyingma order. Its distinctive octagonal timber-and-stone structure is a singular masterpiece of Himalayan religious design.",
    images: [
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80"
    ],
    nearbyAttractions: [
      { name: "Tumlong Palace Ruins", distance: "2 km", description: "Historical ruins of the 19th-century royal palace of the Chhogyals of Sikkim." },
      { name: "Phodong Monastery", distance: "4 km", description: "Historic 18th-century Karma Kagyu monastic seat." }
    ],
    festivals: [
      {
        name: "Tumlong Cultural Prayers",
        date: new Date("2026-09-15T00:00:00.000Z"),
        description: "Special ancestral prayers held in commemoration of the former royal capital."
      }
    ],
    virtualTours: [
      {
        title: "Unique Octagonal Stone Lhakhang & Altar",
        roomName: "Octagonal Lhakhang",
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80",
        description: "Distinctive 1814 AD three-tier octagonal stone sanctuary — one of only a few in the entire Buddhist world.",
        hotspots: [
          { pitch: 0, yaw: 0, type: "info", text: "Unique octagonal stone interior of Labrang Lhakhang." },
          { pitch: -5, yaw: 85, type: "info", text: "Antique copper-gilt butter lamps and ancient ceremonial thrones." }
        ]
      },
      {
        title: "Royal Tumlong Capital Heritage Terrace",
        roomName: "Tumlong Heritage Terrace",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "Overlook honoring Tumlong, the 19th-century capital of the Chhogyals of Sikkim.",
        hotspots: [
          { pitch: 0, yaw: 110, type: "info", text: "Tumlong palace ruins ridge and lush hillsides of North Sikkim." }
        ]
      },
      {
        title: "Ancient Musical Horns & Regalia Gallery",
        roomName: "Regalia Gallery",
        panoramaUrl: "https://pannellum.org/images/jfk.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=400&q=80",
        description: "Preserves two-meter long telescoping brass horns (Dungchen) and royal Namgyal artifacts.",
        hotspots: [
          { pitch: 0, yaw: -30, type: "info", text: "Sacred monastic instruments and centuries-old thangkas." }
        ]
      }
    ],
    archiveItems: [
      {
        title: "1814 Consecration Decree Manuscript",
        category: "DOCUMENT",
        description: "Original royal edict inscribed in gold ink on traditional handmade mulberry paper granting lands to Labrang.",
        fileUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Lingdum Monastery",
    slug: "lingdum-monastery",
    sect: "Kagyu",
    era: "1999 AD",
    latitude: 27.3278,
    longitude: 88.5861,
    address: "Ranka, East Sikkim 737102",
    timings: "6:00 AM – 6:00 PM daily",
    description: "Pal Zurmang Kagyud Monastery, situated in scenic Ranka, showcases majestic classical Tibetan architecture, expansive prayer courtyards, and a grand golden Buddha statue.",
    history: "Consecrated in 1999 under the divine vision of the 12th Zurmang Gharwang Rinpoche, Lingdum Monastery is a modern spiritual marvel nestled among green mountain ridges near Gangtok. The complex features a 5-meter gilded Buddha Shakyamuni, sprawling courtyards for annual Cham performances, and the Zurmang Buddhist College.",
    images: [
      "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80"
    ],
    nearbyAttractions: [
      { name: "Banjhakri Falls & Energy Park", distance: "6 km", description: "Scenic 100ft waterfall surrounded by lush ethnic shamans (Jhakri) theme park." },
      { name: "Gangtok Ropeway", distance: "14 km", description: "Cable car offering sweeping aerial views over Gangtok city and valley." }
    ],
    festivals: [
      {
        name: "Losar Mask Dance Festival",
        date: new Date("2027-02-09T00:00:00.000Z"),
        description: "Four days of sacred Cham dances performed in the vast courtyards to welcome the Tibetan New Year."
      }
    ],
    virtualTours: [
      {
        title: "Colossal Golden Buddha Grand Sanctuary",
        roomName: "Golden Buddha Hall",
        panoramaUrl: "https://pannellum.org/images/bma-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=400&q=80",
        description: "Spectacular 5-meter gilded Buddha Shakyamuni flanked by intricately painted murals and silk banners.",
        hotspots: [
          { pitch: 5, yaw: 0, type: "info", text: "5-meter gilded Buddha Shakyamuni consecrated by 12th Zurmang Gharwang Rinpoche." },
          { pitch: -5, yaw: 90, type: "info", text: "Monks' chanting cushions and traditional ceremonial drum stations." }
        ]
      },
      {
        title: "Grand Losar Mask Dance Flagstone Courtyard",
        roomName: "Losar Cham Courtyard",
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80",
        description: "Massive open prayer courtyard with hundreds of fluttering prayer flags where annual Losar dances take place.",
        hotspots: [
          { pitch: 0, yaw: 45, type: "info", text: "Massive open prayer courtyard with rows of prayer flags." }
        ]
      },
      {
        title: "Zurmang Buddhist College Upper Gallery",
        roomName: "College Balcony",
        panoramaUrl: "https://pannellum.org/images/jfk.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=400&q=80",
        description: "Upper colonnaded gallery overlooking the courtyard, housing Buddhist philosophy study rooms.",
        hotspots: [
          { pitch: 0, yaw: 90, type: "info", text: "Zurmang Buddhist Institute philosophy classrooms and debate terraces." }
        ]
      },
      {
        title: "Ranka Forest & Green Valley Panorama",
        roomName: "Ranka Forest Overlook",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "Sweeping views of pine-clad hillsides surrounding Ranka and the mist rising over the valley.",
        hotspots: [
          { pitch: 0, yaw: -120, type: "info", text: "Pine-clad mountain ridges of East Sikkim." }
        ]
      }
    ],
    archiveItems: [
      {
        title: "2000 Consecration Ceremony Photograph",
        category: "PHOTO",
        description: "Photograph documenting the grand consecration by high Tibetan and Sikkimese Rinpoches in the assembly hall.",
        fileUrl: "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Rinchenpong Monastery",
    slug: "rinchenpong-monastery",
    sect: "Nyingma",
    era: "1730 AD",
    latitude: 27.2403,
    longitude: 88.2678,
    address: "Rinchenpong, West Sikkim 737111",
    timings: "6:00 AM – 5:30 PM daily",
    description: "Perched on a high ridge at 1,700m in West Sikkim, Rinchenpong is celebrated for preserving the rare Ati Buddha (Adi Buddha / Kuntuzangpo) statue depicting primordial cosmic oneness in the Yab-Yum posture.",
    history: "Established in 1730 AD during the reign of the third Chhogyal Chagdor Namgyal, Rinchenpong Monastery is the third oldest monastery in Sikkim. It holds immense historical importance due to the legendary Poisoned Pokhri (pond) where local Lepcha warriors poisoned British invasion forces in 1860, and its sanctum preserves an exceptionally rare clay statue of Ati Buddha (Kuntuzangpo).",
    images: [
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80"
    ],
    nearbyAttractions: [
      { name: "Poisoned Pokhri", distance: "0.5 km", description: "Historic pond where Lepcha warriors poisoned the water to thwart the British invasion in 1860." },
      { name: "Resum Gompa", distance: "3 km", description: "Historic monastery retreat set in dense rhododendron and oak forests." },
      { name: "Rinchenpong Heritage House", distance: "1 km", description: "Traditional 150-year-old wooden Sikkimese heritage bungalow." }
    ],
    festivals: [
      {
        name: "Lhabab Duchen & Butter Lamp Offerings",
        date: new Date("2026-11-01T00:00:00.000Z"),
        description: "Special congregation offering 1,000 butter lamps to the Ati Buddha."
      }
    ],
    virtualTours: [
      {
        title: "Ati Buddha Primordial Sanctuary & Rare Yab-Yum Altar",
        roomName: "Ati Buddha Shrine",
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "Sanctum housing the rare 1730 AD consecrated Ati Buddha depicting primordial cosmic oneness.",
        hotspots: [
          { pitch: 0, yaw: 0, type: "info", text: "Primordial Ati Buddha (Kuntuzangpo) statue in Yab-Yum posture." },
          { pitch: 5, yaw: 80, type: "info", text: "Historic wooden pillars carved with eight auspicious Buddhist symbols." }
        ]
      },
      {
        title: "Rinchenpong Mountain Crest & Kanchenjunga Overlook",
        roomName: "Himalayan Ridge",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80",
        description: "Panoramic view of Mount Kanchenjunga and Mount Kabru rising above West Sikkim forests.",
        hotspots: [
          { pitch: 0, yaw: 110, type: "info", text: "Mount Kanchenjunga and Kumbhakarna peaks horizon." }
        ]
      },
      {
        title: "Historic Resum Gompa Forest Trail",
        roomName: "Forest Pathway",
        panoramaUrl: "https://pannellum.org/images/charles-street.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80",
        description: "Peaceful stone-paved pilgrimage path shaded by ancient cryptomeria pine trees.",
        hotspots: [
          { pitch: 0, yaw: -45, type: "info", text: "Historic pine path leading toward the British-era Poisoned Pokhri." }
        ]
      }
    ],
    archiveItems: [
      {
        title: "18th-Century Gilded Ati Buddha Thangka",
        category: "ARTIFACT",
        description: "Sacred painting depicting the primordial Adi Buddha Samantabhadra, venerated since 1730 AD.",
        fileUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Tolung Monastery",
    slug: "tolung-monastery",
    sect: "Kagyu",
    era: "1860 AD",
    latitude: 27.5683,
    longitude: 88.4239,
    address: "Dzongu Reserve, Mangan, North Sikkim 737116",
    timings: "8:00 AM – 4:00 PM (Restricted access)",
    description: "One of the most remote and sacred wilderness sanctuaries in the Himalayas, nestled in the pristine Lepcha heartland of Dzongu. Preserves the holy relics and spiritual treasures of Lhatsun Namkha Jigme.",
    history: "Tolung Monastery in North Sikkim's Dzongu indigenous reserve was founded in the reign of Chhogyal Tsugphud Namgyal to safeguard Sikkim's most sacred relics from the Gurkha invasion of the late 18th and early 19th centuries. Every three years, in the Year of the Dragon, the sealed metal chests are opened for the public ritual sunning and darshan of relics.",
    images: [
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80"
    ],
    nearbyAttractions: [
      { name: "Dzongu Indigenous Reserve", distance: "0 km", description: "Protected sanctuary preserving Lepcha ethnic traditions and pristine wilderness." },
      { name: "Lingzya Waterfall", distance: "12 km", description: "Dramatic high cascade tumbling through tropical evergreen rainforest." }
    ],
    festivals: [
      {
        name: "Kagyat Mask Dance & Relic Exhibition",
        date: new Date("2026-12-28T00:00:00.000Z"),
        description: "Special triennial ritual exhibition of ancient sacred relics of Lhatsun Namkha Jigme."
      }
    ],
    virtualTours: [
      {
        title: "Sacred Sealed Reliquary Inner Chamber",
        roomName: "Relic Chamber",
        panoramaUrl: "https://pannellum.org/images/bma-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80",
        description: "Inner vault where sealed iron boxes preserve the holy robes, conch shells, and scriptures of pioneer saints.",
        hotspots: [
          { pitch: 0, yaw: 0, type: "info", text: "Sealed iron trunks housing sacred 17th-century relics." },
          { pitch: 5, yaw: 60, type: "info", text: "Ancient silver stupas consecrated by Chhogyal Tsugphud Namgyal." }
        ]
      },
      {
        title: "Tolung Alpine River Gorge Terrace",
        roomName: "Dzongu Gorge",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "Pristine Himalayan gorge flanked by ancient mossy forests and snowbound peaks.",
        hotspots: [
          { pitch: 0, yaw: 120, type: "info", text: "Wild glacial river gorge of upper Dzongu valley." }
        ]
      },
      {
        title: "Ancient Pine Hermitage Courtyard",
        roomName: "Hermitage Court",
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80",
        description: "Flagstone courtyard where secluded monastic ceremonies and butter lamp prayers take place.",
        hotspots: [
          { pitch: 0, yaw: 45, type: "info", text: "Ancient juniper offering furnace and meditation stone." }
        ]
      }
    ],
    archiveItems: [
      {
        title: "Lhatsun Chempo's Consecrated Bone Flute Relic",
        category: "ARTIFACT",
        description: "Sacred 17th-century thighbone trumpet (Kangling) attributed to founder saint Lhatsun Namkha Jigme.",
        fileUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Sinon Monastery",
    slug: "sinon-monastery",
    sect: "Nyingma",
    era: "1716 AD",
    latitude: 27.3200,
    longitude: 88.2500,
    address: "Sinon, near Tashiding, West Sikkim 737111",
    timings: "6:00 AM – 5:00 PM daily",
    description: "Built in 1716 atop a commanding ridge above the Rangit river, Sinon ('Suppressor of Demons') was constructed by Pedi Wangmo, daughter of the 2nd Chogyal Tensung Namgyal.",
    history: "Sinon Monastery ('The Suppressor of Fear and Evil') was founded in 1716 AD by Royal Princess Pedi Wangmo atop a magnificent hill above the Rathong-Rangeet river valley. It forms an essential link in the sacred Yuksom-Tashiding pilgrimage triangle, noted for its exquisite wall frescoes depicting peaceful and wrathful deities.",
    images: [
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80"
    ],
    nearbyAttractions: [
      { name: "Tashiding Monastery", distance: "8 km", description: "Sacred monastery housing the Chorten Thongwa Rangdrol." },
      { name: "Phur Tsachu Hot Springs", distance: "14 km", description: "Therapeutic mineral sulfur pools situated along the riverbank." }
    ],
    festivals: [
      {
        name: "Lhabab Duchen & Mani Prayers",
        date: new Date("2026-11-01T00:00:00.000Z"),
        description: "Congregation of West Sikkim villagers for 24-hour non-stop Mani recitation."
      }
    ],
    virtualTours: [
      {
        title: "Main Sinon Altar & Tantric Frescoes",
        roomName: "Sinon Lhakhang",
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80",
        description: "Original 18th-century sanctuary preserving the Guru Padmasambhava Eight Manifestations altar.",
        hotspots: [
          { pitch: 0, yaw: 0, type: "info", text: "Altar of the Eight Manifestations of Guru Rinpoche." },
          { pitch: 5, yaw: 85, type: "info", text: "Historical wall frescoes of protector deity Mahakala." }
        ]
      },
      {
        title: "Rangit River Gorge Panoramic Terrace",
        roomName: "Rangit Viewpoint",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "Commanding views over the cascading Rangeet river gorge and southern Himalayan hills.",
        hotspots: [
          { pitch: 0, yaw: 110, type: "info", text: "Deep river gorge where the Rangeet river flows south toward Bengal." }
        ]
      },
      {
        title: "Ancient Mani Prayer Wheel Pavilion",
        roomName: "Mani Pavilion",
        panoramaUrl: "https://pannellum.org/images/charles-street.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80",
        description: "Colonnade of embossed bronze prayer wheels turned continuously by visiting pilgrims.",
        hotspots: [
          { pitch: 0, yaw: -30, type: "info", text: "Historic heavy bronze prayer wheels filled with millions of mantras." }
        ]
      }
    ],
    archiveItems: [
      {
        title: "1716 Consecration Stone Inscription",
        category: "DOCUMENT",
        description: "Carved stone tablet documenting Princess Pedi Wangmo's royal patronage of the monastery.",
        fileUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Kewzing Monastery",
    slug: "kewzing-monastery",
    sect: "Nyingma",
    era: "19th Century AD",
    latitude: 27.3015,
    longitude: 88.3375,
    address: "Kewzing, near Ravangla, South Sikkim 737139",
    timings: "6:30 AM – 5:30 PM daily",
    description: "Surrounded by lush cardamom hills and sacred hillsides, Kewzing Monastery provides a tranquil meditation retreat between Ravangla and Legship.",
    history: "Founded in the mid-19th century in the picturesque village of Kewzing ('the land of wheat and cardamom'), this serene monastery preserves authentic Nyingma rituals and serves as a major community center for the regional Bhutia and Lepcha families.",
    images: [
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80"
    ],
    nearbyAttractions: [
      { name: "Maenam Wildlife Sanctuary", distance: "4 km", description: "High-altitude cloud forest preserve home to red pandas and medicinal plants." },
      { name: "Rayong Sunrise Viewpoint", distance: "6 km", description: "Breathtaking spot to catch first light hitting the Himalayan peaks." }
    ],
    festivals: [
      {
        name: "Saga Dawa Celebrations",
        date: new Date("2026-06-04T00:00:00.000Z"),
        description: "Sacred festival commemorating Buddha Shakyamuni's birth, enlightenment, and parinirvana."
      }
    ],
    virtualTours: [
      {
        title: "Main Meditation Hall & Butter Lamp Shrine",
        roomName: "Meditation Hall",
        panoramaUrl: "https://pannellum.org/images/bma-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80",
        description: "Serene prayer sanctum illuminated by hundreds of golden brass butter lamps.",
        hotspots: [
          { pitch: 0, yaw: 0, type: "info", text: "Main altar of Buddha Shakyamuni and Avalokiteshvara." },
          { pitch: -5, yaw: 75, type: "info", text: "Rows of traditional meditation cushions for resident monks." }
        ]
      },
      {
        title: "Maenam Mountain Ridge Overlook",
        roomName: "Maenam Overlook",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "Vantage point looking up toward the mist-clad heights of Maenam Hill (3,140m).",
        hotspots: [
          { pitch: 0, yaw: 135, type: "info", text: "Dense cloud forest canopy of Maenam Sanctuary." }
        ]
      },
      {
        title: "Cardamom Grove Monastic Garden",
        roomName: "Monastic Garden",
        panoramaUrl: "https://pannellum.org/images/charles-street.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80",
        description: "Peaceful terraced monastery garden with aromatic cardamom plantations and prayer flags.",
        hotspots: [
          { pitch: 0, yaw: 50, type: "info", text: "Monastery herbal and medicinal garden." }
        ]
      }
    ],
    archiveItems: [
      {
        title: "19th-Century Bodhisattva Wood Carving",
        category: "ARTIFACT",
        description: "Exquisite hand-carved cedar Bodhisattva image preserved in the private abbot chamber.",
        fileUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Lachen Monastery (Ngodub Choling)",
    slug: "lachen-monastery",
    sect: "Nyingma",
    era: "1858 AD",
    latitude: 27.7167,
    longitude: 88.5572,
    address: "Lachen, North Sikkim 737120",
    timings: "6:00 AM – 6:00 PM daily",
    description: "Perched at 2,750m in North Sikkim's apple valleys on the route to sacred Gurudongmar Lake, Lachen Monastery preserves ancient prayer wheels, woodblock carvings, and Tibetan ceremonial drums.",
    history: "Founded in 1858 AD by Lama Karchen Dorje with the blessing of the 8th Chhogyal, Lachen Monastery ('The Haven of Good Fortune') serves the high-altitude Lachenpa tribal community. Its massive prayer hall overlooks glacial pine peaks and hosts the vibrant annual Chaam dances before high winter snows arrive.",
    images: [
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80"
    ],
    nearbyAttractions: [
      { name: "Gurudongmar Sacred Lake", distance: "66 km", description: "One of the highest freshwater lakes in the world at 5,430m, consecrated by Guru Padmasambhava." },
      { name: "Chopta Valley", distance: "30 km", description: "High-altitude alpine valley adorned with rhododendrons and meandering alpine streams." }
    ],
    festivals: [
      {
        name: "Lachen Losoong Mask Dance",
        date: new Date("2026-12-22T00:00:00.000Z"),
        description: "Winter harvest masked dances performed in traditional fur-lined yak-wool costumes."
      }
    ],
    virtualTours: [
      {
        title: "High-Altitude Assembly Hall & Gilded Buddha",
        roomName: "Lachen Assembly Hall",
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80",
        description: "Great prayer hall built with massive cedar timbers to endure freezing Himalayan winters.",
        hotspots: [
          { pitch: 0, yaw: 0, type: "info", text: "Three-meter gilded Buddha Shakyamuni flanked by Tibetan scroll thangkas." },
          { pitch: -5, yaw: 90, type: "info", text: "Traditional ceremonial long horn (Dungchen) stands." }
        ]
      },
      {
        title: "Snow-Capped Alpine Valley Overlook",
        roomName: "Alpine Valley Overlook",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "Breathtaking views of the 6,000-meter snow peaks enclosing Lachen village at 2,750m.",
        hotspots: [
          { pitch: 0, yaw: 110, type: "info", text: "Perpetually snow-capped mountain crests of North Sikkim." }
        ]
      },
      {
        title: "Ancient Timber Courtyard & Prayer Wheels",
        roomName: "Timber Courtyard",
        panoramaUrl: "https://pannellum.org/images/charles-street.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80",
        description: "Heavy timber veranda lined with stone mani carvings and prayer wheels.",
        hotspots: [
          { pitch: 0, yaw: -40, type: "info", text: "Hand-turned wooden prayer wheels with Sanskrit dharanis." }
        ]
      }
    ],
    archiveItems: [
      {
        title: "1858 Royal Charter Grant by the 8th Chhogyal",
        category: "DOCUMENT",
        description: "Mulberry paper scroll granting ancestral highland grazing rights to the monastery.",
        fileUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Lachung Monastery (Samten Choling)",
    slug: "lachung-monastery",
    sect: "Nyingma",
    era: "1880 AD",
    latitude: 27.6891,
    longitude: 88.7430,
    address: "Lachung, Yumthang Valley, North Sikkim 737120",
    timings: "6:00 AM – 6:00 PM daily",
    description: "Situated at an elevation of 2,900m amid the dramatic rocky peaks and rhododendron forests of Lachung, Samten Choling serves as the spiritual lighthouse of Yumthang valley.",
    history: "Constructed in 1880 AD amid towering alpine rock pinnacles, Samten Choling Monastery in Lachung was established to cater to the spiritual needs of the Dzumsa governed Lachungpa people. It preserves beautiful clay statues of Guru Padmasambhava and displays remarkable colorful woodwork.",
    images: [
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=1200&q=80"
    ],
    nearbyAttractions: [
      { name: "Yumthang Valley of Flowers", distance: "24 km", description: "World-famous valley bursting with 24 species of wild rhododendrons in spring." },
      { name: "Zero Point (Yume Samdong)", distance: "50 km", description: "Perpetual snowline situated at 4,724m where the road ends near the Tibetan plateau." },
      { name: "Katao Snow Peak", distance: "28 km", description: "Adventure high peak offering pristine snow fields." }
    ],
    festivals: [
      {
        name: "Lachung Mask Dance Festival",
        date: new Date("2026-12-15T00:00:00.000Z"),
        description: "Sacred Cham performance attended by the entire village community dressed in traditional handwoven attire."
      }
    ],
    virtualTours: [
      {
        title: "Samten Choling Sanctuary & Guru Rinpoche Altar",
        roomName: "Sanctuary Altar",
        panoramaUrl: "https://pannellum.org/images/bma-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "Intricately hand-painted main sanctum housing Guru Padmasambhava with Avalokiteshvara.",
        hotspots: [
          { pitch: 5, yaw: 0, type: "info", text: "Guru Padmasambhava central altar adorned with silk brocades." },
          { pitch: -5, yaw: 85, type: "info", text: "Vibrant ceiling mandalas painted with natural mineral pigments." }
        ]
      },
      {
        title: "Rhododendron Valley & Snow Peaks Ridge",
        roomName: "Valley Ridge",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=400&q=80",
        description: "Panoramic vista over the river terraces and snow peaks guarding Yumthang valley at 2,900m.",
        hotspots: [
          { pitch: 0, yaw: 130, type: "info", text: "Towering granite peaks rising steeply above the Lachung Chu river." }
        ]
      },
      {
        title: "Traditional Lachungpa Prayer Flag Terraces",
        roomName: "Prayer Flag Terraces",
        panoramaUrl: "https://pannellum.org/images/charles-street.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80",
        description: "Fluttering white prayer banners (Lungta) inscribed with peace prayers across the valley.",
        hotspots: [
          { pitch: 0, yaw: -60, type: "info", text: "Ancient village Dzumsa gathering stone court." }
        ]
      }
    ],
    archiveItems: [
      {
        title: "Late 19th-Century Copper Altar Lamp Set",
        category: "ARTIFACT",
        description: "Set of seven consecrated repoussé copper offering bowls used in daily morning water offerings.",
        fileUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Karthok Monastery",
    slug: "karthok-monastery",
    sect: "Nyingma",
    era: "1700 AD",
    latitude: 27.3712,
    longitude: 88.2255,
    address: "Yuksom, West Sikkim 737113",
    timings: "6:00 AM – 5:00 PM daily",
    description: "Founded beside holy Kathok Lake, Karthok is one of the three premier Yuksom monasteries tied to the 1642 coronation of the first Chogyal of Sikkim.",
    history: "Karthok Monastery was established by Kathok Rigzin Chenpo, one of the three pioneer Tibetan lamas who crowned Phuntsog Namgyal as the first King of Sikkim at Norbugang in 1642. The monastery stands beside the tranquil emerald waters of Kathok Lake, which is revered as holy water for spiritual purification.",
    images: [
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80"
    ],
    nearbyAttractions: [
      { name: "Kathok Lake", distance: "0.1 km", description: "Sacred emerald lake where lamas consecrated holy coronation water." },
      { name: "Norbugang Coronation Stone", distance: "1.5 km", description: "The historic throne where the first Chhogyal of Sikkim was consecrated in 1642." },
      { name: "Dubdi Monastery", distance: "2.5 km", description: "Sikkim's oldest monastery situated on the pine crest above." }
    ],
    festivals: [
      {
        name: "Kathok Holy Water Festival",
        date: new Date("2026-10-18T00:00:00.000Z"),
        description: "Annual ceremony offering consecrated milk and prayers to the sacred lake water spirits."
      }
    ],
    virtualTours: [
      {
        title: "Kathok Sacred Lake Water Shrine",
        roomName: "Lake Shrine",
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80",
        description: "Tranquil stone shrine reflecting across the emerald waters of Kathok Lake.",
        hotspots: [
          { pitch: 0, yaw: 0, type: "info", text: "Holy Kathok Lake water reflection and prayer flags." },
          { pitch: 5, yaw: 80, type: "info", text: "Stone altar dedicated to Kathok Rigzin Chenpo." }
        ]
      },
      {
        title: "Holy Coronation Ridge Overlook",
        roomName: "Coronation Ridge",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80",
        description: "Looking across the Yuksom valley toward the historic Norbugang stone throne.",
        hotspots: [
          { pitch: 0, yaw: 95, type: "info", text: "Yuksom historic plateau — birth cradle of the kingdom of Sikkim." }
        ]
      },
      {
        title: "Ancient Kathok Lama Assembly Court",
        roomName: "Lama Court",
        panoramaUrl: "https://pannellum.org/images/jfk.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=400&q=80",
        description: "Historical stone sanctum preserving ancient statues and early Nyingma scriptures.",
        hotspots: [
          { pitch: 0, yaw: 35, type: "info", text: "Antique stone butter lamps and consecrated wooden thrones." }
        ]
      }
    ],
    archiveItems: [
      {
        title: "1642 Coronation Commemoration Scroll",
        category: "DOCUMENT",
        description: "Traditional manuscript recounting the spiritual pact between the three pioneer lamas at Yuksom.",
        fileUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Phensang Monastery",
    slug: "phensang-monastery",
    sect: "Nyingma",
    era: "1721 AD",
    latitude: 27.4333,
    longitude: 88.6000,
    address: "Phensang, North Sikkim 737116",
    timings: "7:00 AM – 5:00 PM daily",
    description: "Founded in 1721 during the time of the 3rd Lhatsun Rinpoche, Phensang Monastery houses one of the largest monastic orders in North Sikkim with vibrant annual sacred dances.",
    history: "Phensang Monastery in North Sikkim was established in 1721 AD by the 3rd Lhatsun Jigme Pawo. Reconstructed in 1948 after an accidental fire with royal assistance, it now houses over 300 monks and is renowned for its elaborate Cham dances during the Tibetan New Year (Losar).",
    images: [
      "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80"
    ],
    nearbyAttractions: [
      { name: "Phodong Monastery", distance: "6 km", description: "Major Karma Kagyu monastery with ancient frescoes." },
      { name: "Seven Sisters Waterfalls", distance: "14 km", description: "Spectacular multi-tiered cascade along North Sikkim highway." }
    ],
    festivals: [
      {
        name: "Phensang Sacred Chaam",
        date: new Date("2026-12-19T00:00:00.000Z"),
        description: "Grand annual mask dance celebrating the victory of Dharma over demonic negative forces."
      }
    ],
    virtualTours: [
      {
        title: "Phensang Grand Assembly Hall",
        roomName: "Grand Assembly Hall",
        panoramaUrl: "https://pannellum.org/images/alma.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80",
        description: "Expansive hall accommodating over 300 chanting lamas during congregational services.",
        hotspots: [
          { pitch: 0, yaw: 0, type: "info", text: "Statue of 3rd Lhatsun Rinpoche and Guru Padmasambhava." },
          { pitch: 5, yaw: 70, type: "info", text: "Gold-embossed pillars depicting mythical Garudas and Snow Lions." }
        ]
      },
      {
        title: "North Sikkim Mountain Terrace",
        roomName: "Mountain Terrace",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "Terrace offering wide panoramas of the misty valleys of North Sikkim.",
        hotspots: [
          { pitch: 0, yaw: 110, type: "info", text: "Verdant mountain ridges rolling down toward the Teesta river." }
        ]
      },
      {
        title: "Sacred Cham Mask Dance Courtyard",
        roomName: "Cham Courtyard",
        panoramaUrl: "https://pannellum.org/images/charles-street.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80",
        description: "Stone amphitheater where the annual December Chaam mask dances are held.",
        hotspots: [
          { pitch: 0, yaw: -30, type: "info", text: "Central dance circle dedicated to Mahakala and protector deities." }
        ]
      }
    ],
    archiveItems: [
      {
        title: "18th-Century Gilded Bronze Vajrasattva",
        category: "ARTIFACT",
        description: "Precious bronze figure holding vajra and bell used in tantric purification ceremonies.",
        fileUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Chawang Ani Monastery",
    slug: "chawang-ani-monastery",
    sect: "Nyingma",
    era: "19th Century AD",
    latitude: 27.4415,
    longitude: 88.6080,
    address: "Phensang Ridge, North Sikkim 737116",
    timings: "7:00 AM – 4:30 PM daily",
    description: "One of Sikkim's historic nunneries (Ani Gompa), tucked away peacefully on a slope near Phensang, offering an inspiring center of devotion and meditative seclusion for Buddhist nuns.",
    history: "Chawang Ani Monastery was built in the late 19th century as a dedicated meditative retreat for ordained women (anis) in Sikkim. Perched quietly amid terraced cornfields and pine trees, the nunnery is famous for its serene daily Tara prayers and delicate butter sculptures (tormas).",
    images: [
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80"
    ],
    nearbyAttractions: [
      { name: "Phensang Monastery", distance: "3 km", description: "Historic 18th-century Nyingma monastic seat." },
      { name: "Kabi Lungchok", distance: "16 km", description: "Sacred historical forest grove where Lepcha and Bhutia blood brotherhood treaty was signed." }
    ],
    festivals: [
      {
        name: "Tara Puja & Butter Lamp Festival",
        date: new Date("2026-08-25T00:00:00.000Z"),
        description: "Special congregational chanting of the 21 Praises to Tara for universal peace and compassion."
      }
    ],
    virtualTours: [
      {
        title: "Nunnery Prayer Lhakhang & Tara Shrine",
        roomName: "Tara Sanctuary",
        panoramaUrl: "https://pannellum.org/images/bma-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80",
        description: "Gentle and tranquil shrine hall dedicated to Green Tara (Jetsun Drolma), mother of all Buddhas.",
        hotspots: [
          { pitch: 0, yaw: 0, type: "info", text: "Green Tara (Jetsun Drolma) statue symbolizing swift compassionate action." },
          { pitch: -5, yaw: 65, type: "info", text: "Intricate handmade colored butter sculptures (Torma) crafted by nuns." }
        ]
      },
      {
        title: "Quiet Pine Crest Meditation Garden",
        roomName: "Pine Garden",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "Secluded mountain bench overlooking misty hills, dedicated to silent vipassana meditation.",
        hotspots: [
          { pitch: 0, yaw: 110, type: "info", text: "Peaceful forest trail connecting meditation cottages." }
        ]
      },
      {
        title: "Traditional Stone Living Quarters Walkway",
        roomName: "Quarters Pathway",
        panoramaUrl: "https://pannellum.org/images/charles-street.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80",
        description: "Paved river-stone walkway flanked by blooming hydrangeas and prayer wheels.",
        hotspots: [
          { pitch: 0, yaw: 40, type: "info", text: "Traditional stone dwelling quarters for resident Buddhist nuns." }
        ]
      }
    ],
    archiveItems: [
      {
        title: "19th-Century Green Tara Silk Thangka",
        category: "ARTIFACT",
        description: "Finely embroidered silk tapestry depicting the 21 forms of Mother Tara.",
        fileUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  },
  {
    name: "Bermoik Monastery",
    slug: "bermoik-monastery",
    sect: "Nyingma",
    era: "1952 AD",
    latitude: 27.2150,
    longitude: 88.3500,
    address: "Bermoik, South Sikkim 737126",
    timings: "6:00 AM – 6:00 PM daily",
    description: "Established along the mountain slopes of South Sikkim, Bermoik Monastery features scenic terraced lookouts over the Rangeet river basin and ornate gold-leaf wooden shrines.",
    history: "Bermoik Monastery was founded in 1952 by local devotees under the guidance of venerable lamas to serve as a beacon of Buddhist learning in southern Sikkim. The monastery stands amid terraced orchards and boasts exceptional woodwork executed in classical Himalayan style.",
    images: [
      "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80"
    ],
    nearbyAttractions: [
      { name: "Namchi Char Dham (Siddhesvara Dhaam)", distance: "12 km", description: "Magnificent pilgrimage complex perched on Solophok hill in South Sikkim." },
      { name: "Samdruptse Hill", distance: "14 km", description: "Colossal 45m gold-and-copper statue of Guru Padmasambhava overlooking Sikkim." },
      { name: "Temi Tea Garden", distance: "18 km", description: "Sikkim's only commercial organic tea estate sweeping along gentle mountain ridges." }
    ],
    festivals: [
      {
        name: "Guru Rinpoche Tsechu",
        date: new Date("2026-07-24T00:00:00.000Z"),
        description: "Celebration of the birth of Guru Padmasambhava on the 10th day of the fifth lunar month."
      }
    ],
    virtualTours: [
      {
        title: "Gold-Leaf Buddha Shrine & Chanting Hall",
        roomName: "Gold Leaf Shrine",
        panoramaUrl: "https://pannellum.org/images/bma-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=400&q=80",
        description: "Main shrine hall resplendent with gold-leaf timber filigree, silk hangings, and brass butter lamps.",
        hotspots: [
          { pitch: 0, yaw: 0, type: "info", text: "Central golden Buddha Shakyamuni flanked by Shariputra and Maudgalyayana." },
          { pitch: 5, yaw: 70, type: "info", text: "Gold-leaf carved dragon panels framing the abbot throne." }
        ]
      },
      {
        title: "Rangeet River Valley Panorama Terrace",
        roomName: "Rangeet Valley Overlook",
        panoramaUrl: "https://pannellum.org/images/cerro-toco-0.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80",
        description: "Wide terrace commanding sweeping views of South Sikkim's tea estates and the Rangeet gorge.",
        hotspots: [
          { pitch: 0, yaw: 120, type: "info", text: "Rangeet river basin valley extending toward Namchi." }
        ]
      },
      {
        title: "Hillside Prayer Wheel & Juniper Colonnade",
        roomName: "Juniper Colonnade",
        panoramaUrl: "https://pannellum.org/images/charles-street.jpg",
        thumbnailUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=400&q=80",
        description: "Open mountain walkway scented with fragrant burning juniper branches (Sang).",
        hotspots: [
          { pitch: 0, yaw: 45, type: "info", text: "Traditional stone incense burner for morning Sang offerings." }
        ]
      }
    ],
    archiveItems: [
      {
        title: "1952 Foundation Stone Edict",
        category: "DOCUMENT",
        description: "Handwritten historical charter documenting the community dedication of the monastery lands.",
        fileUrl: "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=800&q=80",
        fileType: "image/jpeg"
      }
    ]
  }
];

// Synchronous memory store initialization
function initInMemoryStore() {
  inMemoryStore.users = [];
  inMemoryStore.monasteries = [];
  inMemoryStore.archiveItems = [];
  inMemoryStore.virtualTours = [];
  inMemoryStore.festivals = [];
  inMemoryStore.feedbacks = [
    {
      id: "fb_1",
      name: "Tenzing D.",
      email: "tenzing@sikkim.org",
      monasterySlug: "rumtek-monastery",
      rating: 5,
      comment: "A transcendent experience. Hearing the morning chants in the Lhakhang was deeply peaceful. Highly recommend walking the outer kora prayer wheel path.",
      visitDate: "2026-10-15",
      createdAt: new Date("2026-10-15T10:00:00.000Z")
    },
    {
      id: "fb_2",
      name: "Ananya Sharma",
      email: "ananya@travel.in",
      monasterySlug: "pemayangtse-monastery",
      rating: 5,
      comment: "The Sangtok Palri wooden masterpiece on the top floor took my breath away. Remember to dress respectfully with covered shoulders.",
      visitDate: "2026-10-28",
      createdAt: new Date("2026-10-28T14:30:00.000Z")
    }
  ];

  const adminHash = bcrypt.hashSync("admin", 10);
  const adminLegacyHash = bcrypt.hashSync("Admin123!", 10);
  const visitorHash = bcrypt.hashSync("Visitor123!", 10);

  inMemoryStore.users.push(
    {
      id: "usr_admin",
      email: "admin",
      password: adminHash,
      name: "Heritage Administrator",
      role: "ADMIN",
      createdAt: new Date()
    },
    {
      id: "usr_admin_gmail",
      email: "admin@gmail.com",
      password: adminHash,
      name: "Heritage Administrator",
      role: "ADMIN",
      createdAt: new Date()
    },
    {
      id: "usr_admin_legacy",
      email: "admin@monastery360.org",
      password: adminLegacyHash,
      name: "Heritage Administrator",
      role: "ADMIN",
      createdAt: new Date()
    },
    {
      id: "usr_visitor",
      email: "visitor@monastery360.org",
      password: visitorHash,
      name: "Tashi Namgyal",
      role: "VISITOR",
      createdAt: new Date()
    }
  );

  for (let i = 0; i < comprehensiveMonasteriesData.length; i++) {
    const m = comprehensiveMonasteriesData[i];
    const mId = `mon_${m.slug}`;
    const monRecord = {
      id: mId,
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
      images: m.images,
      nearbyAttractions: m.nearbyAttractions || [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    inMemoryStore.monasteries.push(monRecord);

    for (let f = 0; f < (m.festivals || []).length; f++) {
      inMemoryStore.festivals.push({
        id: `fest_${m.slug}_${f}`,
        name: m.festivals[f].name,
        date: m.festivals[f].date,
        description: m.festivals[f].description,
        monasteryId: mId
      });
    }

    for (let t = 0; t < (m.virtualTours || []).length; t++) {
      inMemoryStore.virtualTours.push({
        id: `tour_${m.slug}_${t}`,
        monasteryId: mId,
        title: m.virtualTours[t].title || `Viewpoint ${t + 1}`,
        roomName: m.virtualTours[t].roomName || m.virtualTours[t].title || `View ${t + 1}`,
        thumbnailUrl: m.virtualTours[t].thumbnailUrl || m.images?.[0] || m.virtualTours[t].panoramaUrl,
        description: m.virtualTours[t].description || '',
        panoramaUrl: m.virtualTours[t].panoramaUrl,
        hotspots: m.virtualTours[t].hotspots,
        createdAt: new Date()
      });
    }

    for (let a = 0; a < (m.archiveItems || []).length; a++) {
      inMemoryStore.archiveItems.push({
        id: `arch_${m.slug}_${a}`,
        title: m.archiveItems[a].title,
        category: m.archiveItems[a].category,
        description: m.archiveItems[a].description,
        fileUrl: m.archiveItems[a].fileUrl,
        fileType: m.archiveItems[a].fileType,
        monasteryId: mId,
        createdAt: new Date()
      });
    }
  }
}

initInMemoryStore();

async function checkDatabaseConnection() {
  if (!prisma) return false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    isPostgresAvailable = true;
    console.log("Connected to PostgreSQL via Prisma successfully.");
    return true;
  } catch (err) {
    isPostgresAvailable = false;
    console.log("PostgreSQL not reached, using verified in-memory fallback store:", err.message);
    return false;
  }
}

const db = {
  prisma,
  isPostgresAvailable: () => isPostgresAvailable,
  checkConnection: checkDatabaseConnection,

  user: {
    findUnique: async ({ where }) => {
      if (isPostgresAvailable) {
        return prisma.user.findUnique({ where });
      }
      return inMemoryStore.users.find(u => 
        (where.id && u.id === where.id) || (where.email && u.email.toLowerCase() === where.email.toLowerCase())
      ) || null;
    },
    findFirst: async ({ where }) => {
      if (isPostgresAvailable) {
        return prisma.user.findFirst({ where });
      }
      if (where.OR && Array.isArray(where.OR)) {
        return inMemoryStore.users.find(u => {
          return where.OR.some(clause => {
            return (clause.id && u.id === clause.id) || 
                   (clause.email && u.email.toLowerCase() === clause.email.toLowerCase());
          });
        }) || null;
      }
      return inMemoryStore.users.find(u => 
        (where.id && u.id === where.id) || (where.email && u.email.toLowerCase() === where.email.toLowerCase())
      ) || null;
    },
    create: async ({ data }) => {
      if (isPostgresAvailable) {
        return prisma.user.create({ data });
      }
      const newUser = {
        id: `usr_${Date.now()}`,
        email: data.email,
        password: data.password,
        name: data.name,
        role: data.role || "VISITOR",
        createdAt: new Date()
      };
      inMemoryStore.users.push(newUser);
      return newUser;
    }
  },

  monastery: {
    findMany: async (args = {}) => {
      if (isPostgresAvailable) {
        return prisma.monastery.findMany(args);
      }
      let results = [...inMemoryStore.monasteries];
      const where = args.where;
      if (where) {
        if (where.sect) {
          results = results.filter(m => m.sect.toLowerCase() === where.sect.toLowerCase());
        }
        if (where.address && where.address.contains) {
          const districtFilter = where.address.contains.toLowerCase();
          results = results.filter(m => m.address.toLowerCase().includes(districtFilter));
        }
        if (where.OR) {
          results = results.filter(m => {
            return where.OR.some(clause => {
              if (clause.name?.contains) {
                return m.name.toLowerCase().includes(clause.name.contains.toLowerCase());
              }
              if (clause.description?.contains) {
                return m.description.toLowerCase().includes(clause.description.contains.toLowerCase());
              }
              return false;
            });
          });
        }
      }
      if (args.include) {
        results = results.map(m => {
          const mon = { ...m };
          if (args.include.virtualTours) {
            mon.virtualTours = inMemoryStore.virtualTours.filter(t => t.monasteryId === m.id);
          }
          if (args.include.festivals) {
            mon.festivals = inMemoryStore.festivals.filter(f => f.monasteryId === m.id);
          }
          if (args.include.archiveItems) {
            mon.archiveItems = inMemoryStore.archiveItems.filter(a => a.monasteryId === m.id);
          }
          return mon;
        });
      }
      return results;
    },
    findUnique: async ({ where, include }) => {
      if (isPostgresAvailable) {
        return prisma.monastery.findUnique({ where, include });
      }
      const item = inMemoryStore.monasteries.find(m => 
        (where.slug && m.slug === where.slug) || (where.id && m.id === where.id)
      );
      if (!item) return null;

      const res = { ...item };
      if (include) {
        if (include.virtualTours) {
          res.virtualTours = inMemoryStore.virtualTours.filter(t => t.monasteryId === item.id);
        }
        if (include.festivals) {
          res.festivals = inMemoryStore.festivals.filter(f => f.monasteryId === item.id);
        }
        if (include.archiveItems) {
          res.archiveItems = inMemoryStore.archiveItems.filter(a => a.monasteryId === item.id);
        }
      }
      return res;
    },
    create: async ({ data }) => {
      if (isPostgresAvailable) {
        return prisma.monastery.create({ data });
      }
      const newItem = {
        id: `mon_${Date.now()}`,
        name: data.name,
        slug: data.slug,
        description: data.description,
        history: data.history,
        sect: data.sect,
        era: data.era,
        latitude: parseFloat(data.latitude),
        longitude: parseFloat(data.longitude),
        address: data.address,
        timings: data.timings,
        images: data.images || [],
        nearbyAttractions: data.nearbyAttractions || [],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      inMemoryStore.monasteries.push(newItem);
      return newItem;
    },
    update: async ({ where, data }) => {
      if (isPostgresAvailable) {
        return prisma.monastery.update({ where, data });
      }
      const idx = inMemoryStore.monasteries.findIndex(m => 
        (where.id && m.id === where.id) || (where.slug && m.slug === where.slug)
      );
      if (idx === -1) throw new Error("Monastery not found");
      const updated = {
        ...inMemoryStore.monasteries[idx],
        ...data,
        updatedAt: new Date()
      };
      inMemoryStore.monasteries[idx] = updated;
      return updated;
    },
    delete: async ({ where }) => {
      if (isPostgresAvailable) {
        return prisma.monastery.delete({ where });
      }
      const idx = inMemoryStore.monasteries.findIndex(m => 
        (where.id && m.id === where.id) || (where.slug && m.slug === where.slug)
      );
      if (idx === -1) throw new Error("Monastery not found");
      const [removed] = inMemoryStore.monasteries.splice(idx, 1);
      // Cascade delete relations
      inMemoryStore.festivals = inMemoryStore.festivals.filter(f => f.monasteryId !== removed.id);
      inMemoryStore.virtualTours = inMemoryStore.virtualTours.filter(t => t.monasteryId !== removed.id);
      inMemoryStore.archiveItems = inMemoryStore.archiveItems.filter(a => a.monasteryId !== removed.id);
      return removed;
    }
  },

  archiveItem: {
    findMany: async ({ where = {}, include } = {}) => {
      if (isPostgresAvailable) {
        return prisma.archiveItem.findMany({ where, include });
      }
      let items = [...inMemoryStore.archiveItems];
      if (where.monasteryId) {
        items = items.filter(a => a.monasteryId === where.monasteryId);
      }
      if (where.category) {
        items = items.filter(a => a.category === where.category);
      }
      if (include && include.monastery) {
        items = items.map(a => ({
          ...a,
          monastery: inMemoryStore.monasteries.find(m => m.id === a.monasteryId)
        }));
      }
      return items;
    },
    create: async ({ data, include }) => {
      if (isPostgresAvailable) {
        return prisma.archiveItem.create({ data, include });
      }
      const item = {
        id: `arch_${Date.now()}`,
        title: data.title,
        category: data.category,
        description: data.description,
        fileUrl: data.fileUrl,
        fileType: data.fileType || "image/jpeg",
        monasteryId: data.monasteryId,
        createdAt: new Date()
      };
      inMemoryStore.archiveItems.push(item);
      if (include && include.monastery) {
        item.monastery = inMemoryStore.monasteries.find(m => m.id === item.monasteryId);
      }
      return item;
    }
  },

  virtualTour: {
    findMany: async ({ where } = {}) => {
      if (isPostgresAvailable) {
        return prisma.virtualTour.findMany({ where });
      }
      if (where && where.monasteryId) {
        return inMemoryStore.virtualTours.filter(t => t.monasteryId === where.monasteryId);
      }
      return inMemoryStore.virtualTours;
    }
  },

  festival: {
    findMany: async ({ where, orderBy } = {}) => {
      if (isPostgresAvailable) {
        return prisma.festival.findMany({ where, orderBy });
      }
      let items = [...inMemoryStore.festivals];
      if (where && where.monasteryId) {
        items = items.filter(f => f.monasteryId === where.monasteryId);
      }
      return items;
    }
  },

  feedback: {
    findMany: async ({ where } = {}) => {
      let list = [...inMemoryStore.feedbacks];
      if (where && where.monasterySlug) {
        list = list.filter(f => f.monasterySlug === where.monasterySlug);
      }
      return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    },
    create: async ({ data }) => {
      const fb = {
        id: `fb_${Date.now()}`,
        name: data.name,
        email: data.email,
        monasterySlug: data.monasterySlug || null,
        rating: data.rating || 5,
        comment: data.comment,
        visitDate: data.visitDate || null,
        createdAt: new Date()
      };
      inMemoryStore.feedbacks.unshift(fb);
      return fb;
    }
  }
};

module.exports = db;
