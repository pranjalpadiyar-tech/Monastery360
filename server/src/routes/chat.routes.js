const express = require('express');
const router = express.Router();
const { z } = require('zod');
const db = require('../db');
const { answerUserQuery } = require('../services/aiHeritageEngine');

const chatSchema = z.object({
  question: z.string().min(1, 'Question is required'),
  monastery_slug: z.string().optional().nullable(),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string()
  })).optional().default([]),
  session_id: z.string().optional().nullable()
});

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';
const AI_SERVICE_TIMEOUT_MS = parseInt(process.env.AI_SERVICE_TIMEOUT_MS || '8000', 10);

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
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Monastery360/2.0' },
      signal: AbortSignal.timeout(3500)
    });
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
    // console.error('Weather fetch error:', err.message);
  }
  return null;
}

// Pure Conversational Intent Handler
// Only handles unambiguous greetings, identity, capabilities, and gratitude
function matchPureConversationalIntent(question) {
  const q = question.toLowerCase().trim();
  const cleanQ = q.replace(/[?!.,;:()"]/g, '').trim();

  // 1. Pure Greetings
  const pureGreetings = ['hello', 'hi', 'hey', 'namaste', 'tashi delek', 'pranam', 'good morning', 'good afternoon', 'good evening'];
  if (pureGreetings.some(g => cleanQ === g || cleanQ === `${g} ji`)) {
    return {
      answer: `Tashi Delek! 🙏 Welcome to Monastery360! I am your AI Heritage Guide dedicated to Sikkim's 20 sacred Buddhist monasteries, cultural archives, and high Himalayan pilgrimage circuits. How may I assist your journey today?`,
      sources: [{ title: 'Monastery360 Welcome Guide', topic: 'Conversational Greeting' }]
    };
  }

  // 2. Assistant Identity
  const identityQueries = ['who are you', 'tum kaun ho', 'aap kaun ho', 'what is your name', 'tumhara naam kya hai', 'introduce yourself'];
  if (identityQueries.some(id => cleanQ === id || cleanQ.startsWith(id))) {
    return {
      answer: `Tashi Delek! 🙏 I am Monastery360 AI, an authentic AI Heritage Assistant and pilgrimage intelligence guide for Sikkim. I provide verified historical monographs, 360° virtual tours, real-time mountain weather, and cultural knowledge across 20 monasteries in English, हिन्दी, and नेपाली.`,
      sources: [{ title: 'Monastery360 Assistant Identity', topic: 'Platform Mission' }]
    };
  }

  // 3. Capabilities / Help
  const capabilityQueries = [
    'what can you do', 'what do you do', 'tum kya kar sakte ho', 'tum kya kr skte ho',
    'how can you help', 'help me', 'madad karo', 'features'
  ];
  if (capabilityQueries.some(c => cleanQ === c || cleanQ.startsWith(c))) {
    const isHindi = ['kya', 'tum', 'kar', 'sakte', 'kr', 'skte', 'madad'].some(w => cleanQ.includes(w));
    if (isHindi) {
      return {
        answer: `Tashi Delek! 🙏 मैं Monastery360 का Dedicated AI Heritage Guide हूँ। मैं आपकी इन सभी विषयों में सहायता कर सकता हूँ:\n\n🏛️ 1. 20 मठों का संपूर्ण इतिहास: दुबदी (1701 ई.), पेमायांगत्से (1705 ई.), ताशीदिंग (1641 ई.), रुमटेक, एनचेय आदि के संस्थापक, काल और संप्रदाय।\n🎭 2. पावन उत्सव और छाम नृत्य (Cham Mask Dances): भूमचू जल भविष्यवाणी, पांग ल्हाबसोल, सागा दावा।\n🌤️ 3. रियल-टाइम पर्वतीय मौसम (Mountain Weather): गंगटोक, पेलिंग, युक्सोम, नामची का लाइव तापमान।\n🗺️ 4. यात्रा मार्ग और परमिट: हवाई अड्डा (Pakyong/Bagdogra), ट्रेन (NJP), टैक्सी किराए और PAP/ILP परमिट।\n📜 5. डिजिटल आर्काइव: 7-मंजिला सांगतोक पालरी महल और प्राचीन पांडुलिपियां।\n\nआप मुझसे बेझिझक हिन्दी या English में कोई भी प्रश्न पूछ सकते हैं!`,
        sources: [{ title: 'Monastery360 Capabilities', topic: 'Platform Features' }]
      };
    }
    return {
      answer: `Tashi Delek! 🙏 I am the Monastery360 AI Heritage & Travel Specialist. Here is what I can help you with:\n\n🏛️ 1. Complete Monastery History: Chronicles, founding eras, and lineages for all 20 monasteries across Sikkim.\n🎭 2. Sacred Festivals: Bhumchu holy water divination, Pang Lhabsol, Saga Dawa, and Cham mask dances.\n🌤️ 3. Real-Time Mountain Weather: Live temperature, humidity, and travel advisories for all districts.\n🗺️ 4. Pilgrimage Circuits & Route Navigation: Transit routes, permits (PAP & ILP), nearest airports, and road conditions.\n📜 5. Digital Heritage Archives: Rare artifacts, 360° virtual tours, and Vajrayana Buddhist philosophy.\n\nAsk me any question in English, हिन्दी, or नेपाली!`,
      sources: [{ title: 'Monastery360 Capabilities', topic: 'Platform Features' }]
    };
  }

  // 4. Gratitude
  const gratitudeTokens = ['thank you', 'thanks', 'dhanyawad', 'dhanyavad', 'shukriya', 'thx'];
  if (gratitudeTokens.some(g => cleanQ === g || cleanQ.startsWith(g))) {
    return {
      answer: `Thuji-chhe! (Thank you / धन्यवाद!) 🙏 It is an honor to assist you. May your exploration of Sikkim's sacred sanctuaries bring you peace and inspiration. Feel free to ask anytime! ✨`,
      sources: [{ title: 'Visitor Courtesy', topic: 'Monastic Etiquette' }]
    };
  }

  // 5. Current Time in Sikkim
  if (['current time', 'what time is it', 'time kya hai', 'samay kya hai'].some(t => cleanQ.includes(t))) {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full' });
    const timeStr = now.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', timeStyle: 'short' });
    return {
      answer: `🕒 Current Time in Sikkim (IST): **${timeStr}**, ${dateStr}.`,
      sources: [{ title: 'System Real-Time Clock (IST)', topic: 'Live Timestamp' }]
    };
  }

  return null;
}

// POST /api/chat — Real-Time Context-Aware AI Endpoint
router.post('/', async (req, res, next) => {
  try {
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.errors });
    }

    const { question, monastery_slug, history } = parsed.data;
    const qLower = question.toLowerCase().trim();

    // 1. Live Weather Query Check (Only for explicit current weather condition questions)
    const isRainSeasonQuestion = /\b(monsoon|rainy\s*season|barish\s*me\s*(ghum|travel)|barish\s*ke\s*mausam|barish\s*kab\s*hoti)\b/i.test(qLower);
    const isWeatherQuery = !isRainSeasonQuestion && (
      /\b(current\s*weather|live\s*weather|weather\s*today|weather\s*now|temperature|humidity)\b/i.test(qLower) ||
      (/\b(mausam|weather)\b/i.test(qLower) && /\b(kaisa|kitna|aaj|abhi|today|now|live|report)\b/i.test(qLower)) ||
      /^(weather|mausam)\b/i.test(qLower)
    );

    if (isWeatherQuery) {
      let location = 'Gangtok';
      if (qLower.includes('pelling')) location = 'Pelling';
      else if (qLower.includes('namchi')) location = 'Namchi';
      else if (qLower.includes('yuksom')) location = 'Yuksom';
      else if (qLower.includes('rumtek')) location = 'Rumtek';
      else if (qLower.includes('lachung')) location = 'Lachung';
      else if (qLower.includes('lachen')) location = 'Lachen';

      const weatherResult = await fetchRealtimeWeather(location);
      if (weatherResult) {
        return res.json(weatherResult);
      }
    }

    // 2. Pure Conversational Intent Check (Greetings, Identity, Capabilities, Gratitude)
    const conversational = matchPureConversationalIntent(question);
    if (conversational) {
      return res.json(conversational);
    }

    // 3. Contextual RAG & AI Heritage Engine (Express-side RAG + Gemini + Live Web)
    const engineResponse = await answerUserQuery(question, monastery_slug, history);
    if (engineResponse && !engineResponse.isFallback) {
      return res.json(engineResponse);
    }

    // 4. Delegation to AI Microservice (FastAPI / LangChain) if running
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), AI_SERVICE_TIMEOUT_MS);

      const aiResponse = await fetch(`${AI_SERVICE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          monastery_slug,
          history
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (aiResponse.ok) {
        const aiData = await aiResponse.json();
        if (
          aiData.answer &&
          !aiData.answer.toLowerCase().startsWith('regarding your inquiry') &&
          !aiData.answer.includes('सिक्किम की समृद्ध विरासत में 20 प्रमुख')
        ) {
          return res.json(aiData);
        }
      }
    } catch (err) {
      // AI service busy or unreachable; proceed to fallback response
    }

    // 5. Return grounded response
    return res.json(engineResponse);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
