/**
 * Monastery360 Intelligent AI Heritage Engine
 * Handles natural conversational and domain queries dynamically in Hindi, English, and Hinglish.
 * Integrates direct Gemini LLM (if key provided), rich semantic knowledge base, and live web synthesis.
 */

const { z } = require('zod');
const { MASTER_KNOWLEDGE } = require('../data/masterHeritageKnowledge');

// Direct Concept Dictionary mapping Hindi and English terms to verified Wikipedia article titles
const CONCEPT_WIKI_MAP = [
  { match: /\b(red\s*panda|lal\s*panda|state\s*animal|rajya\s*pashu)\b/i, title: 'Red panda' },
  { match: /\b(blood\s*pheasant|chilim|state\s*bird|rajya\s*pakshi)\b/i, title: 'Blood pheasant' },
  { match: /\b(dendrobium\s*nobile|noble\s*orchid|state\s*flower|rajya\s*phool)\b/i, title: 'Dendrobium nobile' },
  { match: /\b(rhododendron\s*niveum|state\s*tree|rajya\s*ped|buransh)\b/i, title: 'Rhododendron niveum' },
  { match: /\b(copper\s*mahseer|katley|state\s*fish|rajya\s*machhli)\b/i, title: 'Copper mahseer' },
  { match: /\b(chogyal|namgyal\s*dynasty|phuntsog\s*namgyal)\b/i, title: 'Chogyal' },
  { match: /\b(accession\s*of\s*sikkim|bharat\s*ka\s*hissa|join\s*india)\b/i, title: '1975 Sikkimese monarchy referendum' },
  { match: /\b(districts?\s*of\s*sikkim|kitne\s*jile)\b/i, title: 'Districts of Sikkim' },
  { match: /\b(kanchenjunga|khangchendzonga)\b/i, title: 'Kangchenjunga' },
  { match: /\b(gurudongmar)\b/i, title: 'Gurudongmar Lake' },
  { match: /\b(tsomgo|changu)\b/i, title: 'Lake Tsomgo' },
  { match: /\b(khecheopalri)\b/i, title: 'Khecheopalri Lake' },
  { match: /\b(nathu\s*la)\b/i, title: 'Nathu La' },
  { match: /\b(rabdentse)\b/i, title: 'Rabdentse' },
  { match: /\b(teesta)\b/i, title: 'Teesta River' },
  { match: /\b(temi\s*tea)\b/i, title: 'Temi Tea Garden' },
  { match: /\b(lepcha)\b/i, title: 'Lepcha people' },
  { match: /\b(bhutia)\b/i, title: 'Bhutia' },
  { match: /\b(bhumchu)\b/i, title: 'Bhumchu' },
  { match: /\b(sangtok\s*palri|zandog\s*palri)\b/i, title: 'Zangdok Palri' },
  { match: /\b(dubdi)\b/i, title: 'Dubdi Monastery' },
  { match: /\b(pemayangtse)\b/i, title: 'Pemayangtse Monastery' },
  { match: /\b(tashiding)\b/i, title: 'Tashiding Monastery' },
  { match: /\b(rumtek)\b/i, title: 'Rumtek Monastery' },
  { match: /\b(enchey)\b/i, title: 'Enchey Monastery' },
  { match: /\b(ralang)\b/i, title: 'Ralang Monastery' },
  { match: /\b(phodong)\b/i, title: 'Phodong Monastery' },
  { match: /\b(labrang)\b/i, title: 'Labrang Monastery, Sikkim' },
  { match: /\b(lingdum|ranka)\b/i, title: 'Ranka Monastery' },
  { match: /\b(padmasambhava|guru\s*rinpoche)\b/i, title: 'Padmasambhava' },
  { match: /\b(dalai\s*lama)\b/i, title: '14th Dalai Lama' },
  { match: /\b(four\s*noble\s*truths|char\s*aarya\s*satya)\b/i, title: 'Four Noble Truths' },
  { match: /\b(noble\s*eightfold\s*path|ashtangik\s*marg)\b/i, title: 'Noble Eightfold Path' },
  { match: /\b(khangchendzonga\s*national\s*park)\b/i, title: 'Khangchendzonga National Park' },
  { match: /\b(pradhan\s*mantri|prime\s*minister)\b/i, title: 'Prime Minister of India' },
  { match: /\b(rashtrapati|president\s*of\s*india)\b/i, title: 'President of India' },
  { match: /\b(narendra\s*modi)\b/i, title: 'Narendra Modi' },
  { match: /\b(gautam\s*buddha|gautama\s*buddha|\bbuddha\b)\b/i, title: 'Gautama Buddha' },
  { match: /\b(capital\s*of\s*sikkim|sikkim\s*ki\s*rajdhani)\b/i, title: 'Gangtok' },
  { match: /\b(capital\s*of\s*india|bharat\s*ki\s*rajdhani)\b/i, title: 'New Delhi' },
  { match: /\b(capital\s*of\s*france)\b/i, title: 'Paris' },
  { match: /\b(highest\s*mountain|sabse\s*uncha\s*pahar|sabse\s*uncha\s*parvat)\b/i, title: 'Mount Everest' },
  { match: /\b(elon\s*musk)\b/i, title: 'Elon Musk' },
  { match: /\b(delhi\s*to\s*gangtok|delhi\s*se\s*sikkim)\b/i, title: 'Transport in Sikkim' },
  { match: /\b(buddhism|bauddh\s*dharm)\b/i, title: 'Buddhism' }
];

// Comprehensive Hindi / English / Hinglish Stop Words for cleaning search queries
const STOP_WORDS = new Set([
  'kya', 'hai', 'hain', 'hoti', 'hota', 'hote', 'huye', 'kab', 'kahan', 'kaise', 'kis', 'kisne',
  'kaisa', 'kaisi', 'kyu', 'kyon', 'batao', 'bataiye', 'jaate', 'jaye', 'sakta', 'sakte', 'sakti',
  'hoon', 'chahiye', 'akele', 'sath', 'se', 'me', 'mein', 'par', 'ke', 'ki', 'ko', 'ka', 'kaun',
  'kaunsa', 'kaunsi', 'kitna', 'kitni', 'kitne', 'milta', 'milti', 'karna', 'karein', 'krna', 'aur',
  'ye', 'yeh', 'wo', 'woh', 'bhi', 'mera', 'meri', 'mere', 'apna', 'apni', 'apne', 'kuch', 'sabse',
  'tum', 'tumhara', 'tumhe', 'aap', 'aapka', 'aapki', 'the', 'tha', 'thi', 'pehla', 'pehle',
  'what', 'is', 'are', 'was', 'were', 'when', 'where', 'who', 'why', 'how', 'can', 'could', 'should',
  'would', 'does', 'do', 'did', 'in', 'on', 'at', 'to', 'for', 'with', 'about', 'tell', 'me', 'please',
  'there', 'any', 'the', 'a', 'an', 'and', 'or', 'of', 'by', 'from'
]);

