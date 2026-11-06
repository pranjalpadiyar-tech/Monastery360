const express = require('express');
const router = express.Router();
const { z } = require('zod');
const db = require('../db');

const chatSchema = z.object({
  question: z.string().min(2, 'Question is required'),
  monastery_slug: z.string().optional().nullable()
});

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// Real-time Live Weather Fetcher
async function fetchRealtimeWeather(location = 'Gangtok') {
  try {
    const url = `https://wttr.in/${encodeURIComponent(location)}?format=j1`;
    const res = await fetch(url, { headers: { 'User-Agent': 'Monastery360/2.0' }, signal: AbortSignal.timeout(3500) });
    if (res.ok) {
      const data = await res.json();
      const current = data.current_condition?.[0];
      if (current) {
        const desc = current.weatherDesc?.[0]?.value || 'Clear';
        const temp = current.temp_C;
        const humidity = current.humidity;
        const wind = current.windspeedKmph;
        return {
          answer: `🌤️ Real-Time Live Weather in ${location}, Sikkim:\n• Condition: ${desc}\n• Temperature: ${temp}°C\n• Humidity: ${humidity}%\n• Wind Speed: ${wind} km/h\n\nTips for travelers: Mountain weather can change quickly, so carry layered woolens and a light waterproof jacket.`,
          sources: [
            {
              title: `Live Weather Telemetry (${location})`,
              url: `https://wttr.in/${encodeURIComponent(location)}`,
              sourceType: 'Real-Time Meteorological API'
            }
          ]
        };
      }
    }
  } catch (err) {
    console.error('Weather fetch error:', err.message);
  }
  return null;
}

// Clean and normalize queries for live search engines
function cleanSearchQuery(query) {
  let q = query.trim().replace(/[?!.,;]/g, '');

  // Detect common Hindi/Hinglish patterns
  const lower = q.toLowerCase();

  if (lower.includes('capital') && lower.includes('sikkim')) {
    return 'Capital of Sikkim';
  }
  if (lower.includes('rajdhani') && lower.includes('sikkim')) {
    return 'Gangtok';
  }
  if (lower.includes('height of kanchenjunga') || lower.includes('kanchenjunga unchai')) {
    return 'Kangchenjunga';
  }
  if (lower.includes('oldest monastery') || lower.includes('sabse purana')) {
    return 'Dubdi Monastery';
  }
  if (lower.includes('how to reach') || lower.includes('kaise jaye') || lower.includes('kaise pahunche')) {
    return 'Transport in Sikkim';
  }
  if (lower.includes('history of sikkim') || lower.includes('sikkim ka itihas')) {
    return 'History of Sikkim';
  }

  // Remove generic query prefixes
  q = q.replace(/^(what is|who is|tell me about|explain|kya hai|kahan hai|kaise|batao|bataiye)\s+/i, '');
  return q.trim();
}

