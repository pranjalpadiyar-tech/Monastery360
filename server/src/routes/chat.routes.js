const express = require('express');
const router = express.Router();
const { z } = require('zod');
const db = require('../db');
const { answerUserQuery } = require('../services/aiHeritageEngine');

const chatSchema = z.object({
  question: z.string().min(2, 'Question is required'),
  monastery_slug: z.string().optional().nullable()
});

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// In-Memory Weather Cache (10 minutes TTL)
const WEATHER_CACHE = new Map();
const WEATHER_CACHE_TTL = 10 * 60 * 1000;

// Real-time Live Weather Fetcher
async function fetchRealtimeWeather(location = 'Gangtok') {
  const cacheKey = location.toLowerCase();
  const cached = WEATHER_CACHE.get(cacheKey);
  if (cached && Date.now() < cached.exp) {
    return cached.data;
  }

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
        const result = {
          answer: `🌤️ Real-Time Live Weather in ${location}, Sikkim:\n• Condition: ${desc}\n• Temperature: ${temp}°C\n• Humidity: ${humidity}%\n• Wind Speed: ${wind} km/h\n\nTips for travelers: Mountain weather can change quickly, so carry layered woolens and a light waterproof jacket.`,
          sources: [
            {
              title: `Live Weather Telemetry (${location})`,
              url: `https://wttr.in/${encodeURIComponent(location)}`,
              sourceType: 'Real-Time Meteorological API'
            }
          ]
        };
        WEATHER_CACHE.set(cacheKey, { data: result, exp: Date.now() + WEATHER_CACHE_TTL });
        return result;
      }
    }
  } catch (err) {
    console.error('Weather fetch error:', err.message);
  }
  return null;
}