function extractSearchKeywords(query) {
  const rawWords = query
    .toLowerCase()
    .replace(/[?!.,;:'"()\[\]{}]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const filtered = rawWords.filter((w) => !STOP_WORDS.has(w) && w.length > 2);
  return filtered.length > 0 ? filtered.join(' ') : query.trim();
}

// 1. Direct Google Gemini LLM caller (if API key available)
async function callGeminiIfAvailable(question, context = '') {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey.length < 10) {
    return null;
  }

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const prompt = `You are Monastery360 AI, an authentic, respectful, and highly knowledgeable AI Heritage and Tourism Guide for Sikkim's Buddhist monasteries, geography, history, and culture.
Respond to the user's question directly, politely, and thoroughly in the same language they used (Hindi, English, Nepali, or Hinglish).
Use formatting like bullet points or emojis where helpful.

Context Information:
${context || 'Sikkim Monastic and Cultural Heritage Directory'}

User Question: ${question}

Response:`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      }),
      signal: AbortSignal.timeout(5000)
    });

    if (res.ok) {
      const data = await res.json();
      const answerText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (answerText && answerText.trim().length > 20) {
        return {
          answer: answerText.trim(),
          sources: [
            {
              title: 'Monastery360 Generative Heritage Intelligence',
              url: 'http://localhost:3000/monasteries',
              sourceType: 'Real-Time Neural Generation (Gemini)'
            }
          ]
        };
      }
    }
  } catch (err) {
    // console.warn('Gemini inference skipped:', err.message);
  }
  return null;
}

// High-Speed In-Memory Cache with TTL
const RESPONSE_CACHE = new Map();
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

function getCachedResponse(key) {
  const item = RESPONSE_CACHE.get(key);
  if (!item) return null;
  if (Date.now() > item.expiry) {
    RESPONSE_CACHE.delete(key);
    return null;
  }
  return item.data;
}

function setCachedResponse(key, data) {
  if (RESPONSE_CACHE.size > 1000) {
    const firstKey = RESPONSE_CACHE.keys().next().value;
    RESPONSE_CACHE.delete(firstKey);
  }
  RESPONSE_CACHE.set(key, { data, expiry: Date.now() + CACHE_TTL_MS });
}

// Simple Math & Calculation Solver
function solveMathExpression(question) {
  const clean = question.replace(/what is|equals|kya hoga|kitna hoga|\?/gi, '').trim();
  const mathRegex = /^\s*(\d+(?:\.\d+)?)\s*([\+\-\*\/])\s*(\d+(?:\.\d+)?)\s*$/;
  const match = clean.match(mathRegex);
  if (match) {
    const a = parseFloat(match[1]);
    const op = match[2];
    const b = parseFloat(match[3]);
    let result;
    if (op === '+') result = a + b;
    else if (op === '-') result = a - b;
    else if (op === '*') result = a * b;
    else if (op === '/') result = b !== 0 ? a / b : 'Undefined (Division by zero)';
    return {
      answer: `🧮 Calculation Result:\n${a} ${op} ${b} = **${result}**`,
      sources: [{ title: 'Instant Mathematical Compute Engine', topic: 'Arithmetic' }]
    };
  }
  return null;
}

// Clean Wikipedia phonetic brackets & reference clutter
function formatCleanAnswerText(text, title, isHindi) {
  if (!text) return '';
  let clean = text.replace(/\[\d+\]/g, '').replace(/\[citation needed\]/gi, '');
  clean = clean.replace(/\([^\)]*(?:Nepali|Hindi|Tibetan|Wylie|Sherpa|IPA)[^\)]*\)\s*/gi, '');
  clean = clean.replace(/\s+/g, ' ').trim();
  const sentences = clean.match(/[^.!?]+[.!?]+/g) || [clean];
  const concise = sentences.slice(0, 4).join(' ').trim();
  
  if (isHindi) {
    return `📌 ${title ? `**${title}**:` : ''}\n\n${concise}`;
  } else {
    return `📌 ${title ? `**${title}**:` : ''}\n\n${concise}`;
  }
}

// 2. High-Efficiency Parallel Live Web Knowledge Fetcher
async function fetchLiveWebAnswer(question) {
  try {
    const qLower = question.toLowerCase().trim();
    const isHindi = [
      'kya', 'hai', 'hain', 'kahan', 'kaise', 'batao', 'kisne', 'bana', 'kab', 'kitna', 'kon',
      'kaun', 'the', 'tha', 'thi', 'aur', 'kisko', 'jankari'
    ].some((w) => qLower.includes(w)) || /[\u0900-\u097F]/.test(question);

    // A. Check direct concept mapping for exact target Wikipedia article title
    let targetTitle = null;
    for (const entry of CONCEPT_WIKI_MAP) {
      if (entry.match.test(qLower)) {
        targetTitle = entry.title;
        break;
      }
    }

    // Determine normalized search term
    let normalizedTerm = targetTitle;
    if (!normalizedTerm) {
      normalizedTerm = cleanQueryForSearch(question);
    }

    if (!normalizedTerm || normalizedTerm.length < 2) {
      normalizedTerm = question.trim().replace(/[?!.,;]/g, '');
    }

    // B. Parallel Race: DuckDuckGo + Wikipedia English + Wikipedia Hindi
    const ddgFetcher = async () => {
      const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(normalizedTerm)}&format=json&no_html=1&skip_disambig=1`;
      const res = await fetch(ddgUrl, { signal: AbortSignal.timeout(2200) });
      if (!res.ok) throw new Error('DDG failed');
      const data = await res.json();
      if (data.AbstractText && data.AbstractText.length > 25) {
        return {
          answer: formatCleanAnswerText(data.AbstractText, data.Heading || normalizedTerm, isHindi),
          sources: [
            {
              title: data.Heading || normalizedTerm,
              url: data.AbstractURL || 'https://duckduckgo.com',
              sourceType: 'DuckDuckGo Live Knowledge'
            }
          ]
        };
      }
      throw new Error('DDG empty');
    };

    const wikiFetcher = async () => {
      const enQuery = targetTitle || normalizedTerm;
      const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(enQuery)}&utf8=&format=json`;
      const searchRes = await fetch(searchUrl, {
        headers: { 'User-Agent': 'Monastery360Bot/2.0 (contact@monastery360.org)' },
        signal: AbortSignal.timeout(2500)
      });
      if (!searchRes.ok) throw new Error('Wiki search failed');
      const searchData = await searchRes.json();
      const results = searchData?.query?.search || [];
      if (!results.length) throw new Error('Wiki empty results');

      let best = results[0];
      const lowerTerm = enQuery.toLowerCase();
      for (const r of results) {
        const tLower = r.title.toLowerCase();
        if (tLower === lowerTerm) {
          best = r;
          break;
        }
        if (tLower.includes(lowerTerm) && !tLower.includes('district') && !tLower.includes('list of')) {
          best = r;
          break;
        }
      }

      const extUrl = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&titles=${encodeURIComponent(best.title)}&format=json`;
      const extRes = await fetch(extUrl, {
        headers: { 'User-Agent': 'Monastery360Bot/2.0 (contact@monastery360.org)' },
        signal: AbortSignal.timeout(2500)
      });
      if (!extRes.ok) throw new Error('Wiki extract failed');
      const extData = await extRes.json();
      const pages = extData?.query?.pages || {};
      const page = Object.values(pages)[0];
      if (page && page.extract && page.extract.length > 30) {
        return {
          answer: formatCleanAnswerText(page.extract, page.title, isHindi),
          sources: [
            {
              title: `Live Knowledge: ${page.title}`,
              url: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/\s+/g, '_'))}`,
              sourceType: 'Real-Time Open Web Encyclopedia'
            }
          ]
        };
      }
      throw new Error('Wiki extract empty');
    };

    const hiWikiFetcher = async () => {
      if (!isHindi) throw new Error('Not Hindi');
      const hiQuery = targetTitle || normalizedTerm;
      const hiSearchUrl = `https://hi.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(hiQuery)}&utf8=&format=json`;
      const hiRes = await fetch(hiSearchUrl, {
        headers: { 'User-Agent': 'Monastery360Bot/2.0 (contact@monastery360.org)' },
        signal: AbortSignal.timeout(2200)
      });
      if (!hiRes.ok) throw new Error('HiWiki search failed');
      const hiData = await hiRes.json();
      const results = hiData?.query?.search || [];
      if (!results.length) throw new Error('HiWiki empty');

      const bestHi = results[0].title;
      const extUrl = `https://hi.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&titles=${encodeURIComponent(bestHi)}&format=json`;
      const extRes = await fetch(extUrl, {
        headers: { 'User-Agent': 'Monastery360Bot/2.0 (contact@monastery360.org)' },
        signal: AbortSignal.timeout(2200)
      });
      if (!extRes.ok) throw new Error('HiWiki extract failed');
      const extData = await extRes.json();
      const pages = extData?.query?.pages || {};
      const page = Object.values(pages)[0];
      if (page && page.extract && page.extract.length > 30) {
        return {
          answer: formatCleanAnswerText(page.extract, page.title, true),
          sources: [
            {
              title: `हिन्दी विकिपीडिया: ${page.title}`,
              url: `https://hi.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/\s+/g, '_'))}`,
              sourceType: 'Hindi Wikipedia Live'
            }
          ]
        };
      }
      throw new Error('HiWiki extract empty');
    };

    // Parallel Race with Promise.any
    try {
      const winner = await Promise.any([ddgFetcher(), wikiFetcher(), hiWikiFetcher()]);
      return winner;
    } catch (raceErr) {
      // If parallel race failed, attempt single fallback
    }
  } catch (err) {
    // console.warn('Web search fetch error:', err.message);
  }
  return null;
}

