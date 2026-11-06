// server/src/data/communityData.js
const communityData = {
  homestays: [
    {
      id: "hs_1",
      name: "Denzong Heritage Homestay",
      monasterySlug: "rumtek-monastery",
      monasteryName: "Rumtek Monastery",
      location: "Rumtek Village, East Sikkim (800m from Monastery)",
      hostName: "Karma & Dawa Bhutia",
      pricePerNight: "₹1,800",
      rating: 4.9,
      image: "https://images.unsplash.com/photo-1587061949409-02df41d5e562?auto=format&fit=crop&w=800&q=80",
      description: "Traditional Bhutia stone and pine wood home with organic kitchen gardens, serving home-cooked butter tea, momos, and gundruk soup.",
      amenities: ["Free Wi-Fi", "Organic Farm Food", "Monastery Morning Prayer Walk", "Mountain View Balcony"],
      contactPhone: "+91 98320 44123"
    },
    {
      id: "hs_2",
      name: "Kanchenjunga Vista Eco-Stay",
      monasterySlug: "pemayangtse-monastery",
      monasteryName: "Pemayangtse Monastery",
      location: "Upper Pelling, West Sikkim (1.2 km from Monastery)",
      hostName: "Pemba Lepcha",
      pricePerNight: "₹2,200",
      rating: 4.8,
      image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
      description: "Perched on the ridge overlooking Mount Kanchenjunga. Host is a retired monastery archivist with vast knowledge of Lhatsun Chhenpo's lineage.",
      amenities: ["Kanchenjunga Sunrise View", "Traditional Fireplace (Bukhari)", "Guided Heritage Walks", "Hot Water"],
      contactPhone: "+91 94341 55210"
    },
    {
      id: "hs_3",
      name: "Yuksom Pioneer Valley Lodge",
      monasterySlug: "dubdi-monastery",
      monasteryName: "Dubdi Monastery",
      location: "Yuksom, West Sikkim (Starting point of Dubdi forest trail)",
      hostName: "Sonam Norbu",
      pricePerNight: "₹1,500",
      rating: 4.9,
      image: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=800&q=80",
      description: "Cozy rural heritage homestay built from river stone and timber. Hosts organize early morning silent meditative treks to Dubdi Hermitage.",
      amenities: ["Forest Trail Access", "Local Millet Wine (Tongba)", "Trekking Gear Storage", "Bonfire"],
      contactPhone: "+91 97330 88765"
    },
    {
      id: "hs_4",
      name: "Tashiding Sacred Hill Stay",
      monasterySlug: "tashiding-monastery",
      monasteryName: "Tashiding Monastery",
      location: "Tashiding Village, West Sikkim (near Rathong river)",
      hostName: "Tashi & Mingma Sherpa",
      pricePerNight: "₹1,600",
      rating: 4.7,
      image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
      description: "Peaceful family home at the base of the sacred Tashiding hill. Ideal for pilgrims visiting during the annual Bhumchu holy water festival.",
      amenities: ["River View", "Vegetarian Buddhist Meals", "Meditation Room", "Local Guide"],
      contactPhone: "+91 96478 12390"
    }
  ],

  guides: [
    {
      id: "gd_1",
      name: "Tenzing Chewang Bhutia",
      expertise: "Karma Kagyu History & Tibetan Monastic Architecture",
      region: "East Sikkim (Rumtek, Lingdum, Enchey)",
      languages: ["English", "Hindi", "Nepali", "Bhutia/Tibetan"],
      experience: "12 years certified heritage guide",
      badge: "Sikkim Tourism Certified",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
      contact: "+91 98001 23456",
      bio: "Born in Rumtek village, Tenzing has dedicated his life to documenting the 16th Karmapa's oral histories and sacred Cham mask dance symbolism."
    },
    {
      id: "gd_2",
      name: "Phurba Lhamu Lepcha",
      expertise: "Nyingma Sacred Sites, Dubdi, Pemayangtse & Sacred Forests",
      region: "West Sikkim (Pelling, Yuksom, Tashiding)",
      languages: ["English", "Hindi", "Nepali", "Lepcha"],
      experience: "9 years eco-heritage specialist",
      badge: "Kanchenjunga Biosphere Guide",
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
      contact: "+91 97332 89012",
      bio: "Passionate about indigenous Lepcha-Bhutia cultural harmony (Pang Lhabsol traditions) and sacred lake/forest folklore of Sikkim."
    }
  ],

  artisans: [
    {
      id: "art_1",
      title: "Hand-Painted Mineral Pigment Thangkas",
      artisanName: "Lama Tsering Thangka Workshop",
      community: "Rumtek Artisan Cooperative",
      location: "Rumtek, East Sikkim",
      priceRange: "₹3,500 – ₹25,000",
      image: "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?auto=format&fit=crop&w=800&q=80",
      description: "Authentic Tibetan scroll paintings crafted using natural ground mineral pigments, crushed lapis lazuli, and pure 24K gold dust outlining sacred deities.",
      impact: "100% of proceeds support elderly master painters and fund apprentice scholarships for young monks."
    },
    {
      id: "art_2",
      title: "Handwoven Bhutia Carpets & Yak Wool Blankets",
      artisanName: "Pelling Women's Weaving Guild",
      community: "West Sikkim Weavers Cooperative",
      location: "Gyalshing / Pelling, West Sikkim",
      priceRange: "₹2,000 – ₹12,000",
      image: "https://images.unsplash.com/photo-1606744837616-56c9a5c6a6eb?auto=format&fit=crop&w=800&q=80",
      description: "Traditional backstrap and upright loom carpets featuring dragon, lotus, and endless knot (Shrivatsa) motifs colored with organic vegetable dyes.",
      impact: "Directly sustains 45 rural women artisans across West Sikkim mountain hamlets."
    },
    {
      id: "art_3",
      title: "Sacred Himalayan Herbal Monastic Incense",
      artisanName: "Tashiding Holy Hill Natural Fragrances",
      community: "Tashiding Eco-Sangha",
      location: "Tashiding, West Sikkim",
      priceRange: "₹250 – ₹800",
      image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80",
      description: "Pure juniper, sandalwood, saffron, and high-altitude rhododendron herbs formulated according to ancient Tibetan medicinal texts (Gyu-Zhi).",
      impact: "Ethically hand-harvested by local communities without chemical additives."
    }
  ],

  transport: [
    {
      id: "tr_1",
      route: "Gangtok ⇄ Rumtek Monastery",
      type: "Shared Jeep / Private Taxi",
      fare: "₹50 (Shared) / ₹700 (Private return)",
      frequency: "Every 20 minutes from Gangtok Deorali Stand",
      tips: "Morning 7 AM to 5 PM. Scenic 45-minute drive crossing Ranipool river."
    },
    {
      id: "tr_2",
      route: "Pelling ⇄ Pemayangtse & Rabdentse Ruins",
      type: "Local Cab / Walking Trail",
      fare: "₹300 (Cab) or free 25-minute pine forest walk",
      frequency: "Available all day from Pelling upper bazaar",
      tips: "Walking through the sacred pine trees is highly recommended for conscious pilgrims."
    },
    {
      id: "tr_3",
      route: "Geyzing / Pelling ⇄ Tashiding Monastery",
      type: "Shared Jeep / Sumo Taxi",
      fare: "₹120 (Shared) / ₹1,400 (Full Cab)",
      frequency: "Morning services at 7:30 AM, 11:00 AM, 2:00 PM",
      tips: "Road traverses scenic Rangeet river valleys. Reserve seats a day ahead during Bhumchu festival."
    }
  ]
};

module.exports = communityData;