// Live real-time internet search using Wikipedia REST API & DuckDuckGo
async function searchWebRealtime(rawQuery) {
  try {
    const cleaned = cleanSearchQuery(rawQuery);

    // 1. Wikipedia Search API
    const wikiSearchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleaned)}&utf8=&format=json`;
    const searchRes = await fetch(wikiSearchUrl, {
      headers: { 'User-Agent': 'Monastery360/2.0 (heritage@monastery360.org)' },
      signal: AbortSignal.timeout(4000)
    });

    if (searchRes.ok) {
      const searchData = await searchRes.json();
      const firstResult = searchData?.query?.search?.[0];
      if (firstResult && firstResult.title) {
        // Fetch real-time summary extract
        const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(firstResult.title)}`;
        const summaryRes = await fetch(summaryUrl, {
          headers: { 'User-Agent': 'Monastery360/2.0 (heritage@monastery360.org)' },
          signal: AbortSignal.timeout(3500)
        });

        if (summaryRes.ok) {
          const summaryData = await summaryRes.json();
          if (summaryData.extract && summaryData.extract.length > 30) {
            return {
              answer: summaryData.extract,
              sources: [
                {
                  title: summaryData.title,
                  url: summaryData.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(summaryData.title)}`,
                  sourceType: 'Live Wikipedia Real-Time Knowledge'
                }
              ]
            };
          }
        }
      }
    }

    // 2. DuckDuckGo Instant Answer API fallback
    const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(cleaned)}&format=json&no_html=1&skip_disambig=1`;
    const ddgRes = await fetch(ddgUrl, { signal: AbortSignal.timeout(3000) });
    if (ddgRes.ok) {
      const ddgData = await ddgRes.json();
      if (ddgData.AbstractText && ddgData.AbstractText.length > 30) {
        return {
          answer: ddgData.AbstractText,
          sources: [
            {
              title: ddgData.Heading || cleaned,
              url: ddgData.AbstractURL || 'https://duckduckgo.com',
              sourceType: 'DuckDuckGo Live Web'
            }
          ]
        };
      }
    }
  } catch (err) {
    console.error('Real-time web search error:', err.message);
  }
  return null;
}

// Grounded answer generator matching exact query intent
function matchGroundedIntent(question, monastery) {
  const q = question.toLowerCase().trim();

  // 0. Conversational: Capabilities ("tum kya kar sakte ho", "what can you do", "help")
  const isCapabilitiesQuery = [
    'tum kya kar sakte ho', 'tum kya kr skte ho', 'kya kar sakte ho', 'kya kr skte ho',
    'kya kar sakte', 'kya kr skte', 'what can you do', 'what do you do', 'how can you help',
    'capabilities', 'features', 'help me', 'madad karo', 'madad chahiye',
    'kya kaam karte ho', 'tumhari kya khasiyat', 'tum kya jante ho'
  ].some(phrase => q.includes(phrase));

  if (isCapabilitiesQuery) {
    const isHindi = ['tum', 'kya', 'ho', 'kaun', 'karo', 'madad', 'apna', 'skte', 'sakte'].some(w => q.includes(w));
    if (isHindi) {
      return {
        answer: `Tashi Delek! 🙏 Main Monastery360 ka Dedicated AI Heritage Guide hoon — Sikkim ke pavitra Buddhist monasteries aur digital cultural preservation ke liye banaya gaya hoon.\n\nMain aapki in sabhi cheezon me madad kar sakta hoon:\n\n🏛️ 1. Monasteries ki Puri Jankari:\n• Sikkim ke 10+ pramukh monasteries (Dubdi 1701 AD, Tashiding 1641 AD, Pemayangtse 1705 AD, Sanga Choeling 1697 AD, Rumtek 1734/1966 AD, Enchey 1840 AD, Ralang, Phodong, Labrang, Lingdum) ka itihas, founding lamas, Chhogyal rajvansh, aur Nyingma/Kagyu sampradaya.\n\n🎭 2. Sacred Cham Mask Dances & Festivals:\n• Bhumchu holy water ceremony (Tashiding), Saga Dawa, Pang Lhabsol (Kanchenjunga worship), Detor Cham, Singhe Chaam (Snow Lion dance), aur Losar mask dances.\n\n🌤️ 3. Real-Time Mountain Weather (Live API):\n• Gangtok, Pelling, Yuksom, Namchi, aur Mangan ka live temperature, humidity, wind, aur yatra advisory. (Jaise: "Gangtok weather kaisa hai?")\n\n🗺️ 4. Pilgrimage Circuits & Travel Guide:\n• Western Sacred Circuit (88 km), East Royal Trail, North Corridor, kaise pahunche (Bagdogra IXB, Pakyong PYG, NJP railway), road routes, timings, aur visitor rules.\n\n📜 5. Digital Archives & Rare Relics:\n• Sangtok Palri (7-tiered wooden celestial palace), ancient xylograph manuscripts, thangka paintings, aur Wikimedia Commons historical photos.\n\n🌐 6. Real-Time Internet Search:\n• Agar aap Sikkim, Himalayas ya Buddhism se juda koi naya sawaal puchte hain, to main Wikipedia aur live web se real-time authentic answers dhoondh kar batata hoon!\n\nAap mujhse Hindi, English, ya Nepali me koi bhi sawaal puch sakte hain!`,
        sources: [{ title: 'Monastery360 AI Assistant Capabilities', topic: 'Platform Capabilities & Guide' }]
      };
    } else {
      return {
        answer: `Tashi Delek! 🙏 I am the Monastery360 AI Heritage & Travel Guide, dedicated to Sikkim's sacred Buddhist monasteries and digital cultural preservation.\n\nHere is what I can do for you:\n\n🏛️ 1. Complete Monastery Chronicles:\n• Authentic history, founding eras, royal land grants, and lineage details for Sikkim's 10+ monasteries (Dubdi 1701 AD, Tashiding 1641 AD, Pemayangtse 1705 AD, Sanga Choeling 1697 AD, Rumtek 1734/1966 AD, Enchey 1840 AD, Ralang, Phodong, Labrang, Lingdum).\n\n🎭 2. Sacred Cham Mask Dances & Festivals:\n• Sacred celebrations including Bhumchu (holy water vase divination), Saga Dawa, Pang Lhabsol (worship of Mount Kanchenjunga), Detor Cham, and Losar.\n\n🌤️ 3. Real-Time Himalayan Weather Telemetry:\n• Live weather, temperature, humidity, and travel advisories for Gangtok, Pelling, Yuksom, Namchi, and Mangan via Open-Meteo & wttr.in APIs.\n\n🗺️ 4. Pilgrimage Circuits & Travel Navigation:\n• Western Sacred Circuit (88 km), East Royal Trail, North Corridor, nearest airports (Pakyong PYG, Bagdogra IXB), railway hubs (NJP), road routes, and etiquette.\n\n📜 5. Digital Sacred Archives:\n• Exploration of the 7-tiered Sangtok Palri wooden palace, ancient woodblock xylographs, silk thangkas, and Wikimedia Commons open datasets.\n\n🌐 6. Live Web & Encyclopedia Intelligence:\n• Real-time search across live internet databases and Wikipedia for any mountain, Buddhist master, or Himalayan heritage query.\n\nFeel free to ask me questions in English, हिन्दी, or नेपाली!`,
        sources: [{ title: 'Monastery360 AI Assistant Capabilities', topic: 'Platform Capabilities & Guide' }]
      };
    }
  }

  // 0.1 Conversational: Identity ("who are you", "tum kaun ho")
  const isIdentityQuery = [
    'who are you', 'tum kaun ho', 'aap kaun ho', 'apna parichay', 'introduce yourself',
    'what is your name', 'tumhara naam kya hai', 'tera naam kya hai'
  ].some(phrase => q.includes(phrase));

  if (isIdentityQuery) {
    return {
      answer: `Tashi Delek! 🙏 Main Monastery360 ka AI Heritage Assistant hoon. Mera uddeshya Sikkim ke centuries-old Buddhist monasteries ke digital sanrakshan (cultural preservation) aur tourism ko promote karna hai. Main aapko monasteries ka itihas, 360° virtual tours, real-time weather, pilgrimage routes, aur festivals ki sahi jankari deta hoon.`,
      sources: [{ title: 'Monastery360 Digital Identity', topic: 'Platform Mission' }]
    };
  }

  // 0.2 Conversational: Greetings ("hello", "hi", "namaste", "tashi delek")
  const cleanQ = q.replace(/[?!.,;]/g, '').trim();
  const isGreeting = [
    'hello', 'hi', 'hey', 'namaste', 'tashi delek', 'pranam', 'good morning', 'good afternoon', 'good evening', 'kaha ho'
  ].some(w => cleanQ === w || cleanQ === w + ' ji');

  if (isGreeting) {
    return {
      answer: `Tashi Delek! 🙏 Welcome to Monastery360! Main Sikkim ke sacred monasteries ka AI Heritage Guide hoon. Main aapki yatra, monastery history, live weather, ya kisi festival ke baare me kya madad kar sakta hoon? Aap mujhse kuch bhi puch sakte hain!`,
      sources: [{ title: 'Monastery360 Welcome Guide', topic: 'Interactive Greeting' }]
    };
  }

  // 0.3 Conversational: Gratitude ("thank you", "thanks", "dhanyawad", "shukriya")
  const isGratitude = [
    'thank you', 'thanks', 'dhanyawad', 'dhanyavad', 'shukriya', 'thank u', 'thx'
  ].some(w => cleanQ.includes(w));

  if (isGratitude) {
    return {
      answer: `Thuji-chhe! (Thank you / धन्यवाद!) 🙏 Mujhe khushi hui ki main aapki madad kar saka. Sikkim ke monasteries, live weather, ya sacred circuits ke baare me kabhi bhi puchiye! Have a blessed journey. ✨`,
      sources: [{ title: 'Monastery360 Gratitude Register', topic: 'Visitor Courtesy' }]
    };
  }

  // 1. Time / Date queries
  if (q.includes('current time') || q.includes('time kya') || q.includes('samay kya') || q.includes('aaj ki date') || q.includes('today date')) {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full' });
    const timeStr = now.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', timeStyle: 'short' });
    return {
      answer: `🕒 Current Real-Time in Sikkim (IST): ${timeStr}, ${dateStr}.`,
      sources: [{ title: 'System Real-Time Clock (IST)', topic: 'Live Timestamp' }]
    };
  }

  // 2. Specific Monastery checks
  if (q.includes('rumtek') || (monastery && monastery.slug === 'rumtek-monastery')) {
    if (q.includes('time') || q.includes('timing') || q.includes('open') || q.includes('hours') || q.includes('samay')) {
      return {
        answer: "Rumtek Monastery is open daily from 6:00 AM to 6:00 PM at Rumtek, East Sikkim (737135). Visitors can witness early morning chanting ceremonies between 6:30 AM and 7:30 AM.",
        sources: [{ title: "Rumtek Visitor Chronicles", topic: "Operating Hours & Timings" }]
      };
    }
    if (q.includes('festival') || q.includes('dance') || q.includes('cham') || q.includes('mask') || q.includes('tyohar')) {
      return {
        answer: "Rumtek celebrates three premier sacred festivals with Cham mask dances: Saga Dawa (honouring Buddha's enlightenment), Guru Trungkar Tshechu (birth of Guru Padmasambhava), and Gutor Chham (eve of Tibetan New Year / Losar).",
        sources: [{ title: "Rumtek Festival Archives", topic: "Sacred Cham Dances" }]
      };
    }
    if (q.includes('who') || q.includes('found') || q.includes('history') || q.includes('built') || q.includes('kisi')) {
      return {
        answer: "The original Rumtek Gonpa was founded in 1734 AD by the 4th Chhogyal Gyurmed Namgyal. In 1962, the 16th Gyalwa Karmapa established the present Dharma Chakra Centre after King Sir Tashi Namgyal granted 74 acres of land.",
        sources: [{ title: "Rumtek Royal Heritage", topic: "Founding and Kagyu Lineage" }]
      };
    }
  }

  if (q.includes('enchey') || (monastery && monastery.slug === 'enchey-monastery')) {
    if (q.includes('festival') || q.includes('cham') || q.includes('dance')) {
      return {
        answer: "Enchey Monastery hosts the famous Detor Cham (18th-19th day of 12th lunar month), the rare Singhe Chaam (sacred Snow Lion dance held every 3 years), and Pang Lhabsol with mountain deity rituals.",
        sources: [{ title: "Enchey Monastic Records", topic: "Detor Cham & Lion Dance" }]
      };
    }
    return {
      answer: "Enchey Monastery ('The Solitary Monastery') was built in 1840 by Lama Druptob Karpo above Gangtok, and rebuilt in 1909-1910 under Sidkeong Tulku. Open daily 6:00 AM - 6:00 PM.",
      sources: [{ title: "Enchey Heritage Register", topic: "History & Overview" }]
    };
  }

  if (q.includes('pemayangtse') || (monastery && monastery.slug === 'pemayangtse-monastery')) {
    if (q.includes('sangtok') || q.includes('zandog') || q.includes('wood') || q.includes('palace')) {
      return {
        answer: "Pemayangtse houses the world-famous Sangtok Palri (Zandog Palri), a magnificent seven-tiered hand-carved wooden model depicting Guru Padmasambhava's celestial palace, sculpted over five years by Dungzin Rinpoche.",
        sources: [{ title: "Pemayangtse Sacred Art", topic: "Sangtok Palri Model" }]
      };
    }
    return {
      answer: "Pemayangtse Monastery ('Sublime Perfect Lotus') was established in 1705 AD by Chhogyal Chhagdor Namgyal and Lama Khanchhen Rolpai Dorje near Pelling. It is the premier monastery of the Nyingma order in Sikkim.",
      sources: [{ title: "Pemayangtse Monastic Annals", topic: "Nyingma Headquarters" }]
    };
  }

  if (q.includes('tashiding') || (monastery && monastery.slug === 'tashiding-monastery')) {
    return {
      answer: "Tashiding Monastery was founded in 1641 AD on a conical hill chosen by Guru Padmasambhava. It hosts the miraculous annual Bhumchu holy water ceremony and is home to the Chorten Thongwa Rangdrol stupa.",
      sources: [{ title: "Tashiding Holy Records", topic: "Bhumchu Ceremony & Sacred Stupa" }]
    };
  }

  if (q.includes('dubdi') || (monastery && monastery.slug === 'dubdi-monastery') || q.includes('oldest monastery') || q.includes('pehla monastery')) {
    return {
      answer: "Dubdi Monastery ('The Hermitage') is the first and oldest monastery in Sikkim, established in 1701 AD by saint Lhatsun Namkha Jigme during the reign of Chhogyal Phuntsog Namgyal at Yuksom.",
      sources: [{ title: "Dubdi Historical Records", topic: "First Monastery in Sikkim (1701 AD)" }]
    };
  }

  // 3. Travel & Logistics
  if (q.includes('how to reach') || q.includes('kaise jaye') || q.includes('kaise pahunche') || q.includes('airport') || q.includes('railway') || q.includes('station')) {
    return {
      answer: "How to reach Sikkim:\n• Nearest Airport: Pakyong Airport (PYG, 30 km from Gangtok) or Bagdogra (IXB, 124 km, ~4-5 hours drive via NH10).\n• Nearest Railway Station: New Jalpaiguri (NJP) and Siliguri Junction (~120 km from Gangtok).\n• By Road: Regular shared jeeps, private cabs, and Sikkim Nationalised Transport (SNT) buses connect Siliguri/NJP to Gangtok and Pelling.",
      sources: [{ title: "Sikkim Tourism Travel Bureau", topic: "Transportation & Connectivity" }]
    };
  }

  // 4. Best time to visit
  if (q.includes('best time') || q.includes('kab jana') || q.includes('best season')) {
    return {
      answer: "The best time to visit Sikkim is from March to May (pleasant spring with blooming rhododendrons and orchids) and from October to mid-December (clear autumn skies offering prime views of Kanchenjunga). Winter (Jan-Feb) is ideal for monastery Cham mask festivals.",
      sources: [{ title: "Sikkim Seasonal Travel Guide", topic: "Best Travel Seasons" }]
    };
  }

  // 5. Kanchenjunga
  if (q.includes('kanchenjunga') || q.includes('khangchendzonga')) {
    return {
      answer: "Mount Kanchenjunga (8,586 m / 28,169 ft) is the third highest peak in the world. In Sikkim, it is revered as the sacred guardian deity of the kingdom, celebrated during the festival of Pang Lhabsol.",
      sources: [{ title: "Sikkim Cultural Geography", topic: "Sacred Mountain Khangchendzonga" }]
    };
  }

  // 6. Capital of Sikkim
  if ((q.includes('capital') || q.includes('rajdhani')) && (q.includes('sikkim') || q.length < 30)) {
    return {
      answer: "Gangtok is the capital and largest city of Sikkim, situated in the Eastern Himalayas at an elevation of 1,650 meters (5,410 ft).",
      sources: [{ title: "Survey of Sikkim", topic: "State Capital Gangtok" }]
    };
  }

  return null;
}

// POST /api/chat — Real-time AI Query
router.post('/', async (req, res, next) => {
  try {
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.errors });
    }

    const { question, monastery_slug } = parsed.data;
    const qLower = question.toLowerCase();

    // 1. Real-time Weather trigger
    if (['weather', 'mausam', 'temperature', 'temp', 'barish', 'rain'].some((w) => qLower.includes(w))) {
      let location = 'Gangtok';
      if (qLower.includes('pelling')) location = 'Pelling';
      else if (qLower.includes('namchi')) location = 'Namchi';
      else if (qLower.includes('yuksom')) location = 'Yuksom';
      else if (qLower.includes('rumtek')) location = 'Rumtek';

      const weatherResult = await fetchRealtimeWeather(location);
      if (weatherResult) {
        return res.json(weatherResult);
      }
    }

    // 2. Fetch monastery record if slug provided
    let monastery = null;
    if (monastery_slug) {
      monastery = await db.monastery.findUnique({
        where: { slug: monastery_slug },
        include: { festivals: true, virtualTours: true, archiveItems: true }
      });
    }

    // 3. Grounded query-specific intent matching
    const grounded = matchGroundedIntent(question, monastery);
    if (grounded) {
      return res.json(grounded);
    }

    // 4. Query AI microservice if running (checks Gemini or intelligent docs)
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);

      const aiResponse = await fetch(`${AI_SERVICE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, monastery_slug }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (aiResponse.ok) {
        const aiData = await aiResponse.json();
        // Ensure the answer is specific and not a canned text
        if (aiData.answer && !aiData.answer.startsWith('Regarding your inquiry')) {
          return res.json(aiData);
        }
      }
    } catch (err) {
      // AI service busy or unreachable; seamlessly proceed to real-time web search
    }

    // 5. Live Real-Time Web Search (Wikipedia + DuckDuckGo)
    const webResult = await searchWebRealtime(question);
    if (webResult) {
      return res.json(webResult);
    }

    // 6. Dynamic query-acknowledging response
    return res.json({
      answer: `Regarding "${question}": Sikkim's sacred heritage connects over 200 monasteries across 6 districts, with primary hubs at Rumtek, Enchey, Pemayangtse, Tashiding, and Dubdi. You can explore the Interactive Map, 360° Virtual Tours, or Digital Archives on this portal.`,
      sources: [
        {
          title: 'Monastery360 Digital Heritage Platform',
          url: 'http://localhost:3000/monasteries',
          sourceType: 'Heritage Platform Index'
        }
      ]
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