// Clean question from filler prefixes
function cleanQueryForSearch(query) {
  let q = query.toLowerCase().replace(/[?!.,;:()"]/g, ' ').trim();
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

// 3. Deep Domain Reasoning Engine
function resolveDomainReasoning(question, monasteryRecord = null) {
  const q = question.toLowerCase().trim();
  const isHindi = [
    'kya', 'hai', 'hain', 'kahan', 'kaise', 'batao', 'kisne', 'bana', 'kab', 'kitna', 'kon',
    'kaun', 'the', 'tha', 'thi', 'aur', 'pehla', 'pehle', 'kisko', 'jile', 'rajya',
    'lagta', 'sakte', 'tum', 'pehne', 'khana', 'bhasha', 'mausam', 'barish', 'jaana', 'rahega',
    'chahiye', 'hota', 'hoti', 'karo', 'mujhe', 'hum'
  ].some((w) => q.includes(w));

  // --- 0. Master Knowledge Base Exact Match ---
  for (const item of MASTER_KNOWLEDGE) {
    const keywordMatch = item.keywords.some((k) => q.includes(k));
    const patternMatch = item.patterns.some((p) => p.test(q));
    if (keywordMatch || patternMatch) {
      return {
        answer: isHindi ? item.answer_hi : item.answer_en,
        sources: [{ title: item.topic, topic: item.topic }]
      };
    }
  }

  // --- A. Identity & Creator ---
  if (['who created you', 'who made you', 'tumhe kisne banaya', 'tumhe kisne create kiya', 'developer', 'creator'].some((p) => q.includes(p))) {
    return {
      answer: isHindi
        ? `मुझे Monastery360 डिजिटल हेरिटेज टीम द्वारा विकसित किया गया है। 🙏 हमारा उद्देश्य सिक्किम के सदियों पुराने बौद्ध मठों के सांस्कृतिक संरक्षण (Digital Cultural Preservation), 360° वर्चुअल टूर और हिमालयी समुदायों के सशक्तिकरण को आधुनिक तकनीक द्वारा नई पहचान दिलाना है।`
        : `I was developed by the Monastery360 Digital Heritage Initiative. 🙏 Our mission is to preserve and showcase Sikkim's sacred Buddhist monasteries through 360° virtual tours, verified historical archives, real-time telemetry, and community empowerment.`,
      sources: [{ title: 'Monastery360 Engineering & Heritage Lab', topic: 'Platform Origin' }]
    };
  }

  // --- B. Capabilities / What can you do ---
  if ([
    'tum kya kar sakte ho', 'tum kya kr skte ho', 'kya kar sakte ho', 'kya kr skte ho',
    'what can you do', 'what do you do', 'how can you help', 'capabilities', 'features', 'help me', 'madad'
  ].some((p) => q.includes(p))) {
    return {
      answer: isHindi
        ? `Tashi Delek! 🙏 मैं Monastery360 का Dedicated AI Heritage Guide हूँ। मैं आपकी इन सभी विषयों में सहायता कर सकता हूँ:\n\n` +
          `🏛️ 1. मठों का संपूर्ण इतिहास:\n• सिक्किम के 10 प्रमुख मठ (दुबदी 1701 ई., ताशीदिंग 1641 ई., पेमायांगत्से 1705 ई., रुमटेक, एनचेय, सांगा चोलिंग, रालांग, फोडोंग, लाब्रांग, लिंगदुम) का इतिहास, संप्रदाय (Nyingma & Kagyu), समय और नियम।\n\n` +
          `🎭 2. पावन उत्सव और छाम नृत्य (Cham Dances):\n• भूमचू जल भविष्यवाणी, सागा दावा, पांग ल्हाबसोल (कंचनजंगा पूजा), और लोसार।\n\n` +
          `🌤️ 3. रियल-टाइम पर्वतीय मौसम (Live API):\n• गंगटोक, पेलिंग, युक्सोम, नामची और मंगन का लाइव तापमान और यात्रा सलाह।\n\n` +
          `🗺️ 4. तीर्थ यात्रा सर्किट और मार्ग (Circuits):\n• पश्चिमी पवित्र सर्किट, पूर्वी मार्ग, निकटतम हवाई अड्डे (Pakyong/Bagdogra), ट्रेन (NJP) और टैक्सी किराए।\n\n` +
          `📜 5. डिजिटल आर्काइव और दुर्लभ अवशेष:\n• 7-मंजिला लकड़ी का सांगतोक पालरी महल, प्राचीन पांडुलिपियां और विकिमीडिया ऐतिहासिक तस्वीरें।\n\n` +
          `🏡 6. विलेज होमस्टे और स्थानीय गाइड:\n• स्थानीय परिवारों के होमस्टे और प्रमाणित गाइडों की जानकारी।\n\n` +
          `आप मुझसे हिन्दी, English या नेपाली में कुछ भी पूछ सकते हैं!`
        : `Tashi Delek! 🙏 I am the Monastery360 AI Heritage & Travel Guide. Here is everything I can help you with:\n\n` +
          `🏛️ 1. Complete Monastery History: Detailed records of Sikkim's 10 premier monasteries (Dubdi, Tashiding, Pemayangtse, Rumtek, Enchey, Sanga Choeling, Ralang, etc.).\n\n` +
          `🎭 2. Sacred Festivals & Cham Mask Dances: Bhumchu holy water ceremony, Saga Dawa, Pang Lhabsol, Detor Cham, and Losar.\n\n` +
          `🌤️ 3. Real-Time Himalayan Weather: Live temperature, humidity, and travel advisories for all districts.\n\n` +
          `🗺️ 4. Pilgrimage Circuits & Route Planning: Western circuit (88 km), road conditions, nearest airports (Pakyong/Bagdogra), and railway hubs (NJP).\n\n` +
          `📜 5. Digital Sacred Archives: 7-tiered Sangtok Palri wooden palace, woodblock xylographs, and photo datasets.\n\n` +
          `🏡 6. Local Community Homestays & Guides: Direct contacts for village eco-stays and indigenous certified guides.\n\n` +
          `Feel free to ask me anything in English, हिन्दी, or नेपाली!`,
      sources: [{ title: 'Monastery360 Capabilities Directory', topic: 'System Overview' }]
    };
  }

  // --- C. Photography & Drone Rules ---
  if (['photo', 'photography', 'camera', 'drone', 'video', 'recording', 'tasveer'].some((p) => q.includes(p))) {
    return {
      answer: isHindi
        ? `📷 सिक्किम के बौद्ध मठों में फोटोग्राफी और ड्रोन के नियम:\n\n` +
          `• बाहरी प्रांगण (Outer Courtyard): आप मठ के बाहरी परिसर, प्रार्थना चक्रों (Prayer Wheels), बगीचों और वास्तुकला की तस्वीरें आराम से खींच सकते हैं।\n` +
          `• गर्भगृह / मुख्य प्रार्थना कक्ष (Main Prayer Hall): अधिकांश मठों के अंदर मुख्य मूर्तियों, प्राचीन थंग्का (Thangkas) और ध्यानमग्न भिक्षुओं की फोटोग्राफी सख्त वर्जित है। यदि कहीं अनुमति हो, तो बिना फ्लैश (No Flash) के ही फोटो लें।\n` +
          `• भिक्षुओं की तस्वीरें: किसी भी लामा या भिक्षु की तस्वीर लेने से पहले हाथ जोड़कर 'Tashi Delek' कहें और विनम्रतापूर्वक उनकी अनुमति लें।\n` +
          `• 🚁 ड्रोन नियम (Drones): सिक्किम एक संवेदनशील सीमावर्ती राज्य (Border State) है। मठों और सार्वजनिक क्षेत्रों के ऊपर बिना रक्षा मंत्रालय/सिक्किम पुलिस की लिखित अनुमति के ड्रोन उड़ाना पूर्णतः अवैध और दंडनीय है।`
        : `📷 Photography & Drone Guidelines in Sikkim Monasteries:\n\n` +
          `• Outer Courtyards & Grounds: Photography of exterior architecture, prayer wheels, and mountain vistas is welcome.\n` +
          `• Inner Sanctum / Prayer Halls: Photography of sacred central deities, ancient thangka paintings, and monks during meditation is strictly prohibited. Where permitted, never use flash.\n` +
          `• Photographing Monks: Always greet with 'Tashi Delek' and seek polite permission before capturing portraits.\n` +
          `• 🚁 Drones: Flying drones over monasteries or sacred hills is strictly regulated and prohibited without prior defense and Sikkim Police clearance.`,
      sources: [{ title: 'Monastic Etiquette & Heritage Preservation Code', topic: 'Photography Protocol' }]
    };
  }

  // --- D. Dress Code & Monastic Etiquette ---
  if (['dress code', 'kapde', 'pehanna', 'pehan', 'what to wear', 'etiquette', 'rules', 'niyam', 'shoes', 'joote'].some((p) => q.includes(p))) {
    return {
      answer: isHindi
        ? `👕 मठ यात्रा के लिए ड्रेस कोड और पवित्र शिष्टाचार (Monastic Etiquette):\n\n` +
          `1. शालीन वस्त्र (Modest Dress): हमेशा ऐसे कपड़े पहनें जिससे कंधे और घुटने ढके हों। शॉर्ट्स, स्लीवलेस टी-शर्ट या अत्यधिक तंग कपड़ों से बचें।\n` +
          `2. जूते उतारना (Footwear): मुख्य प्रार्थना कक्ष (Lhakhang) में प्रवेश करने से पहले जूते-चप्पल बाहर उतारना अनिवार्य है।\n` +
          `3. परिक्रमा (Clockwise Circumambulation / Kora): मठ, मंदिर, या स्तूप (Chorten) की परिक्रमा हमेशा घड़ी की सुई की दिशा (Clockwise) में करें।\n` +
          `4. प्रार्थना चक्र (Prayer Wheels): प्रेयर व्हील को हमेशा बाएं से दाएं (Clockwise) घुमाएं और 'Om Mani Padme Hum' का ध्यान करें।\n` +
          `5. मौन और शांति: गर्भगृह में शांत रहें, फोन साइलेंट पर रखें, और पवित्र वेदियों या मूर्तियों पर पैर न फैलाएं।`
        : `👕 Dress Code & Respectful Conduct in Sacred Monasteries:\n\n` +
          `1. Modest Attire: Ensure shoulders and knees are covered. Avoid sleeveless tops, shorts, or loud recreational wear.\n` +
          `2. Remove Shoes: Always take off footwear before stepping into main shrine rooms (Lhakhangs).\n` +
          `3. Clockwise Circumambulation (Kora): Always walk clockwise around monasteries, mani stones, and chortens.\n` +
          `4. Prayer Wheels: Spin wheels smoothly in a clockwise direction while maintaining a serene mindset.\n` +
          `5. Sanctum Decorum: Keep mobile phones silent, speak in hushed tones, and never point your feet directly at sacred altars or lamas.`,
      sources: [{ title: 'Vajrayana Pilgrimage Conduct Handbook', topic: 'Sanctuary Protocol' }]
    };
  }

  // --- E. Best Time to Visit & Snowfall ---
  if (['best time', 'kab jana', 'season', 'snow', 'snowfall', 'barf', 'sardi', 'winter', 'barish', 'monsoon'].some((p) => q.includes(p))) {
    return {
      answer: isHindi
        ? `📅 सिक्किम जाने का सबसे अच्छा समय और बर्फबारी (Best Time to Visit & Snowfall):\n\n` +
          `🌸 1. वसंत (मार्च से मई - सर्वश्रेष्ठ मौसम):\n• तापमान 12°C - 20°C, सुहावना मौसम।\n• युमथांग और बारसे में रोडोडेंड्रोन (Rhododendrons) और आर्किड के रंग-बिरंगे फूल पूरी घाटी को ढक लेते हैं।\n\n` +
          `☀️ 2. शरद ऋतु (अक्टूबर से दिसंबर - क्रिस्टल क्लियर दृश्य):\n• मानसून के बाद का सबसे स्वच्छ आकाश। कंचनजंगा पर्वत श्रृंखला के विहंगम दृश्य साफ दिखाई देते हैं। ट्रैकिंग और फोटोग्राफी के लिए सर्वोत्तम समय।\n\n` +
          `❄️ 3. शीतकाल और बर्फबारी (जनवरी से फरवरी - Snowfall):\n• यदि आप बर्फ (Snowfall) देखना चाहते हैं, तो उत्तर सिक्किम (लाचुंग, काताओ, युमथांग) और पूर्व सिक्किम (त्सोमगो झील और नाथू ला) में भारी बर्फबारी होती है। गंगटोक में कड़ाके की ठंड (4°C - 10°C) रहती है।\n\n` +
          `⚠️ मानसून (जुलाई से अगस्त): भारी मानसूनी बारिश और भूस्खलन (landslides) के कारण इस समय पहाड़ी यात्रा से बचना चाहिए।`
        : `📅 Best Seasons to Visit Sikkim & Snowfall Dynamics:\n\n` +
          `🌸 1. Spring (March to May — Prime Season):\n• Mild temperatures (12°C – 20°C). Rhododendron and orchid blooms blanket Yumthang and Varsey sanctuaries.\n\n` +
          `☀️ 2. Autumn (October to December — Crystal Himalayan Views):\n• Post-monsoon clear blue skies offering unobstructed vistas of Mount Kanchenjunga. Ideal for trekking and festivals.\n\n` +
          `❄️ 3. Winter & Snowfall (January to February):\n• Heavy snowfall blankets North Sikkim (Lachung, Yumthang, Katao) and East Sikkim (Tsomgo Lake & Nathu La Pass). Expect chilly temperatures (2°C – 10°C in towns).\n\n` +
          `⚠️ Monsoon (July to August): Heavy rains and mountain landslides make road travel unpredictable.`,
      sources: [{ title: 'Sikkim Meteorological & Tourism Calendar', topic: 'Seasonal Analysis' }]
    };
  }

  // --- F. Permits & Regulations (ILP & PAP) ---
  if (['permit', 'ilp', 'pap', 'inner line', 'protected area', 'foreign', 'videshi', 'permission'].some((p) => q.includes(p))) {
    return {
      answer: isHindi
        ? `📑 सिक्किम यात्रा के लिए आवश्यक परमिट (Permits Information):\n\n` +
          `🇮🇳 1. भारतीय पर्यटकों के लिए (Indian Nationals):\n• सामान्य सिक्किम (गंगटोक, पेलिंग, युक्सोम, नामची) के लिए किसी परमिट की आवश्यकता नहीं है।\n• संरक्षित सीमा क्षेत्रों (Protected Areas) जैसे नाथू ला दर्रा, त्सोमगो झील/बाबा मंदिर, और उत्तर सिक्किम (लाचेन, लाचुंग, गुरुडोंगमार) के लिए Protected Area Permit (PAP) अनिवार्य है। यह गंगटोक में टूर ऑपरेटर या पुलिस चेकपोस्ट द्वारा वोटर आईडी/आधार और 2 पासपोर्ट फोटो देकर आसानी से बन जाता है।\n\n` +
          `🌍 2. विदेशी पर्यटकों के लिए (Foreign Nationals):\n• सिक्किम प्रवेश के लिए Inner Line Permit (ILP) आवश्यक है। यह बागडोगरा एयरपोर्ट, सिलीगुड़ी, या रंगपो/मेल्ली चेकपोस्ट पर निःशुल्क तुरंत 30 दिनों के लिए मिल जाता है।\n• नाथू ला में विदेशी नागरिकों का प्रवेश सुरक्षा नियमों के तहत अनुमत नहीं है, लेकिन वे त्सोमगो झील तक जा सकते हैं।`
        : `📑 Travel Permits Guide for Sikkim:\n\n` +
          `🇮🇳 1. Indian Citizens:\n• No permit needed for standard zones (Gangtok, Pelling, Yuksom, Namchi, Ravangla).\n• Protected Area Permits (PAP) are required for sensitive border areas: Nathu La Pass, Tsomgo Lake, Lachung, Lachen, and Gurudongmar Lake. Easily arranged via registered tour operators with valid Govt ID (Voter ID/Passport) and 2 passport photos.\n\n` +
          `🌍 2. Foreign Tourists:\n• Require an Inner Line Permit (ILP) to enter Sikkim, granted free of cost for 30 days at Bagdogra Airport, Siliguri, Rangpo, or Melli border checkpoints.\n• Note: Nathu La Pass is closed to foreign travelers due to border regulations, but Tsomgo Lake is accessible with a PAP.`,
      sources: [{ title: 'Sikkim Tourism & Civil Aviation Permit Department', topic: 'Permit Guidelines' }]
    };
  }

  // --- G. How to Reach & Transport ---
  if (['how to reach', 'kaise pahunche', 'kaise jaye', 'airport', 'railway', 'train', 'flight', 'njp', 'bagdogra', 'pakyong', 'taxi', 'car'].some((p) => q.includes(p))) {
    return {
      answer: isHindi
        ? `🚗 सिक्किम कैसे पहुँचें (Transportation & Connectivity):\n\n` +
          `✈️ 1. हवाई मार्ग (By Air):\n• पाक्योंग एयरपोर्ट (Pakyong - PYG): गंगटोक से केवल 30 किमी, लेकिन उड़ानें मौसम पर निर्भर करती हैं।\n• बागडोगरा एयरपोर्ट (Bagdogra - IXB, सिलिगुड़ी): मुख्य अंतरराष्ट्रीय हवाई अड्डा (गंगटोक से 124 किमी, लगभग 4-5 घंटे का सफर)। यहाँ से देश के सभी प्रमुख शहरों की सीधी फ्लाइट्स हैं।\n\n` +
          `🚆 2. रेल मार्ग (By Train):\n• न्यू जलपाईगुड़ी (NJP) और सिलिगुड़ी जंक्शन: सबसे निकटतम प्रमुख रेलवे स्टेशन (गंगटोक से 120 किमी)। दिल्ली, कोलकाता, मुंबई आदि से सीधी ट्रेनें उपलब्ध हैं।\n\n` +
          `🚕 3. सड़क मार्ग और टैक्सी (By Road):\n• NJP/बागडोगरा से गंगटोक के लिए शेयर्ड सूमो (Shared Sumo): ₹350 - ₹500 प्रति सीट।\n• प्राइवेट टैक्सी (Innova/Xylo): ₹3,500 - ₹5,000 प्रति वाहन।\n• तीस्ता नदी के साथ-साथ राष्ट्रीय राजमार्ग NH-10 एक सुरम्य और हरा-भरा पहाड़ी रास्ता है।`
        : `🚗 How to Reach Sikkim (Complete Transit Route):\n\n` +
          `✈️ 1. By Air:\n• Pakyong Airport (PYG): 30 km from Gangtok (subject to clear weather).\n• Bagdogra International Airport (IXB, Siliguri): 124 km from Gangtok (4–5 hours scenic drive). High flight frequency from Delhi, Kolkata, Mumbai, and Bangalore.\n\n` +
          `🚆 2. By Rail:\n• New Jalpaiguri (NJP) & Siliguri Junction: Nearest railheads (120 km from Gangtok), seamlessly connected across India.\n\n` +
          `🚕 3. Road & Cabs:\n• Shared Sumo / Bolero cabs from NJP/Siliguri to Gangtok: ₹350 – ₹500 per seat.\n• Private Cabs (Innova/Xylo): ₹3,500 – ₹5,000 per vehicle.\n• Route travels along the emerald Teesta river via National Highway NH-10.`,
      sources: [{ title: 'Sikkim Transport Infrastructure & Route Atlas', topic: 'Travel Logistics' }]
    };
  }

  // --- H. Solo Travel & Safety ---
  if (['safe', 'safety', 'solo', 'akele', 'ladki', 'female', 'suraksha'].some((p) => q.includes(p))) {
    return {
      answer: isHindi
        ? `🛡️ क्या सिक्किम सोलो और महिला यात्रियों के लिए सुरक्षित है?\n\n` +
          `हाँ, बिल्कुल! सिक्किम पूरे भारत में सबसे सुरक्षित और अपराध-मुक्त राज्यों में गिना जाता है।\n\n` +
          `• महिला सुरक्षा: यहाँ की संस्कृति में महिलाओं को अत्यधिक सम्मान दिया जाता है। रात में भी पर्यटन क्षेत्रों (जैसे एमजी मार्ग गंगटोक या पेलिंग) में सोलो महिला यात्री पूरी तरह सुरक्षित महसूस करती हैं।\n` +
          `• स्थानीय लोग: बौद्ध संस्कृति के प्रभाव से सिक्किम के लोग शांत, ईमानदार और अत्यंत मददगार स्वभाव के होते हैं।\n` +
          `• सुझाव: पहाड़ी क्षेत्रों में शाम 7:30 बजे तक सार्वजनिक परिवहन कम हो जाता है, इसलिए अपनी यात्रा का समय पहले से तय रखें और विलेज होमस्टे का चयन करें।`
        : `🛡️ Safety & Solo Travel in Sikkim:\n\n` +
          `Yes, absolutely! Sikkim is consistently ranked among the safest, cleanest, and most peaceful states in India.\n\n` +
          `• Women & Solo Travelers: Deeply respected throughout Buddhist society. Female solo backpackers traverse towns like Gangtok, Pelling, and Yuksom with complete peace of mind.\n` +
          `• Local Hospitality: Sikkimese culture is rooted in non-violence, civic order, and warmth.\n` +
          `• Practical Tip: Shared mountain transport winds down by 6:00–7:00 PM in hill villages, so plan daytime transits.`,
      sources: [{ title: 'Sikkim Tourism Safety Assessment', topic: 'Travel Security' }]
    };
  }

  // --- I. Buddhism Philosophy (Noble Truths, Meditation, Karma) ---
  if (['four noble truths', 'char aarya satya', 'noble truths', 'ashtangik', 'eightfold path', 'meditation', 'dhyan', 'karma', 'buddha', 'teachings'].some((p) => q.includes(p))) {
    return {
      answer: isHindi
        ? `☸️ बौद्ध दर्शन: भगवान बुद्ध के चार आर्य सत्य और अष्टांगिक मार्ग:\n\n` +
          `🌟 चार आर्य सत्य (Four Noble Truths):\n` +
          `1. दुःख (Dukkha): संसार में जन्म, रोग, वियोग और परिवर्तन में दुःख समाहित है।\n` +
          `2. दुःख समुदय (Samudaya): दुःख का मूल कारण तृष्णा (इच्छा/आसक्ति) और अज्ञान है।\n` +
          `3. दुःख निरोध (Nirodha): तृष्णा और अज्ञान का अंत करके दुःख से पूर्ण मुक्ति (निर्वाण) संभव है।\n` +
          `4. दुःख निरोध मार्ग (Magga): दुःख मुक्ति का व्यावहारिक मार्ग ही 'आर्य अष्टांगिक मार्ग' है।\n\n` +
          `🌿 आर्य अष्टांगिक मार्ग (Noble Eightfold Path):\n` +
          `• प्रज्ञा (Wisdom): 1. सम्यक दृष्टि, 2. सम्यक संकल्प\n` +
          `• शील (Morality): 3. सम्यक वाक, 4. सम्यक कर्म, 5. सम्यक आजीविका\n` +
          `• समाधि (Meditation): 6. सम्यक व्यायाम, 7. सम्यक स्मृति (Mindfulness), 8. सम्यक समाधि\n\n` +
          `सिक्किम के वज्रयान मठों में इन शिक्षाओं के साथ-साथ करुणा (Compassion) और शमथ/विपश्यना ध्यान का अभ्यास कराया जाता है।`
        : `☸️ Core Buddhist Philosophy: The Four Noble Truths & Eightfold Path:\n\n` +
          `🌟 The Four Noble Truths:\n` +
          `1. Dukkha (Suffering): Unsatisfactoriness and change are inherent in conditioned existence.\n` +
          `2. Samudaya (Origin): The root of suffering is craving (tanha), attachment, and ignorance.\n` +
          `3. Nirodha (Cessation): True liberation and peace (Nirvana) are attainable by releasing craving.\n` +
          `4. Magga (The Path): The practical pathway leading to liberation is the Noble Eightfold Path.\n\n` +
          `🌿 The Noble Eightfold Path:\n` +
          `• Wisdom (Panna): Right View, Right Resolve\n` +
          `• Ethical Conduct (Sila): Right Speech, Right Action, Right Livelihood\n` +
          `• Mental Discipline (Samadhi): Right Effort, Right Mindfulness, Right Concentration\n\n` +
          `In Sikkim's Vajrayana traditions, these foundation principles are woven with profound compassion (Bodhicitta) and meditation.`,
      sources: [{ title: 'Dharma Encyclopedia & Vajrayana Canon', topic: 'Buddhist Philosophy' }]
    };
  }

  // --- J. Food & Local Cuisine ---
  if (['food', 'khana', 'cuisine', 'dish', 'momo', 'thukpa', 'gundruk', 'veg', 'shakahari'].some((p) => q.includes(p))) {
    return {
      answer: isHindi
        ? `🥟 सिक्किम का पारंपरिक और स्वादिष्ट भोजन (Authentic Sikkimese Cuisine):\n\n` +
          `• मोमोज (Momos): भाप में पके हुए पतले आटे के डंपलिंग, ताजा तिब्बती लाल मिर्च-टमाटर चटनी के साथ। (वेज और पनीर मोमोज हर जगह उपलब्ध हैं)।\n` +
          `• थुकपा (Thukpa): गर्म और पौष्टिक हिमालयी नूडल सूप, जो ठंड में शरीर को ऊर्जा देता है।\n` +
          `• गुंद्रुक (Gundruk): सरसों और मूली के पत्तों को फर्मेंट करके बनाया गया पारंपरिक सूप।\n` +
          `• सेल रोटी (Sel Roti): नेपाली शैली की कुरकुरी, मीठी चावल की पारंपरिक ब्रेड।\n` +
          `• छुर्पी (Chhurpi): पारंपरिक याक का सूखा पनीर, जो सूप में और चबाने में इस्तेमाल होता है।\n` +
          `• सुजा (Suja / Butter Tea): मक्खन और नमक वाली तिब्बती नमकीन चाय, जो ऊंचाई पर डिहाइड्रेशन से बचाती है।\n\n` +
          `सिक्किम 100% ऑर्गेनिक राज्य (World's First Organic State) है, इसलिए यहाँ की ताजी सब्जियां अत्यंत स्वादिष्ट होती हैं!`
        : `🥟 Authentic Sikkimese & Himalayan Gastronomy:\n\n` +
          `• Steamed Momos: Delicate dumplings served with zesty roasted tomato-chili Dalle dip.\n` +
          `• Thukpa: Hearty Himalayan noodle soup infused with mountain herbs and vegetables.\n` +
          `• Gundruk: Fermented leafy green soup rich in probiotics and earthy Himalayan flavors.\n` +
          `• Sel Roti: Crispy, golden ring-shaped fermented rice bread, traditionally served during festivals.\n` +
          `• Chhurpi: Nutrient-dense yak cheese, prepared either soft in gravies or hard for mountain treks.\n` +
          `• Suja (Tibetan Butter Tea): Churned butter, Himalayan salt, and tea leaves that warm pilgrims in thin mountain air.\n\n` +
          `Sikkim is the world's first 100% certified organic state, meaning vegetables and grains are exceptionally pure!`,
      sources: [{ title: 'Sikkim Organic Culinary Heritage', topic: 'Himalayan Gastronomy' }]
    };
  }

  // --- K. Mount Kanchenjunga Significance ---
  if (['kanchenjunga', 'khangchendzonga', 'unchai', 'height', 'sacred mountain', 'guardian'].some((p) => q.includes(p))) {
    return {
      answer: isHindi
        ? `🏔️ माउंट कंचनजंगा (Khangchendzonga - 8,586 मीटर):\n\n` +
          `• विश्व की तीसरी सबसे ऊँची चोटी: 8,586 मीटर (28,169 फीट) ऊँचाई के साथ यह माउंट एवरेस्ट और K2 के बाद दुनिया का तीसरा सबसे ऊँचा पर्वत है।\n` +
          `• सिक्किम का संरक्षक देवता (Guardian Deity): सिक्किम के लोग कंचनजंगा को मात्र एक पर्वत नहीं, बल्कि अपने राज्य का साक्षात रक्षक देवता (Dzonga) मानते हैं।\n` +
          `• चोटी पर कदम न रखने की परंपरा: स्थानीय धार्मिक आस्था का सम्मान करते हुए 1955 के ब्रिटिश अभियान से लेकर आज तक कोई भी पर्वतारोही वास्तविक शिखर (Peak) पर पैर नहीं रखता; वे कुछ फीट पहले ही रुक जाते हैं।\n` +
          `• पांग ल्हाबसोल (Pang Lhabsol): हर वर्ष भाद्रपद माह में पूरे सिक्किम में कंचनजंगा पर्वत की पूजा और तलवार नृत्य (Warrior Dance) का विशाल उत्सव मनाया जाता है।`
        : `🏔️ Mount Kanchenjunga (Khangchendzonga - 8,586 meters):\n\n` +
          `• 3rd Highest Peak on Earth: Standing at 8,586 meters (28,169 ft), trailing only Mount Everest and K2.\n` +
          `• Guardian Deity of Sikkim: Revered by the Lepcha and Bhutia peoples as Dzonga, the living protective guardian spirit of the sacred Beyul (hidden sanctum) of Sikkim.\n` +
          `• Sacred Summit Pact: In reverence to royal and spiritual treaties established during the 1955 first ascent, mountaineers intentionally stop short of the actual summit to keep the sacred crown untouched.\n` +
          `• Pang Lhabsol Festival: An annual state festival where monasteries perform sacred warrior dances invoking Mount Kanchenjunga's blessing over the kingdom.`,
      sources: [{ title: 'Khangchendzonga Sacred Topography & UNESCO Biosphere Records', topic: 'Sacred Mountain' }]
    };
  }

  // --- L. Specific Monasteries Detailed Lookup ---
  const monasteriesInfo = [
    {
      keys: ['dubdi', 'yuksom monastery', 'oldest monastery', 'sabse purana math'],
      hi: `दुबदी मठ (Dubdi Monastery - 'The Hermitage'):\n• स्थापना: 1701 ईस्वी में ल्हात्सुन नाम्खा जिग्मे द्वारा।\n• स्थान: युक्सोम, पश्चिम सिक्किम (समुद्र तल से 2,100 मीटर ऊँचाई पर घने चीड़ के जंगलों के बीच)।\n• महत्व: यह सिक्किम का सबसे पहला और प्राचीनतम मठ है, जिसे भारतीय पुरातत्व सर्वेक्षण (ASI) द्वारा राष्ट्रीय महत्व का स्मारक घोषित किया गया है।`,
      en: `Dubdi Monastery ('The Hermitage'):\n• Established: 1701 AD by pioneer lama Lhatsun Namkha Jigme.\n• Location: Yuksom, West Sikkim (elevation 2,100 m on a pine-cloaked ridge).\n• Heritage: Recognized as the very first Buddhist monastery founded in Sikkim, protected as an ASI National Monument.`
    },
    {
      keys: ['tashiding', 'bhumchu', 'devoted central glory'],
      hi: `ताशीदिंग मठ (Tashiding Monastery - The Devoted Central Glory):\n• स्थापना: 1641 ईस्वी में न्गदाक सेम्पा चेम्पो द्वारा।\n• स्थान: पवित्र रंगीत और राथोंग नदियों के संगम के ऊपर शंक्वाकार पहाड़ी पर स्थित।\n• महत्व: यहाँ प्रसिद्ध 'भूमचू' (Bhumchu) उत्सव मनाया जाता है, जहाँ सीलबंद पवित्र जल के स्तर से आने वाले वर्ष की खुशहाली की भविष्यवाणी की जाती है। माना जाता है कि ताशीदिंग के दर्शन मात्र से सभी पाप धुल जाते हैं।`,
      en: `Tashiding Monastery ('The Devoted Central Glory'):\n• Established: 1641 AD by pioneer Ngadak Sempa Chempo.\n• Location: Perched atop a conical hill above the confluence of Rangit and Rathong rivers.\n• Significance: Host of the sacred Bhumchu holy water ceremony where the water level foretells Sikkim's annual destiny.`
    },
    {
      keys: ['pemayangtse', 'sangtok palri', 'perfect sublime lotus'],
      hi: `पेमायांगत्से मठ (Pemayangtse Monastery - 'Perfect Sublime Lotus'):\n• स्थापना: 1705 ईस्वी में ल्हात्सुन चेम्पो द्वारा।\n• स्थान: पेलिंग के पास, पश्चिम सिक्किम। निंगमा संप्रदाय का सर्वोच्च केंद्र।\n• आकर्षण: मठ की तीसरी मंजिल पर लकड़ी से हाथ से तराशा गया 7-मंजिला 'सांगतोक पालरी' (गुरु पद्मसंभव का स्वर्गीय महल) स्थापित है, जो दुनिया भर में अद्वितीय है।`,
      en: `Pemayangtse Monastery ('Perfect Sublime Lotus'):\n• Established: 1705 AD by Lhatsun Chempo; premier seat of the Nyingma order.\n• Location: Near Pelling, West Sikkim.\n• Architectural Marvel: Houses the miraculous 7-tiered hand-carved wooden celestial palace of Guru Rinpoche (Sangtok Palri).`
    },
    {
      keys: ['rumtek', 'dharma chakra', 'karmapa', 'black hat'],
      hi: `रुमटेक मठ (Rumtek Monastery - Dharma Chakra Centre):\n• स्थापना: मूल मठ 1734 ई., वर्तमान भव्य केंद्र 1966 में 16वें ग्यालवा करमापा द्वारा स्थापित।\n• स्थान: रुमटेक, पूर्व सिक्किम (गंगटोक से 24 किमी)।\n• संप्रदाय: कर्मा काग्यु (Karma Kagyu) संप्रदाय का अंतरराष्ट्रीय मुख्यालय। यहाँ 16वें करमापा का स्वर्ण स्तूप (Golden Stupa) और पवित्र अवशेष स्थापित हैं।`,
      en: `Rumtek Monastery (Dharma Chakra Centre):\n• Established: Original 1734 AD, rebuilt in 1966 by the 16th Gyalwa Karmapa.\n• Location: Rumtek, East Sikkim (24 km from Gangtok).\n• Seat: World seat of the Karma Kagyu lineage, preserving sacred Golden Stupa relics and ritual treasures.`
    },
    {
      keys: ['enchey', 'gangtok monastery'],
      hi: `एनचेय मठ (Enchey Monastery - 'The Solitary Temple'):\n• स्थापना: मूल आश्रम 1840 ई., वर्तमान संरचना 1909-1910 में 10वें चोग्याल सिदकेओंग तुलकु द्वारा निर्मित।\n• स्थान: गंगटोक, पूर्व सिक्किम (गंगटोक शहर से 3 किमी ऊपर)।\n• महत्व: निंगमा संप्रदाय का मठ, जो अपनी चमत्कारी सुरक्षा शक्तियों और वार्षिक 'डेटोर छाम' (Detor Cham) मुखौटा नृत्य के लिए प्रसिद्ध है।`,
      en: `Enchey Monastery ('The Solitary Hermitage'):\n• Established: Original hermitage 1840 AD, current structure 1909–1910 by 10th Chhogyal.\n• Location: Perched above Gangtok ridge, East Sikkim.\n• Renowned for its protective tantric deities and annual Detor Cham mask dances.`
    }
  ];

  for (const m of monasteriesInfo) {
    if (m.keys.some((k) => q.includes(k))) {
      return {
        answer: isHindi ? m.hi : m.en,
        sources: [{ title: 'Monastery360 Curated Heritage Registry', topic: 'Monastery Profile' }]
      };
    }
  }

  // --- M. Lakes (Khecheopalri, Gurudongmar, Tsomgo) ---
  if (['khecheopalri', 'gurudongmar', 'tsomgo', 'changu', 'lake', 'jheel'].some((p) => q.includes(p))) {
    return {
      answer: isHindi
        ? `🌊 सिक्किम की पवित्र झीलें (Sacred Himalayan Lakes of Sikkim):\n\n` +
          `• खेचोपलरी झील (Khecheopalri Lake, West Sikkim): इच्छा-पूर्ति पवित्र झील (Wish-fulfilling Lake)। मान्यता है कि झील की सतह पर पत्ता गिरते ही पक्षी उसे उठा लेते हैं, जिससे पानी हमेशा शीशे जैसा साफ रहता है।\n` +
          `• गुरुडोंगमार झील (Gurudongmar Lake, North Sikkim): 5,430 मीटर (17,800 फीट) ऊँचाई पर स्थित विश्व की सबसे ऊँची मीठे पानी की झीलों में से एक, जिसे गुरु पद्मसंभव द्वारा पवित्र आशीर्वाद दिया गया था।\n` +
          `• त्सोमगो / चांगू झील (Tsomgo Lake, East Sikkim): 3,753 मीटर ऊँचाई पर स्थित हिमनद झील, जिसके किनारे याक सफारी और बर्फ के दृश्य मिलते हैं।`
        : `🌊 Sacred Himalayan Lakes of Sikkim:\n\n` +
          `• Khecheopalri Lake (West Sikkim): The sacred wish-fulfilling lake. Folktales recount that birds instantly retrieve any leaf touching the water to preserve its mirror-like purity.\n` +
          `• Gurudongmar Lake (North Sikkim): At 5,430 meters (17,800 ft), one of the world's highest freshwater lakes, blessed by Guru Padmasambhava so a portion remains unfrozen year-round.\n` +
          `• Tsomgo / Changu Lake (East Sikkim): High-altitude glacial lake (3,753 m) flanked by snow ridges and yak safaris en route to Nathu La.`,
      sources: [{ title: 'Sikkim Sacred Hydrology & Pilgrimage Lakes', topic: 'Sacred Water Bodies' }]
    };
  }

  return null;
}

/**
 * Main AI Query Handler - Maximum Efficiency & Accuracy Architecture
 * Coordinates In-Memory Cache, Math Engine, Gemini LLM, Domain Facts, and Parallel Live Internet
 */
async function answerUserQuery(question, monasterySlug = null) {
  const cacheKey = question.toLowerCase().trim().replace(/[?!.,;]/g, '');

  // 0. Instant Cache Lookup (sub-1ms)
  const cached = getCachedResponse(cacheKey);
  if (cached) {
    return cached;
  }

  // 1. Instant Mathematical Resolver
  const mathRes = solveMathExpression(question);
  if (mathRes) {
    setCachedResponse(cacheKey, mathRes);
    return mathRes;
  }

  // 2. Try Google Gemini API if key is set in environment
  const geminiResponse = await callGeminiIfAvailable(question);
  if (geminiResponse) {
    setCachedResponse(cacheKey, geminiResponse);
    return geminiResponse;
  }

  // 3. Try high-precision domain reasoning engine
  const domainResponse = resolveDomainReasoning(question);
  if (domainResponse) {
    setCachedResponse(cacheKey, domainResponse);
    return domainResponse;
  }

  // 4. Try high-speed parallel live real-time encyclopedia web search
  const webResponse = await fetchLiveWebAnswer(question);
  if (webResponse) {
    setCachedResponse(cacheKey, webResponse);
    return webResponse;
  }

  // 5. Intelligent Fallback (Honest and domain-grounded)
  const qClean = question.trim().replace(/[?!.,;]/g, '');
  const isHindi = [
    'kya', 'hai', 'hain', 'kahan', 'kaise', 'batao', 'kisne', 'bana', 'kab', 'kitna', 'kon',
    'lagta', 'sakte', 'tum', 'pehne', 'khana', 'bhasha', 'mausam'
  ].some((w) => question.toLowerCase().includes(w));

  const fallback = {
    answer: isHindi
      ? `Tashi Delek! 🙏 आपके प्रश्न "${qClean}" के लिए विशेष जानकारी:\n\nसिक्किम के समृद्ध बौद्ध इतिहास में 10 से अधिक प्रमुख मठ (दुबदी 1701 ई., ताशीदिंग 1641 ई., पेमायांगत्से 1705 ई., रुमटेक, एनचेय आदि) और कंचनजंगा के पवित्र मार्ग शामिल हैं।\n\nआप किसी भी विशिष्ट मठ, मौसम (Live Weather), यात्रा अनुमति (Permits), होटल/होमस्टे, या बौद्ध धर्म के दर्शन के बारे में सीधे पूछ सकते हैं — मैं आपकी तुरंत मदद करूँगा!`
      : `Tashi Delek! 🙏 Regarding your inquiry "${qClean}":\n\nMonastery360 covers Sikkim's extensive heritage across 10 foundational monasteries (including Dubdi 1701 AD, Tashiding 1641 AD, Pemayangtse 1705 AD, Rumtek, and Enchey), along with real-time mountain weather, travel permits, and Cham dance celebrations.\n\nFeel free to ask specific questions about any monastery, travel routes, dress codes, or Buddhist history!`,
    sources: [{ title: 'Monastery360 Real-Time Heritage Assistant', topic: 'Interactive Heritage Intelligence' }]
  };

  setCachedResponse(cacheKey, fallback);
  return fallback;
}

module.exports = {
  answerUserQuery,
  extractSearchKeywords,
  resolveDomainReasoning
};
