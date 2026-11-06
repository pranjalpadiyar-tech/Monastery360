const express = require('express');
const router = express.Router();
const { z } = require('zod');
const db = require('../db');

const chatSchema = z.object({
  question: z.string().min(2, 'Question is required'),
  monastery_slug: z.string().optional().nullable()
});

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// Live internet search using Wikipedia API & DuckDuckGo
async function searchWebForAnswer(query) {
  try {
    // 1. Search Wikipedia
    const wikiSearchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&utf8=&format=json`;
    const searchRes = await fetch(wikiSearchUrl, { headers: { 'User-Agent': 'Monastery360/1.0 (heritage@monastery360.org)' } });
    if (searchRes.ok) {
      const searchData = await searchRes.json();
      const firstResult = searchData?.query?.search?.[0];
      if (firstResult) {
        // Fetch page summary
        const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(firstResult.title)}`;
        const summaryRes = await fetch(summaryUrl);
        if (summaryRes.ok) {
          const summaryData = await summaryRes.json();
          if (summaryData.extract) {
            return {
              answer: summaryData.extract,
              sources: [
                {
                  title: summaryData.title,
                  url: summaryData.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(summaryData.title)}`,
                  sourceType: "Live Web & Encyclopedia (Wikipedia)"
                }
              ]
            };
          }
        }
      }
    }
  } catch (err) {
    console.error("Web search error:", err.message);
  }
  return null;
}

// Built-in knowledge base for grounded answers matching exact historical data
function generateGroundedAnswer(question, monastery) {
  const q = question.toLowerCase();

  if (monastery) {
    const slug = monastery.slug;
    if (slug === 'rumtek-monastery') {
      if (q.includes('found') || q.includes('who') || q.includes('history') || q.includes('origin') || q.includes('built') || q.includes('kisi')) {
        return {
          answer: "The original Rumtek Gonpa was founded in 1734 AD by the fourth Chhogyal Gyurmed Namgyal and is regarded as one of the major Kagyupa monasteries. The current Dharma Chakra Centre was established in 1962 by the 16th Gyalwa Karmapa Rangjung Rigpe Dorje after King Sir Tashi Namgyal offered 74 acres of land.",
          sources: [{ title: "Rumtek Monastery Records", topic: "Founding and Royal Land Grant", era: "1734, 1966" }]
        };
      }
      if (q.includes('festival') || q.includes('dance') || q.includes('cham') || q.includes('mask') || q.includes('tyohar')) {
        return {
          answer: "Rumtek celebrates three major festivals with sacred mask dances: Saga Dawa (birth anniversary of Lord Buddha), Guru Trungkar Tshechu (birth anniversary of Guru Padmasambhava), and Gutor Chham (held on the eve of Losar/Tibetan New Year).",
          sources: [{ title: "Rumtek Monastery Records", topic: "Festivals & Sacred Cham Dances" }]
        };
      }
      if (q.includes('sect') || q.includes('order') || q.includes('lineage')) {
        return {
          answer: "Rumtek belongs to the Kagyu sect (specifically Karma Kagyu) and serves as the main seat of the Karma Kagyu lineage in exile.",
          sources: [{ title: "Rumtek Monastery Records", topic: "Sect & Lineage" }]
        };
      }
      if (q.includes('time') || q.includes('timing') || q.includes('visit') || q.includes('open') || q.includes('hours') || q.includes('samay')) {
        return {
          answer: `Rumtek Monastery is open for visitors daily from ${monastery.timings} at ${monastery.address}.`,
          sources: [{ title: "Rumtek Monastery Records", topic: "Visitor Information" }]
        };
      }
      if (q.includes('near') || q.includes('attraction') || q.includes('aas paas')) {
        return {
          answer: `Nearby attractions around Rumtek include Jawaharlal Nehru Botanical Garden (1.5 km), Saramsa Garden (14 km), and Shanti Viewpoint (2 km) with vistas of Gangtok.`,
          sources: [{ title: "Rumtek Local Travel Guide", topic: "Nearby Attractions" }]
        };
      }
    } else if (slug === 'enchey-monastery') {
      if (q.includes('found') || q.includes('who') || q.includes('history') || q.includes('built') || q.includes('origin')) {
        return {
          answer: "Enchey Monastery was originally built in 1840 by Lama Druptob Karpo and is one of the most important seats of the Nyingma order. The present structure was constructed during 1909-1910 under the rule of Sidkeong Tulku, Namgyal ruler of Sikkim.",
          sources: [{ title: "Enchey Monastery Records", topic: "Founding & Sidkeong Tulku Reconstruction", era: "1840, 1909-1910" }]
        };
      }
      if (q.includes('festival') || q.includes('dance') || q.includes('cham') || q.includes('mask')) {
        return {
          answer: "Key festivals at Enchey Monastery include: Detor Cham (vibrant mask dance on the 18th-19th day of the 12th lunar month in Jan/Feb), Singhe Chaam (rare sacred lion dance held once every 3 years), and Pang Lhabsol (Aug/Sep, commemorating blood-brotherhood oath with Mount Kanchenjunga as witness).",
          sources: [{ title: "Enchey Monastery Records", topic: "Detor Cham & Pang Lhabsol" }]
        };
      }
    } else if (slug === 'pemayangtse-monastery') {
      if (q.includes('found') || q.includes('who') || q.includes('history') || q.includes('built') || q.includes('origin')) {
        return {
          answer: "Pemayangtse Monastery began as a small shrine called 'Tsangkhang' founded by Lhatsun Chhenpo between 1650-1651 AD. In 1705, it was shifted to the present site and established by Chhogyal Chhagdor Namgyal and Lama Khanchhen Rolpai Dorje in honour of Guru Padmasambhava.",
          sources: [{ title: "Pemayangtse Monastery Records", topic: "Tsangkhang Origin & 1705 Founding" }]
        };
      }
      if (q.includes('artifact') || q.includes('relic') || q.includes('sangtok') || q.includes('zandog')) {
        return {
          answer: "Pemayangtse houses the world-famous Sangtok Palri (Zandog Palri) seven-tiered wooden model depicting the celestial palace of Guru Padmasambhava, carved over five years by the late Dungzin Rinpoche.",
          sources: [{ title: "Pemayangtse Heritage Records", topic: "Sangtok Palri Masterpiece" }]
        };
      }
    } else if (slug === 'tashiding-monastery') {
      return {
        answer: "Tashiding Monastery was founded in 1641 AD by Ngadak Sempa Chempo Phunshok Rigzing on a sacred conical hill blessed by Guru Padmasambhava. It is revered for the holy Bhumchu festival where sacred water is unsealed to divine Sikkim's future, and the Chorten Thongwa Rangdrol stupa.",
        sources: [{ title: "Tashiding Monastery Records", topic: "Bhumchu Festival & Sacred Stupa" }]
      };
    } else if (slug === 'dubdi-monastery') {
      return {
        answer: "Dubdi Monastery, established in 1701 AD by Lhatsun Namkha Jigme during the reign of Chhogyal Phuntsog Namgyal, is the first and oldest monastery in Sikkim. Nestled at 2,100 meters above Yuksom, it is called 'The Hermitage'.",
        sources: [{ title: "Dubdi Monastery Records", topic: "Oldest Monastery in Sikkim" }]
      };
    }

    return {
      answer: `${monastery.name} (${monastery.sect} order, established ${monastery.era}) is located at ${monastery.address}. Visiting hours are ${monastery.timings}. ${monastery.history}`,
      sources: [{ title: monastery.name, topic: "Monastery Chronicle & Heritage Record" }]
    };
  }

  // General Sikkim Buddhism inquiry
  return {
    answer: "Sikkim's sacred Buddhist monasteries span both the Nyingma (Ancient) and Kagyu (Karma Kagyu) orders. Major sanctuaries include Dubdi Monastery (oldest, 1701 AD), Pemayangtse Monastery (1650/1705 AD), Tashiding Monastery (1641 AD, home of the Bhumchu water festival), Rumtek Monastery (1734/1966 AD, main seat of the Karmapa in exile), and Enchey Monastery (1840/1909 AD).",
    sources: [{ title: "Sikkim Monastic Directory", topic: "Living Spiritual Heritage of Sikkim" }]
  };
}

// POST /api/chat — AI query {question, monastery_slug}
router.post('/', async (req, res, next) => {
  try {
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Validation failed', details: parsed.error.errors });
    }

    const { question, monastery_slug } = parsed.data;

    let monastery = null;
    if (monastery_slug) {
      monastery = await db.monastery.findUnique({
        where: { slug: monastery_slug },
        include: { festivals: true, virtualTours: true, archiveItems: true }
      });
    }

    // 1. If asking specific facts about the current monastery, use grounded data
    if (monastery) {
      const grounded = generateGroundedAnswer(question, monastery);
      if (grounded) {
        return res.json(grounded);
      }
    }

    // 2. Try the FastAPI microservice if running
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);

      const response = await fetch(`${AI_SERVICE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, monastery_slug }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        return res.json(data);
      }
    } catch (err) {
      // AI microservice offline/busy; proceed to live web search
    }

    // 3. Perform Live Web Search for general inquiries, travel questions, or specific historical details
    const webResult = await searchWebForAnswer(question);
    if (webResult) {
      return res.json({
        answer: webResult.answer,
        sources: webResult.sources
      });
    }

    // 4. Grounded fallback
    const fallback = generateGroundedAnswer(question, monastery);
    return res.json(fallback);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
