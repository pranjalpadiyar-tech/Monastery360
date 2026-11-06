const express = require('express');
const router = express.Router();
const { z } = require('zod');
const db = require('../db');

const chatSchema = z.object({
  question: z.string().min(2, 'Question is required'),
  monastery_slug: z.string().optional().nullable()
});

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// Built-in knowledge base for grounded fallback answers matching exact historical data
function generateGroundedAnswer(question, monastery) {
  const q = question.toLowerCase();

  if (monastery) {
    const slug = monastery.slug;
    if (slug === 'rumtek-monastery') {
      if (q.includes('found') || q.includes('who') || q.includes('history') || q.includes('origin') || q.includes('built')) {
        return {
          answer: "The original Rumtek Gonpa was founded in 1734 AD by the fourth Chhogyal Gyurmed Namgyal and is regarded as one of the major Kagyupa monasteries. The current Dharma Chakra Centre was established in 1962 by the 16th Gyalwa Karmapa Rangjung Rigpe Dorje after King Sir Tashi Namgyal offered 74 acres of land.",
          sources: [{ monastery: "Rumtek Monastery", topic: "Founding and Royal Land Grant", era: "1734, 1966" }]
        };
      }
      if (q.includes('festival') || q.includes('dance') || q.includes('cham') || q.includes('mask')) {
        return {
          answer: "Rumtek celebrates three major festivals with sacred mask dances: Saga Dawa (birth anniversary of Lord Buddha), Guru Trungkar Tshechu (birth anniversary of Guru Padmasambhava), and Gutor Chham (held on the eve of Losar/Tibetan New Year).",
          sources: [{ monastery: "Rumtek Monastery", topic: "Festivals & Sacred Cham Dances" }]
        };
      }
      if (q.includes('sect') || q.includes('order') || q.includes('lineage')) {
        return {
          answer: "Rumtek belongs to the Kagyu sect (specifically Karma Kagyu) and serves as the main seat of the Karma Kagyu lineage in exile.",
          sources: [{ monastery: "Rumtek Monastery", topic: "Sect & Lineage" }]
        };
      }
      if (q.includes('time') || q.includes('timing') || q.includes('visit') || q.includes('open') || q.includes('hours')) {
        return {
          answer: `Rumtek Monastery is open for visitors daily from ${monastery.timings} at ${monastery.address}.`,
          sources: [{ monastery: "Rumtek Monastery", topic: "Visitor Information" }]
        };
      }
    } else if (slug === 'enchey-monastery') {
      if (q.includes('found') || q.includes('who') || q.includes('history') || q.includes('built') || q.includes('origin')) {
        return {
          answer: "Enchey Monastery was originally built in 1840 by Lama Druptob Karpo and is one of the most important seats of the Nyingma order. The present structure was constructed during 1909-1910 under the rule of Sidkeong Tulku, Namgyal ruler of Sikkim.",
          sources: [{ monastery: "Enchey Monastery", topic: "Founding & Sidkeong Tulku Reconstruction", era: "1840, 1909-1910" }]
        };
      }
      if (q.includes('festival') || q.includes('dance') || q.includes('cham') || q.includes('mask')) {
        return {
          answer: "Key festivals at Enchey Monastery include: Detor Cham (vibrant mask dance on the 18th-19th day of the 12th lunar month in Jan/Feb), Singhe Chaam (rare sacred lion dance held once every 3 years), and Pang Lhabsol (Aug/Sep, commemorating the blood-brotherhood oath between Bhutia and Lepcha communities with Mount Kanchenjunga as witness).",
          sources: [{ monastery: "Enchey Monastery", topic: "Detor Cham & Pang Lhabsol" }]
        };
      }
      if (q.includes('sect') || q.includes('order')) {
        return {
          answer: "Enchey Monastery belongs to the Nyingma order.",
          sources: [{ monastery: "Enchey Monastery", topic: "Monastic Sect" }]
        };
      }
    } else if (slug === 'pemayangtse-monastery') {
      if (q.includes('found') || q.includes('who') || q.includes('history') || q.includes('built') || q.includes('origin')) {
        return {
          answer: "Pemayangtse Monastery began as a small shrine called 'Tsangkhang' founded by Lhatsun Chhenpo between 1650-1651 AD. In 1705, it was shifted to the present site and established as a monastery by Chhogyal Chhagdor Namgyal and Lama Khanchhen Rolpai Dorje (first head lama) in honour of Guru Padmasambhava.",
          sources: [{ monastery: "Pemayangtse Monastery", topic: "Tsangkhang Origin & 1705 Founding", era: "1650-1651, 1705" }]
        };
      }
      if (q.includes('festival') || q.includes('dance') || q.includes('cham') || q.includes('mask')) {
        return {
          answer: "Pemayangtse hosts the sacred Guru Drakmar Chamm festival featuring traditional masked dances embodying Guru Drakmar (wrathful manifestation of Guru Padmasambhava) held annually on the 28th-29th day of the 12th lunar month (Feb), as well as the Leu Dun Bum-Ther Monlam Chenmo (10-day prayer recitation festival).",
          sources: [{ monastery: "Pemayangtse Monastery", topic: "Guru Drakmar Chamm & Monlam Chenmo" }]
        };
      }
      if (q.includes('artifact') || q.includes('relic') || q.includes('thangka') || q.includes('sculpture')) {
        return {
          answer: "Pemayangtse houses rare artifacts, thangka paintings, sacred relics, and the famous Sangtok Palri (Zandog Palri) seven-tiered wooden model depicting the heavenly abode of Guru Padmasambhava.",
          sources: [{ monastery: "Pemayangtse Monastery", topic: "Sacred Relics & Sangtok Palri" }]
        };
      }
    }

    // Generic answer grounded in the specific monastery
    return {
      answer: `${monastery.name} (${monastery.sect} sect, established ${monastery.era}) is located at ${monastery.address}. ${monastery.history}`,
      sources: [{ monastery: monastery.name, topic: "General History & Monastic Record", era: monastery.era }]
    };
  }

  return {
    answer: "Sikkim's sacred monasteries span the Nyingma and Kagyu traditions, including Rumtek Monastery (Karma Kagyu seat in exile), Enchey Monastery (Nyingma hermitage above Gangtok), and Pemayangtse Monastery (premier 17th-century Nyingma monastic centre in West Sikkim).",
    sources: [{ collection: "Monastery360 Sikkim Monasteries Overview" }]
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

    // Try microservice first with timeout
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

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
      // Microservice is either offline or timing out; seamlessly fallback to verified grounded engine
      // console.log("AI microservice not reachable, using local grounded response");
    }

    const grounded = generateGroundedAnswer(question, monastery);
    return res.json(grounded);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