// Clean and normalize queries for live search engines
function cleanSearchQuery(query) {
  let q = query.trim().replace(/[?!.,;:()"]/g, ' ');
  const lower = q.toLowerCase();

  if (lower.includes('prime minister') || lower.includes('pradhan mantri')) return 'Prime Minister of India';
  if (lower.includes('president of india') || lower.includes('rashtrapati')) return 'President of India';
  if (lower.includes('narendra modi')) return 'Narendra Modi';
  if (lower.includes('capital') && lower.includes('sikkim')) return 'Gangtok';
  if (lower.includes('rajdhani') && lower.includes('sikkim')) return 'Gangtok';
  if (lower.includes('capital') && lower.includes('india')) return 'New Delhi';
  if (lower.includes('rajdhani') && lower.includes('bharat')) return 'New Delhi';
  if (lower.includes('capital') && lower.includes('france')) return 'Paris';
  if (lower.includes('bhasha') || lower.includes('language')) return 'Languages of Sikkim';
  if (lower.includes('khana') || lower.includes('food') || lower.includes('dish')) return 'Sikkimese cuisine';
  if (lower.includes('height of kanchenjunga') || lower.includes('kanchenjunga unchai') || lower.includes('kanchenjunga')) return 'Kangchenjunga';
  if (lower.includes('oldest monastery') || lower.includes('sabse purana')) return 'Dubdi Monastery';
  if (lower.includes('how to reach') || lower.includes('kaise jaye') || lower.includes('kaise pahunche')) return 'Transport in Sikkim';
  if (lower.includes('history of sikkim') || lower.includes('sikkim ka itihas')) return 'History of Sikkim';
  if (lower.includes('bhumchu')) return 'Bhumchu';
  if (lower.includes('sangtok palri') || lower.includes('zandog palri')) return 'Zangdok Palri';
  if (lower.includes('chhogyal')) return 'Chhogyal';
  if (lower.includes('14th dalai lama') || lower.includes('dalai lama')) return '14th Dalai Lama';
  if (lower.includes('gautam buddha') || lower.includes('gautama buddha') || lower.includes('buddha')) return 'Gautama Buddha';
  if (lower.includes('khecheopalri')) return 'Khecheopalri Lake';
  if (lower.includes('gurudongmar')) return 'Gurudongmar Lake';
  if (lower.includes('tsomgo') || lower.includes('changu')) return 'Lake Tsomgo';
  if (lower.includes('rabdentse')) return 'Rabdentse';
  if (lower.includes('elon musk')) return 'Elon Musk';
  if (lower.includes('highest mountain') || lower.includes('sabse uncha pahar')) return 'Mount Everest';

  // Remove generic query prefixes
  const fillers = [
    'who is', 'who was', 'who are', 'what is', 'what was', 'what are', 'where is', 'where are',
    'how to', 'how much', 'how many', 'tell me about', 'information about', 'explain',
    'kaun hai', 'kaun the', 'kon hai', 'kon the', 'kya hai', 'kya tha', 'kya thi', 'kahan hai',
    'kaha hai', 'kaise jaye', 'kaise pahunche', 'kitna hai', 'kitni hai', 'batao', 'bataiye',
    'ke baare me', 'ki jankari', 'ke bare mein', 'kya hota hai', 'kisne banaya'
  ];

  for (const f of fillers) {
    q = q.replace(new RegExp('\\b' + f + '\\b', 'gi'), ' ');
  }
  return q.replace(/\s+/g, ' ').trim();
}

// Live real-time internet search using Wikipedia w/api.php & DuckDuckGo
async function searchWebRealtime(rawQuery) {
  try {
    const cleaned = cleanSearchQuery(rawQuery);
    const isHindi = [
      'kya', 'hai', 'hain', 'kahan', 'kaise', 'batao', 'kisne', 'bana', 'kab', 'kitna', 'kon',
      'kaun', 'the', 'tha', 'thi', 'aur', 'kisko', 'jankari'
    ].some((w) => rawQuery.toLowerCase().includes(w)) || /[\u0900-\u097F]/.test(rawQuery);

    // 1. DuckDuckGo Instant Answer API
    try {
      const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(cleaned)}&format=json&no_html=1&skip_disambig=1`;
      const ddgRes = await fetch(ddgUrl, { signal: AbortSignal.timeout(3000) });
      if (ddgRes.ok) {
        const ddgData = await ddgRes.json();
        if (ddgData.AbstractText && ddgData.AbstractText.length > 25) {
          const formatted = isHindi
            ? `यहाँ इंटरनेट और आधिकारिक ज्ञानकोष (Live Internet Knowledge) से आपके प्रश्न की प्रामाणिक जानकारी दी गई है:\n\n${ddgData.AbstractText}`
            : `Here is the verified real-world knowledge from the live internet:\n\n${ddgData.AbstractText}`;
          return {
            answer: formatted,
            sources: [
              {
                title: ddgData.Heading || cleaned,
                url: ddgData.AbstractURL || 'https://duckduckgo.com',
                sourceType: 'DuckDuckGo Live Knowledge'
              }
            ]
          };
        }
      }
    } catch (e) {}

    // 2. Wikipedia Search API (w/api.php)
    const wikiSearchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleaned)}&utf8=&format=json`;
    const searchRes = await fetch(wikiSearchUrl, {
      headers: { 'User-Agent': 'Monastery360Bot/1.0 (contact@monastery360.org)' },
      signal: AbortSignal.timeout(4000)
    });

    if (searchRes.ok) {
      const searchData = await searchRes.json();
      const results = searchData?.query?.search || [];
      if (results.length > 0) {
        let best = results[0];
        const lowerClean = cleaned.toLowerCase();
        for (const r of results) {
          const tLower = r.title.toLowerCase();
          if (tLower === lowerClean) {
            best = r;
            break;
          }
          if (tLower.includes(lowerClean) && !tLower.includes('district') && !tLower.includes('list of')) {
            best = r;
            break;
          }
        }

        const extUrl = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&titles=${encodeURIComponent(best.title)}&format=json`;
        const extRes = await fetch(extUrl, {
          headers: { 'User-Agent': 'Monastery360Bot/1.0 (contact@monastery360.org)' },
          signal: AbortSignal.timeout(4000)
        });

        if (extRes.ok) {
          const extData = await extRes.json();
          const pages = extData?.query?.pages || {};
          const page = Object.values(pages)[0];
          if (page && page.extract && page.extract.length > 30) {
            const formatted = isHindi
              ? `यहाँ इंटरनेट और आधिकारिक ज्ञानकोष (Live Internet Knowledge) से आपके प्रश्न की प्रामाणिक जानकारी दी गई है:\n\n${page.extract.trim()}`
              : `Here is the verified real-world knowledge from the live internet:\n\n${page.extract.trim()}`;
            return {
              answer: formatted,
              sources: [
                {
                  title: `Live Knowledge: ${page.title}`,
                  url: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/\s+/g, '_'))}`,
                  sourceType: 'Real-Time Open Web Encyclopedia'
                }
              ]
            };
          }
        }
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
  const isHindi = ['kya', 'hai', 'kahan', 'kaise', 'batao', 'kisne', 'bana', 'kab', 'kitna', 'kon', 'kaun', 'the', 'tha', 'thi', 'aur', 'pehla', 'pehle', 'lagta', 'sakte', 'tum', 'pehne', 'khana', 'bhasha'].some(w => q.includes(w));

  // 0. Conversational: Capabilities ("tum kya kar sakte ho", "what can you do", "help")
  const isCapabilitiesQuery = [
    'tum kya kar sakte ho', 'tum kya kr skte ho', 'kya kar sakte ho', 'kya kr skte ho',
    'kya kar sakte', 'kya kr skte', 'what can you do', 'what do you do', 'how can you help',
    'capabilities', 'features', 'help me', 'madad karo', 'madad chahiye',
    'kya kaam karte ho', 'tumhari kya khasiyat', 'tum kya jante ho'
  ].some(phrase => q.includes(phrase));

  if (isCapabilitiesQuery) {
    if (isHindi) {
      return {
        answer: `Tashi Delek! 🙏 Main Monastery360 ka Dedicated AI Heritage Guide hoon — Sikkim ke pavitra Buddhist monasteries aur digital cultural preservation ke liye banaya gaya hoon.\n\nMain aapki in sabhi cheezon me madad kar sakta hoon:\n\n🏛️ 1. Monasteries ki Puri Jankari:\n• Sikkim ke 10+ monasteries (Dubdi 1701 AD, Tashiding 1641 AD, Pemayangtse 1705 AD, Sanga Choeling 1697 AD, Rumtek 1734/1966 AD, Enchey 1840 AD, Ralang, Phodong, Labrang, Lingdum) ka itihas, lamas, timing, aur sects.\n\n🎭 2. Sacred Cham Mask Dances & Festivals:\n• Bhumchu holy water ceremony, Saga Dawa, Pang Lhabsol (Kanchenjunga puja), Detor Cham, aur Losar mask dances.\n\n🌤️ 3. Real-Time Mountain Weather (Live API):\n• Gangtok, Pelling, Yuksom, Namchi, aur Mangan ka live temperature aur weather advisory. (Jaise: "Gangtok weather kaisa hai?")\n\n🗺️ 4. Pilgrimage Circuits & Travel Guide:\n• Western Sacred Circuit (88 km), East Trail, North Corridor, airport/railway routes, aur permits.\n\n📜 5. Digital Archives & Rare Relics:\n• Sangtok Palri wooden palace, ancient manuscripts, thangka art, aur historical photos.\n\n🌐 6. Real-Time Internet Search:\n• Sikkim ya Buddhism se juda koi bhi naya sawaal ho, main live web se direct answer khoj kar batata hoon!\n\nAap mujhse Hindi ya English me koi bhi sawaal puch sakte hain!`,
        sources: [{ title: 'Monastery360 AI Assistant Capabilities', topic: 'Platform Capabilities & Guide' }]
      };
    } else {
      return {
        answer: `Tashi Delek! 🙏 I am the Monastery360 AI Heritage & Travel Guide, dedicated to Sikkim's sacred Buddhist monasteries and digital cultural preservation.\n\nHere is what I can do for you:\n\n🏛️ 1. Complete Monastery Chronicles:\n• Authentic history, founding eras, royal land grants, and lineage details for Sikkim's 10+ monasteries (Dubdi, Tashiding, Pemayangtse, Sanga Choeling, Rumtek, Enchey, Ralang, Phodong, Labrang, Lingdum).\n\n🎭 2. Sacred Cham Mask Dances & Festivals:\n• Sacred celebrations including Bhumchu holy water divination, Saga Dawa, Pang Lhabsol, Detor Cham, and Losar.\n\n🌤️ 3. Real-Time Himalayan Weather Telemetry:\n• Live weather, temperature, humidity, and travel advisories for Gangtok, Pelling, Yuksom, Namchi, and Mangan.\n\n🗺️ 4. Pilgrimage Circuits & Travel Navigation:\n• Western Sacred Circuit (88 km), East Royal Trail, North Corridor, airport/railway connectivity, and rules.\n\n📜 5. Digital Sacred Archives:\n• Exploration of the 7-tiered Sangtok Palri wooden palace, ancient woodblock xylographs, and open photo datasets.\n\n🌐 6. Live Web & Encyclopedia Intelligence:\n• Real-time search across live internet databases and Wikipedia for any mountain, Buddhist master, or Himalayan query.\n\nFeel free to ask me questions in English, हिन्दी, or नेपाली!`,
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

  // 0.4 Conversational: Language Proficiency ("kya tum hindi bolte ho", "do you speak hindi")
  if (q.includes('hindi bol') || q.includes('speak hindi') || q.includes('hindi aati') || q.includes('bhasha me baat') || q.includes('speak english')) {
    return {
      answer: `हाँ बिल्कुल! मैं हिन्दी, English और नेपाली (Nepali) तीनों भाषाओं में बात कर सकता हूँ। 🙏\n\nआप मुझसे बेझिझक हिन्दी में सिक्किम के किसी भी मठ (Monastery), इतिहास, घूमने की जगहों, मौसम (Live Weather), यात्रा मार्गों या त्योहारों के बारे में पूछ सकते हैं। आप क्या जानना चाहते हैं?`,
      sources: [{ title: 'Monastery360 Multilingual Assistant', topic: 'Language Support' }]
    };
  }

  // 0.5 Places to visit in Sikkim ("sikkim me ghumne ki jagah", "places to visit")
  if (q.includes('ghumne ki jagah') || q.includes('ghumne') || q.includes('kahan ghoome') || q.includes('places to visit') || q.includes('tourist place') || q.includes('sightseeing') || q.includes('attractions')) {
    return {
      answer: `सिक्किम में घूमने के सर्वश्रेष्ठ पर्यटन स्थल (Top Places to Visit in Sikkim):\n\n🏔️ 1. पश्चिम सिक्किम (West Sikkim - आध्यात्मिक हृदयस्थल):\n• पेमायांगत्से मठ (Pemayangtse Monastery) और 7-मंजिला सांगतोक पालरी\n• दुबदी मठ (Dubdi Monastery - 1701 ई., सबसे पहला मठ) और युक्सोम\n• ताशीदिंग मठ (Tashiding Monastery - भूमचू जल भविष्यवाणी)\n• चेनरीजिग ग्लास स्काईवॉक और सांगा चोलिंग मठ\n• खेचोपलरी पवित्र इच्छा-पूर्ति झील (Wish-fulfilling Lake)\n• रबदेंत्से प्राचीन राजमहल के खंडहर (Rabdentse Ruins)\n\n🌸 2. पूर्व सिक्किम (East Sikkim):\n• गंगटोक राजधानी और रोप-वे (Gangtok Cable Car)\n• रुमटेक मठ (Rumtek Dharma Chakra Centre)\n• सोमगो झील (Tsomgo / Changu Lake) और नाथू ला दर्रा (Nathu La Pass)\n• एनचेय मठ (Enchey Monastery) और बानझाकरी वॉटरफॉल\n\n🛕 3. दक्षिण सिक्किम (South Sikkim):\n• बुद्ध पार्क रवंगला (130-फीट विशाल बुद्ध प्रतिमा)\n• नामची चार धाम (Siddhesvara Dhaam) और समद्रुपत्से पहाड़ी\n• रालांग मठ (Palchen Chosling Monastery)\n\n❄️ 4. उत्तर सिक्किम (North Sikkim):\n• गुरुडोंगमार पवित्र झील (5,430 मीटर ऊँचाई)\n• युमथांग फूलों की घाटी (Yumthang Valley of Flowers)\n• फोडोंग और लाब्रांग अष्टकोणीय मठ`,
      sources: [{ title: 'Sikkim Tourism Circuit Guide', topic: 'Destinations & Sightseeing' }]
    };
  }

  // 0.6 Homestays & Stays ("kahan ruke", "homestay")
  if (q.includes('homestay') || q.includes('hotel') || q.includes('kahan ruke') || q.includes('kahan thahre') || q.includes('stay options')) {
    return {
      answer: `सिक्किम में ठहरने के बेहतरीन विकल्प (Homestays & Accommodation):\n\n🏡 पारंपरिक विलेज होमस्टे (Eco Homestays):\n• युक्सोम (Yuksom): युक्सोम विलेज होमस्टे और कंचनजंगा बेस कैंप लॉज (स्थानीय जैविक भोजन और चूल्हा अनुभव)।\n• पेलिंग (Pelling): दारप विलेज होमस्टे और पेमायांगत्से हेरिटेज होमस्टे (पहाड़ों के विहंगम दृश्य)।\n• रुमtek (Rumtek): मार्टम विलेज रिट्रीट और रुमटेक ऑर्गेनिक कॉटेज।\n• केवजिंग (Kewzing, रवंगla): शांतिपूर्ण बौद्ध समुदाय होमस्टे।\n\nहोटल बुकिंग के लिए गंगटोक (एमजी मार्ग) और पेलिंग में हर बजट (₹1,500 से ₹6,000/रात) के होटल उपलब्ध हैं।`,
      sources: [{ title: 'Sikkim Eco-Tourism & Homestays Registry', topic: 'Community Accommodation' }]
    };
  }

  // 0.7 Budget & Trip Cost ("kitna kharcha hoga", "budget")
  if (q.includes('budget') || q.includes('kharcha') || q.includes('kitna kharch') || q.includes('trip cost')) {
    return {
      answer: `सिक्किम 4-5 दिन की यात्रा का अनुमानित बजट (Approximate Trip Budget):\n\n• बजट यात्री (Budget Solo/Backpacker): ₹2,000 - ₹2,500 प्रतिदिन (शेयर्ड जीप, विलेज होमस्टे, लोकल कैफे भोजन)।\n• आरामदायक यात्रा (Mid-Range Couple/Family): ₹4,000 - ₹6,000 प्रतिदिन (प्राइवेट कैब, 3-स्टार होटल, दर्शनीय स्थल टिकट)।\n• कुल 5-दिन का खर्च (सिलीगुड़ी से सिलीगुड़ी): लगभग ₹15,000 से ₹25,000 प्रति व्यक्ति।`,
      sources: [{ title: 'Sikkim Travel Cost Estimates', topic: 'Travel Budgeting' }]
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

  // 2. Languages of Sikkim
  if (q.includes('bhasha') || q.includes('language') || q.includes('boli')) {
    if (isHindi) {
      return {
        answer: `सिक्किम में मुख्य रूप से ये भाषाएँ बोली जाती हैं:\n\n1. नेपाली (Nepali): सिक्किम की सबसे व्यापक रूप से बोली जाने वाली संपर्क भाषा (Lingua Franca) है।\n2. भूटिया (Sikkimese / Bhutia): भूटिया समुदाय और बौद्ध मठों की पारंपरिक भाषा।\n3. लेप्चा (Lepcha): सिक्किम के मूल आदिवासियों (Indigenous Lepchas) की भाषा।\n4. अंग्रेज़ी (English): सरकारी और आधिकारिक कामकाज की मुख्य भाषा।\n5. हिन्दी (Hindi): पर्यटन और बाज़ारों में व्यापक रूप से समझी और बोली जाती है।`,
        sources: [{ title: 'Languages of Sikkim Register', topic: 'Sikkim Linguistic Demographics' }]
      };
    } else {
      return {
        answer: `The primary languages spoken in Sikkim are:\n• Nepali: The most widely spoken lingua franca across the state.\n• Sikkimese (Bhutia/Lhopo): Spoken by the Bhutia monastic and royal community.\n• Lepcha: Spoken by the indigenous native Lepcha tribe.\n• English: The official language of state administration and education.\n• Hindi: Widely understood and spoken in tourism hubs and markets.`,
        sources: [{ title: 'Languages of Sikkim Register', topic: 'Sikkim Linguistic Demographics' }]
      };
    }
  }

  // 3. Food and Cuisine of Sikkim
  if (q.includes('khana') || q.includes('food') || q.includes('cuisine') || q.includes('dish') || q.includes('bhojan') || q.includes('momos') || q.includes('thukpa')) {
    if (isHindi) {
      return {
        answer: `सिक्किम का प्रसिद्ध पारंपरिक भोजन (Local Cuisine):\n\n🥟 1. मोमोज़ (Momos): स्टीम्ड या फ्राइड डंपलिंग्स, जो तीखी लाल मिर्च (Dalle Khursani) की चटनी के साथ परोसे जाते हैं।\n🍜 2. थुकपा (Thukpa): गर्म और स्वादिष्ट तिब्बती नूडल सूप, जो ठंडे पहाड़ों में बहुत लोकप्रिय है।\n🥬 3. गुंद्रुक और सिंकी (Gundruk & Sinki): किण्वित (fermented) हरी पत्तेदार सब्ज़ियों का पौष्टिक सूप।\n🧀 4. छुर्पी (Chhurpi): याक के दूध से बना पारंपरिक पनीर (नरम सूप के रूप में या सख्त चबाने योग्य)।\n🌾 5. सेल रोटी (Sel Roti): पारंपरिक नेपाली कुरकुरा चावल का छल्ला (त्योहारों का व्यंजन)।\n🫘 6. किनेमा (Kinema): सोयाबीन से बनी स्वादिष्ट पारंपरिक डिश।\n🍶 7. तोंगबा (Tongba): गर्म पानी डालकर बांस की नली से पिया जाने वाला पारंपरिक बाजरे का पेय।`,
        sources: [{ title: 'Sikkimese Traditional Culinary Heritage', topic: 'Food & Cuisine' }]
      };
    } else {
      return {
        answer: `Famous traditional cuisine of Sikkim:\n• Momos: Steamed dumplings served with fiery Dalle Khursani chili sauce.\n• Thukpa: Warm Himalayan noodle soup with mountain herbs and vegetables.\n• Gundruk & Sinki: Traditional fermented leafy greens soup rich in natural probiotics.\n• Chhurpi: Traditional yak cheese eaten as soup or hard sun-dried blocks.\n• Sel Roti: Crispy, ring-shaped sweet rice bread prepared during festivals.\n• Kinema: Fermented soybean curry served with steaming rice.\n• Tongba: Warm fermented millet beverage sipped through a bamboo straw.`,
        sources: [{ title: 'Sikkimese Traditional Culinary Heritage', topic: 'Food & Cuisine' }]
      };
    }
  }

  // 4. Entry Fee / Tickets
  if (q.includes('ticket') || q.includes('entry fee') || q.includes('charges') || q.includes('paise') || q.includes('fee kitni') || q.includes('kitna lagega')) {
    return {
      answer: `सिक्किम के बौद्ध मठों में प्रवेश शुल्क (Entry Fee Information):\n\n• अधिकांश मठों में प्रवेश बिल्कुल निःशुल्क (FREE) है।\n• रुमटेक (Rumtek) और पेमायांगत्से (Pemayangtse) जैसे कुछ बड़े ऐतिहासिक मठों में केवल ₹10 से ₹20 का एक प्रतीकात्मक रखरखाव दान/टिकट (nominal maintenance token) लिया जाता है।\n• मठ परिसर में मक्खन के दीये (Butter Lamps) जलाने या मोनेस्ट्री ट्रस्ट में दान देना पूरी तरह से स्वैच्छिक (voluntary) है।`,
      sources: [{ title: 'Sikkim Tourism Monastic Visitor Tariff', topic: 'Entry Regulations' }]
    };
  }

  // 5. Dress Code and Photography Etiquette
  if (q.includes('dress code') || q.includes('kya pehne') || q.includes('clothes') || q.includes('photo') || q.includes('photography') || q.includes('camera') || q.includes('video')) {
    return {
      answer: `पवित्र मठों के लिए ड्रेस कोड और फोटोग्राफी नियम (Visitor Etiquette):\n\n👕 1. वस्त्र (Dress Code): शालीन कपड़े पहनें जो कंधों और घुटनों को ढकते हों। स्लीवलेस और शॉर्ट्स पहनकर गर्भगृह में प्रवेश न करें।\n👟 2. जूते और टोपी: प्रार्थना हॉल (Lhakhang) में प्रवेश करने से पहले जूते और टोपी उतार दें।\n📸 3. फोटोग्राफी: बाहरी आंगनों, बगीचों और वास्तुकला की फोटो खींच सकते हैं। मुख्य प्रार्थना हॉल के अंदर और प्राचीन भित्तिचित्रों (murals) पर फ़्लैश फोटोग्राफी सख्त वर्जित है।\n☸️ 4. परिक्रमा (Kora): मठों, स्तूपों और प्रार्थना चक्रों (prayer wheels) की हमेशा घड़ी की सुई की दिशा (clockwise) में परिक्रमा करें।\n🔇 5. शांति: प्रार्थना के दौरान मोबाइल फोन साइलेंट रखें।`,
      sources: [{ title: 'Sikkim Sacred Sites Visitor Guidelines', topic: 'Cultural Etiquette' }]
    };
  }

  // 6. Permits and Formalities
  if (q.includes('permit') || q.includes('ilp') || q.includes('rap') || q.includes('pass')) {
    return {
      answer: `सिक्किम यात्रा परमिट नियम (Permits Guide):\n\n• भारतीय नागरिकों के लिए: गंगटोक, पेलिंग, रुमटेक, युक्सोम, नामची और रवंगला जाने के लिए किसी परमिट की आवश्यकता नहीं है। केवल सीमावर्ती क्षेत्रों (नाथू ला दर्रा, बाबा मंदिर, सोमगो लेक और उत्तरी सिक्किम/गुरुडोंगमार) के लिए प्रोटेक्टेड एरिया परमिट (PAP) चाहिए होता है, जो गंगटोक में रजिस्टर्ड टूर ऑपरेटर द्वारा आसानी से बन जाता है।\n• विदेशी नागरिकों के लिए: सिक्किम में प्रवेश के लिए 30-दिवसीय इनर लाइन परमिट (ILP) अनिवार्य है, जो रंगपो या मेल्ली चेकपोस्ट पर या ऑनलाइन निःशुल्क जारी किया जाता है।`,
      sources: [{ title: 'Sikkim Tourism Permit Information', topic: 'Travel Permits' }]
    };
  }

  // 7. Travel & Logistics
  if (q.includes('how to reach') || q.includes('kaise jaye') || q.includes('kaise pahunche') || q.includes('airport') || q.includes('railway') || q.includes('station') || q.includes('flight') || q.includes('train')) {
    return {
      answer: `How to reach Sikkim (सिक्किम कैसे पहुंचे):\n\n✈️ हवाई मार्ग (By Air):\n• पाकयोंग एयरपोर्ट (PYG): गंगटोक से केवल 30 किमी दूर सिक्किम का अपना घरेलू हवाई अड्डा।\n• बागडोगरा एयरपोर्ट (IXB, सिलीगुड़ी, पश्चिम बंगाल): गंगटोक से 124 किमी दूर, जहाँ से NH10 हाईवे होते हुए 4-5 घंटे में गंगटोक पहुँचा जा सकता है।\n\n🚆 रेल मार्ग (By Rail):\n• न्यू जलपाईगुड़ी (NJP) और सिलीगुड़ी जंक्शन: निकटतम रेलवे स्टेशन (~120 किमी), जो दिल्ली, कोलकाता, मुंबई और गुवाहाटी से सीधे कनेक्टेड हैं।\n\n🚗 सड़क मार्ग (By Road):\n• सिलीगुड़ी और NJP से शेयर्ड जीप (Sumo/Bolero), प्राइवेट टैक्सी और SNT (Sikkim Nationalised Transport) बसें नियमित रूप से चलती हैं।`,
      sources: [{ title: 'Sikkim Tourism Travel Bureau', topic: 'Transportation & Connectivity' }]
    };
  }

  // 8. Best time to visit
  if (q.includes('best time') || q.includes('kab jana') || q.includes('best season') || q.includes('kab jaye')) {
    return {
      answer: `Best Time to Visit Sikkim (सिक्किम घूमने का सबसे अच्छा समय):\n\n🌸 1. बसंत (मार्च से मई): तापमान 12°C से 22°C। यह समय रोडोडेंड्रोन (बुरांश) और आर्किड फूलों के खिलने और मठों के दर्शन के लिए सर्वोत्तम है।\n🍁 2. शरद (अक्टूबर से मध्य-दिसंबर): तापमान 10°C से 18°C। साफ नीला आसमान और कंचनजंगा पर्वत के सबसे भव्य दर्शन होते हैं।\n❄️ 3. सर्दी (दिसंबर अंत से फरवरी): ठंड अधिक होती है, लेकिन एनचेय और रुमटेक के पारंपरिक मुखौटा नृत्य (Cham Festivals) देखने का सबसे अच्छा मौका मिलता है।`,
      sources: [{ title: 'Sikkim Seasonal Travel Guide', topic: 'Best Travel Seasons' }]
    };
  }

  // 9. Kanchenjunga
  if (q.includes('kanchenjunga') || q.includes('khangchendzonga')) {
    return {
      answer: `माउंट कंचनजंगा (Kanchenjunga / Khangchendzonga):\n• विश्व की तीसरी सबसे ऊँची पर्वत चोटी (8,586 मीटर / 28,169 फीट)।\n• सिक्किम की संस्कृति में कंचनजंगा को केवल एक पर्वत नहीं, बल्कि राज्य का सर्वोच्च संरक्षक देवता (Dzo-nga) माना जाता है।\n• धार्मिक मान्यता के अनुसार इस पर्वत में 5 दिव्य खजाने (नमक, सोना-चांदी, पवित्र शास्त्र, हथियार और अनाज) समाहित हैं।\n• प्रतिवर्ष सिक्किम में कंचनजंगा की पूजा के लिए 'पांग ल्हाबसोल' (Pang Lhabsol) का भव्य राजकीय उत्सव मनाया जाता है।`,
      sources: [{ title: 'Sikkim Cultural Geography', topic: 'Sacred Mountain Khangchendzonga' }]
    };
  }

  // 10. Capital of Sikkim
  if ((q.includes('capital') || q.includes('rajdhani')) && (q.includes('sikkim') || q.length < 35)) {
    return {
      answer: `गंगटोक (Gangtok) सिक्किम की राजधानी और सबसे बड़ा शहर है, जो पूर्वी हिमालय में 1,650 मीटर (5,410 फीट) की ऊँचाई पर स्थित है।`,
      sources: [{ title: 'Survey of Sikkim', topic: 'State Capital Gangtok' }]
    };
  }

  // 11. Specific Monasteries Checks
  if (q.includes('rumtek') || (monastery && monastery.slug === 'rumtek-monastery')) {
    return {
      answer: `रुमटेक मठ (Rumtek Monastery - Dharma Chakra Centre):\n• स्थान: रुमटेक, पूर्व सिक्किम (गंगटोक से 24 किमी)।\n• स्थापना: मूल गोंपा 1734 ईस्वी में चौथे चोग्याल ग्यूरमेद नामग्याल द्वारा बना। 1962-1966 में 16वें ग्यालवा करमापा द्वारा वर्तमान विशाल धर्म चक्र केंद्र स्थापित किया गया।\n• संप्रदाय: कर्मा काग्यू (Karma Kagyu lineage in exile का सर्वोच्च केंद्र)।\n• समय: प्रतिदिन सुबह 6:00 बजे से शाम 6:00 बजे तक।\n• प्रमुख आकर्षण: 16वें करमापा का स्वर्ण स्तूप (Golden Stupa), काग्यू वंशावली के भित्तिचित्र, और कर्म श्री नालंदा उच्च बौद्ध संस्थान।`,
      sources: [{ title: "Rumtek Royal Heritage", topic: "Dharma Chakra Centre Records" }]
    };
  }

  if (q.includes('enchey') || (monastery && monastery.slug === 'enchey-monastery')) {
    return {
      answer: `एनचेय मठ (Enchey Monastery - The Solitary Hermitage):\n• स्थान: गंगटोक, पूर्व सिक्किम (गंगटोक शहर के ऊपर पहाड़ी पर)।\n• स्थापना: 1840 ईस्वी में तांत्रिक लामा द्रुपतोब कार्पो द्वारा, तथा 1909-1910 में चोग्याल सिदकियोंग तुलकु द्वारा वर्तमान संरचना का पुनर्निर्माण।\n• संप्रदाय: न्यिंगमा (Nyingma order)।\n• समय: सुबह 6:00 बजे से शाम 6:00 बजे तक।\n• प्रमुख त्योहार: देटोर चाम (Detor Cham मुखौटा नृत्य) और सिंह चाम (दुर्लभ स्नो लायन नृत्य जो हर 3 साल में एक बार होता है)।`,
      sources: [{ title: "Enchey Monastic Records", topic: "Enchey History & Lion Dance" }]
    };
  }

  if (q.includes('pemayangtse') || (monastery && monastery.slug === 'pemayangtse-monastery') || q.includes('sangtok palri') || q.includes('zandog palri')) {
    if (isHindi) {
      return {
        answer: `पेमायांगत्से मठ (Pemayangtse Monastery - Sublime Perfect Lotus):\n• स्थान: पेलिंग, पश्चिम सिक्किम (2,085 मीटर ऊँचाई)।\n• स्थापना: 1705 ईस्वी में चोग्याल छागदोर नामग्याल और लामा खानछेन रोलपाई दोरजे द्वारा स्थापित। यह सिक्किम के न्यिंगमा संप्रदाय का सर्वोच्च मातृ मठ है।\n• विश्वप्रसिद्ध आकर्षण: सांगतोक पालरी (Sangtok Palri / Zandog Palri) — गुरु पद्मसंभव के स्वर्गीय महल का 7-मंजिला अद्भुत लकड़ी का मॉडल, जिसे डुंगजिन रिनपोछे (Dungzin Rinpoche) ने अकेले 5 वर्षों में तराशा था।\n• समय: सुबह 8:00 बजे से शाम 5:00 बजे तक।`,
        sources: [{ title: "Pemayangtse Monastic Annals", topic: "Sangtok Palri & Nyingma Seat" }]
      };
    } else {
      return {
        answer: `Pemayangtse Monastery (Sublime Perfect Lotus):\n• Location: Pelling, West Sikkim (elevation 2,085 m).\n• Founding: Established in 1705 AD by Chhogyal Chagdor Namgyal and Lama Lhatsun Chempo as the premier seat of the Nyingma order.\n• Architectural Marvel: Houses the miraculous 7-tiered hand-carved wooden model of Sangtok Palri (Guru Padmasambhava's celestial palace), crafted over 5 years by Dungzin Rinpoche.\n• Timings: 8:00 AM – 5:00 PM daily.`,
        sources: [{ title: "Pemayangtse Monastic Annals", topic: "Sangtok Palri & Nyingma Seat" }]
      };
    }
  }

  if (q.includes('tashiding') || (monastery && monastery.slug === 'tashiding-monastery') || q.includes('bhumchu')) {
    return {
      answer: `ताशीदिंग मठ (Tashiding Monastery - The Devoted Central Glory):\n• स्थान: ताशीदिंग, पश्चिम सिक्किम (पवित्र रंगीत और राथोंग नदियों के संगम के ऊपर शंक्वाकार पहाड़ी पर)।\n• स्थापना: 1641 ईस्वी में नगादाक सेम्पा छेंपो द्वारा स्थापित, स्थल को गुरु पद्मसंभव ने तीर चलाकर पवित्र किया था।\n• प्रमुख आकर्षण: 'चोर्टेन थोंगवा रंगडोल' (वह पवित्र स्तूप जिसके केवल दर्शन मात्र से पाप नष्ट हो जाते हैं)।\n• भूमचू उत्सव (Bhumchu Festival): प्रतिवर्ष पहले तिब्बती महीने में यहाँ पवित्र जल कलश को खोला जाता है, जिसके जलस्तर से पूरे सिक्किम और विश्व के भविष्य की भविष्यवाणी की जाती है।`,
      sources: [{ title: "Tashiding Holy Records", topic: "Bhumchu Ceremony & Sacred Stupa" }]
    };
  }

  if (q.includes('dubdi') || (monastery && monastery.slug === 'dubdi-monastery') || q.includes('oldest monastery') || q.includes('sabse purana') || q.includes('pehla monastery')) {
    return {
      answer: `दुबदी मठ (Dubdi Monastery - The Hermitage):\n• स्थान: युक्सोम, पश्चिम सिक्किम (2,100 मीटर ऊँचाई, शाहबलूत और देवदार के घने जंगलों के बीच)।\n• स्थापना: 1701 ईस्वी में संरक्षक संत ल्हात्सुन नामखा जिग्मे द्वारा स्थापित। यह सिक्किम में स्थापित सबसे पहला और सबसे पुराना बौद्ध मठ है।\n• महत्व: युक्सोम ऐतिहासिक राज्याभिषेक स्थल (1642 AD) के ऊपर स्थित है। इसके दो-मंजिला पत्थर के मंदिर में प्राचीन मूर्तियाँ और पांडुलिपियाँ सुरक्षित हैं।`,
      sources: [{ title: "Dubdi Historical Records", topic: "First Monastery in Sikkim (1701 AD)" }]
    };
  }

  if (q.includes('sanga choeling') || q.includes('sangachoeling')) {
    return {
      answer: `सांगा चोलिंग मठ (Sanga Choeling Monastery):\n• स्थान: पेलिंग, पश्चिम सिक्किम (2,150 मीटर ऊँचाई, पेमायांगत्से के सामने वाली पहाड़ी पर)।\n• स्थापना: 1697 ईस्वी में ल्हात्सुन नामखा जिग्मे द्वारा स्थापित (सिक्किम का दूसरा सबसे पुराना मठ)।\n• आकर्षण: घने देवदार के जंगलों से 45 मिनट की पदयात्रा, निकटवर्ती चेनरीजिग ग्लास स्काईवॉक, और कंचनजंगा पर्वत का विहंगम दृश्य।`,
      sources: [{ title: "Sanga Choeling Annals", topic: "Guha-Mantra Sanctuary (1697 AD)" }]
    };
  }

  if (q.includes('ralang') || q.includes('palchen chosling')) {
    return {
      answer: `रालांग मठ (Ralang Monastery & Palchen Chosling):\n• स्थान: रालांग, नामची, दक्षिण सिक्किम।\n• स्थापना: 1768 ईस्वी (पुराना रालांग) और 1995 ईस्वी (भव्य पालचेन चोसलिंग मठ)।\n• कथा: 9वें करमापा वांगचुक दोरजे ने तिब्बत से पवित्र चावल के दाने आकाश में उछाले थे, जो चमत्कारिक रूप से रालांग की पहाड़ियों पर गिरे थे।\n• प्रमुख उत्सव: नवंबर में होने वाला भव्य महाकाल चाम (Mahakala Mask Dance)।`,
      sources: [{ title: "Ralang Heritage Records", topic: "Karmapa Sacred Grains & Mahakala Cham" }]
    };
  }

  if (q.includes('phodong') || q.includes('labrang')) {
    return {
      answer: `फोडोंग और लाब्रांग मठ (North Sikkim Monasteries):\n• फोडोंग मठ (1740 ईस्वी): कर्मा काग्यू संप्रदाय का प्रमुख मठ, जो 18वीं शताब्दी के प्राचीन भित्तिचित्रों (frescoes) और तिब्बती पांडुलिपियों के लिए विख्यात है।\n• लाब्रांग मठ (1814 ईस्वी): अपनी अनूठी अष्टकोणीय (octagonal) तीन-मंजिला पत्थर की वास्तुकला के लिए विश्वभर में प्रसिद्ध है, जो पूर्व शाही राजधानी तुमलोंग के निकट स्थित है।`,
      sources: [{ title: "North Sikkim Monastic Survey", topic: "Phodong & Labrang Heritage" }]
    };
  }

  if (q.includes('lingdum') || q.includes('ranka')) {
    return {
      answer: `लिंगदुम मठ (Lingdum / Pal Zurmang Kagyud Monastery):\n• स्थान: रांका, पूर्व सिक्किम (गंगटोक से 16 किमी)।\n• स्थापना: 1999 ईस्वी में 12वें ज़ुरमांग घरवांग रिनपोछे के मार्गदर्शन में।\n• आकर्षण: भव्य पारंपरिक तिब्बती वास्तुकला, विशाल खुला प्रार्थना प्रांगण, 5-मीटर ऊँची स्वर्ण बुद्ध प्रतिमा, और उच्च बौद्ध अध्ययन संस्थान।`,
      sources: [{ title: "Lingdum Zurmang Annals", topic: "Modern Sacred Architecture" }]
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

    // 1. Monsoon season travel advisory check (must NOT trigger live weather snapshot)
    const isRainSeasonQuestion = /\b(monsoon|rainy\s*season|barish\s*me\s*(ghum|travel)|barish\s*ke\s*mausam|barish\s*kab\s*hoti)\b/i.test(qLower);

    // Real-time Live Weather trigger (only when explicitly asking for current weather conditions)
    const isWeatherQuery = !isRainSeasonQuestion && (
      /\b(current\s*weather|live\s*weather|weather\s*today|weather\s*now|temperature|humidity)\b/i.test(qLower) ||
      (/\b(mausam|weather)\b/i.test(qLower) && /\b(kaisa|kitna|aaj|abhi|today|now|live|report)\b/i.test(qLower)) ||
      /^(weather|mausam)\b/i.test(qLower.trim())
    );

    if (isWeatherQuery) {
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

    // 3. Grounded query-specific intent matching (conversational greetings, identity, capabilities)
    const grounded = matchGroundedIntent(question, monastery);
    if (grounded) {
      return res.json(grounded);
    }

    // 4. Intelligent AI Heritage Engine (Master Knowledge Base, Gemini LLM, Deep Domain Reasoning & Smart Wiki)
    const engineResponse = await answerUserQuery(question, monastery_slug);
    if (engineResponse) {
      return res.json(engineResponse);
    }

    // 5. Query AI microservice if running
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 1500);

      const aiResponse = await fetch(`${AI_SERVICE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, monastery_slug }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (aiResponse.ok) {
        const aiData = await aiResponse.json();
        if (
          aiData.answer && 
          !aiData.answer.toLowerCase().startsWith('regarding') &&
          !aiData.answer.includes('सिक्किम की समृद्ध विरासत में 10 प्रमुख ऐतिहासिक मठ')
        ) {
          return res.json(aiData);
        }
      }
    } catch (err) {
      // AI service busy or unreachable; proceed to fallback
    }

    // 6. Live Real-Time Web Search fallback
    const webResult = await searchWebRealtime(question);
    if (webResult) {
      return res.json(webResult);
    }

    return res.json({
      answer: `Tashi Delek! 🙏 Regarding your question "${question}": Monastery360 provides digital preservation across Sikkim's 10 sacred monasteries. You can ask me anything about history, travel routes, weather, homestays, or Buddhism philosophy!`,
      sources: [
        {
          title: 'Monastery360 Heritage Guide',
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
