import os
import sys
import json
import urllib.request
import urllib.parse
from typing import Optional, List, Dict, Any
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()

app = FastAPI(
    title="Monastery360 AI Heritage Service",
    description="Intelligent RAG microservice grounded in historical monastery knowledge and live internet search",
    version="1.2.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Query(BaseModel):
    question: str
    monastery_slug: Optional[str] = None
    history: Optional[List[Dict[str, Any]]] = None

class ChatResponse(BaseModel):
    answer: str
    sources: List[Dict[str, Any]]

# Import comprehensive seeded knowledge documents
from data import MONASTERY_DOCS

def search_grounded_documents(question: str, monastery_slug: Optional[str] = None, top_k: int = 3):
    """
    Context-aware keyword and semantic matching over authentic Sikkim monastery and travel records.
    Supports multi-monastery comparative retrieval and relevance ranking.
    """
    candidates = MONASTERY_DOCS
    q_lower = question.lower()

    # Detect if multiple monasteries are mentioned (e.g. comparative query)
    monasteries_keys = [
        "rumtek", "enchey", "pemayangtse", "tashiding", "dubdi", "sanga choeling",
        "ralang", "phodong", "labrang", "lingdum", "rinchenpong", "tolung", "sinon",
        "kewzing", "lachen", "lachung", "karthok", "phensang", "chawang", "bermoik"
    ]
    mentioned = [k for k in monasteries_keys if k in q_lower]
    is_comparative = len(mentioned) >= 2 or any(w in q_lower for w in ["compare", "difference", "versus", "vs", "antar", "tulna"])

    # If asking about a specific monastery while on a different page, don't restrict to page slug
    if monastery_slug and not is_comparative and len(mentioned) == 0:
        filtered = [d for d in candidates if d.get("monastery_slug") == monastery_slug]
        if filtered:
            candidates = filtered

    stop_words = {
        "what", "is", "the", "a", "an", "and", "or", "in", "of", "to", "for", "with", "on", "at", "by", "from",
        "kya", "hai", "kaisa", "kaisi", "kaise", "kab", "kahan", "kaun", "batao", "karo", "bataiye", "hote", "hota", "mein",
        "monastery", "monasteries", "lama", "sikkim", "buddhist", "buddhism", "who", "tell", "about", "which", "place"
    }
    raw_words = [w.strip('?,.!;:"()[]{}') for w in q_lower.split()]
    q_words = [w for w in raw_words if len(w) > 2 and w not in stop_words]

    scored = []
    for doc in candidates:
        text = doc["text"].lower()
        topic = doc.get("topic", "").lower()
        monastery = (doc.get("monastery") or "").lower()
        keywords = doc.get("keywords", [])

        score = 0
        for kw in keywords:
            if kw in q_lower:
                score += 12

        for w in q_words:
            if w in topic:
                score += 6
            if w in monastery:
                score += 8
            if w in text:
                score += 2

        if monastery_slug and doc.get("monastery_slug") == monastery_slug:
            score += 6

        # Boost founding / history if asked
        if any(term in q_lower for term in ["founder", "founded", "history", "itihas", "kisne", "kab bana"]):
            if "history" in topic or "founder" in topic:
                score += 15

        if score >= 12:
            scored.append((score, doc))

    scored.sort(key=lambda x: x[0], reverse=True)

    # For comparative queries, ensure docs from different monasteries are returned
    if is_comparative and len(mentioned) >= 2:
        selected = []
        seen_monasteries = set()
        for score, doc in scored:
            m_name = doc.get("monastery")
            if m_name not in seen_monasteries:
                selected.append(doc)
                seen_monasteries.add(m_name)
            if len(selected) >= top_k:
                break
        if selected:
            return selected

    return [doc for score, doc in scored[:top_k]]

def fetch_realtime_weather(city: str = "Gangtok"):
    """
    Fetch real-time live weather using openwttr / wttr.in or Open-Meteo API.
    """
    try:
        url = f"https://wttr.in/{urllib.parse.quote(city)}?format=j1"
        req = urllib.request.Request(url, headers={'User-Agent': 'Monastery360/2.0'})
        with urllib.request.urlopen(req, timeout=3) as resp:
            data = json.loads(resp.read().decode('utf-8'))
            current = data.get("current_condition", [{}])[0]
            temp_c = current.get("temp_C", "16")
            desc = current.get("weatherDesc", [{}])[0].get("value", "Clear")
            humidity = current.get("humidity", "70")
            wind = current.get("windspeedKmph", "8")
            return {
                "answer": f"Current Real-Time Weather in {city}, Sikkim: {desc}, {temp_c}°C (Humidity: {humidity}%, Wind: {wind} km/h).",
                "sources": [{
                    "title": f"Real-time Meteorological Feed ({city})",
                    "url": f"https://wttr.in/{urllib.parse.quote(city)}",
                    "topic": "Live Atmospheric Telemetry"
                }]
            }
    except Exception as e:
        print(f"[Weather API Warning]: {e}")
        return None

def search_live_web(query: str):
    """
    Real-time multi-source live internet search using DuckDuckGo and Wikipedia.
    """
    try:
        q_clean = query.lower().replace("?", "").replace("!", "").replace(".", "").strip()
        
        # Specific entity normalizations
        if "prime minister" in q_clean or "pradhan mantri" in q_clean:
            cleaned = "Prime Minister of India"
        elif "gautam buddha" in q_clean or "buddha" in q_clean:
            cleaned = "Gautama Buddha"
        elif "kanchenjunga" in q_clean:
            cleaned = "Kangchenjunga"
        elif "sikkim" in q_clean and ("capital" in q_clean or "rajdhani" in q_clean):
            cleaned = "Gangtok"
        elif "elon musk" in q_clean:
            cleaned = "Elon Musk"
        else:
            fillers = ["who is", "who was", "what is", "where is", "tell me about", "explain", "kaun hai", "kon hai", "kya hai", "kahan hai", "batao", "bataiye"]
            cleaned = q_clean
            for f in fillers:
                cleaned = cleaned.replace(f, " ")
            cleaned = " ".join(cleaned.split())

        # 1. DuckDuckGo Instant Answer API
        try:
            ddg_url = f"https://api.duckduckgo.com/?q={urllib.parse.quote(cleaned)}&format=json&no_html=1&skip_disambig=1"
            req = urllib.request.Request(ddg_url, headers={'User-Agent': 'Monastery360/2.0'})
            with urllib.request.urlopen(req, timeout=3) as resp:
                data = json.loads(resp.read().decode('utf-8'))
                abstract = data.get("AbstractText")
                if abstract and len(abstract) > 25:
                    return {
                        "answer": abstract,
                        "sources": [{
                            "title": data.get("Heading") or cleaned,
                            "url": data.get("AbstractURL") or "https://duckduckgo.com",
                            "topic": "DuckDuckGo Live Knowledge"
                        }]
                    }
        except Exception:
            pass

        # 2. Wikipedia Search & Full Extract API
        search_url = f"https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(cleaned)}&utf8=&format=json"
        req = urllib.request.Request(
            search_url, 
            headers={'User-Agent': 'Monastery360Heritage/2.0 (contact@monastery360.org)'}
        )
        with urllib.request.urlopen(req, timeout=4) as response:
            data = json.loads(response.read().decode('utf-8'))
            search_results = data.get("query", {}).get("search", [])
            if search_results:
                best_title = search_results[0].get("title")
                lower_cleaned = cleaned.lower()
                for r in search_results:
                    t = r.get("title", "").lower()
                    if t == lower_cleaned:
                        best_title = r.get("title")
                        break
                    if lower_cleaned in t and "district" not in t and "list of" not in t:
                        best_title = r.get("title")
                        break

                ext_url = f"https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&titles={urllib.parse.quote(best_title)}&format=json"
                ext_req = urllib.request.Request(
                    ext_url,
                    headers={'User-Agent': 'Monastery360Heritage/2.0 (contact@monastery360.org)'}
                )
                with urllib.request.urlopen(ext_req, timeout=4) as ext_res:
                    ext_data = json.loads(ext_res.read().decode('utf-8'))
                    pages = ext_data.get("query", {}).get("pages", {})
                    if pages:
                        first_page = list(pages.values())[0]
                        extract = first_page.get("extract")
                        if extract and len(extract) > 30:
                            page_url = f"https://en.wikipedia.org/wiki/{urllib.parse.quote(best_title.replace(' ', '_'))}"
                            return {
                                "answer": extract.strip(),
                                "sources": [{
                                    "title": f"Live Knowledge: {best_title}",
                                    "url": page_url,
                                    "topic": "Real-Time Web Intelligence"
                                }]
                            }
    except Exception as e:
        print(f"[Web Search Warning]: {e}")

    return None

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "monastery360-ai-service",
        "documents_indexed": len(MONASTERY_DOCS)
    }

@app.get("/ml/clusters")
def get_ml_clusters(k: int = 3):
    from ml_analytics import compute_sklearn_clusters
    return compute_sklearn_clusters(k=k)

@app.post("/chat", response_model=ChatResponse)
async def chat(query: Query):
    question = query.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    q_lower = question.lower().strip()

    # 0. Conversational: Capabilities ("tum kya kar sakte ho", "what can you do")
    is_capabilities = any(phrase in q_lower for phrase in [
        'tum kya kar sakte ho', 'tum kya kr skte ho', 'kya kar sakte ho', 'kya kr skte ho',
        'kya kar sakte', 'kya kr skte', 'what can you do', 'what do you do', 'how can you help',
        'capabilities', 'features', 'help me', 'madad karo', 'madad chahiye', 'kya kaam karte ho'
    ])
    if is_capabilities:
        is_hindi = any(w in q_lower for w in ['tum', 'kya', 'ho', 'kaun', 'karo', 'madad', 'apna', 'skte', 'sakte'])
        if is_hindi:
            return {
                "answer": (
                    "Tashi Delek! 🙏 Main Monastery360 ka Dedicated AI Heritage Guide hoon — "
                    "Sikkim ke pavitra Buddhist monasteries aur digital cultural preservation ke liye design kiya gaya hoon.\n\n"
                    "Main aapki in cheezon me madad kar sakta hoon:\n\n"
                    "🏛️ 1. Monasteries ki Puri Jankari:\n"
                    "• Sikkim ke 10+ monasteries (Dubdi 1701 AD, Tashiding 1641 AD, Pemayangtse 1705 AD, Rumtek 1734/1966 AD, Enchey 1840 AD, Sanga Choeling, Ralang, Phodong, Labrang, Lingdum) ka itihas aur lineages.\n\n"
                    "🎭 2. Sacred Cham Mask Dances & Festivals:\n"
                    "• Bhumchu holy water festival, Saga Dawa, Pang Lhabsol (Kanchenjunga worship), Detor Cham, aur Losar.\n\n"
                    "🌤️ 3. Real-Time Mountain Weather (Live API):\n"
                    "• Gangtok, Pelling, Yuksom, Namchi, aur Mangan ka live weather aur travel advisory.\n\n"
                    "🗺️ 4. Pilgrimage Circuits & Travel Routes:\n"
                    "• Western Circuit, East Trail, North Corridor, airport (Bagdogra/Pakyong), railway (NJP), aur road routes.\n\n"
                    "📜 5. Digital Sacred Archives:\n"
                    "• 7-tiered Sangtok Palri wooden palace, ancient manuscripts, aur Wikimedia Commons historical photos.\n\n"
                    "🌐 6. Real-Time Internet Search:\n"
                    "• Sikkim ya Buddhism se juda koi bhi naya sawaal ho, main live web se direct answer khoj kar batata hoon!\n\n"
                    "Aap mujhse Hindi, English, ya Nepali me kuch bhi puch sakte hain!"
                ),
                "sources": [{"title": "Monastery360 AI Capabilities", "topic": "System Capabilities & Guide"}]
            }
        else:
            return {
                "answer": (
                    "Tashi Delek! 🙏 I am the Monastery360 AI Heritage & Travel Guide, "
                    "dedicated to Sikkim's sacred Buddhist monasteries and digital preservation.\n\n"
                    "Here is what I can do for you:\n"
                    "1. 🏛️ Complete Monastery Chronicles: Founding eras, royal land grants, and lineages for 10+ monasteries.\n"
                    "2. 🎭 Sacred Cham Dances & Festivals: Bhumchu water prophecy, Saga Dawa, Pang Lhabsol, Detor Cham, and Losar.\n"
                    "3. 🌤️ Real-Time Himalayan Weather: Live weather telemetry for Gangtok, Pelling, Yuksom, Namchi, and Mangan.\n"
                    "4. 🗺️ Pilgrimage Circuits: Western Sacred Circuit (88 km), East Royal Trail, travel routes, and nearest transport.\n"
                    "5. 📜 Digital Archives: Sangtok Palri wooden palace, woodblock xylographs, and open photo datasets.\n"
                    "6. 🌐 Live Real-Time Web Intelligence: Search live encyclopedia records for any Himalayan question.\n\n"
                    "Feel free to ask me anything in English, हिन्दी, or नेपाली!"
                ),
                "sources": [{"title": "Monastery360 AI Capabilities", "topic": "System Capabilities & Guide"}]
            }

    # 0.1 Conversational: Identity ("who are you", "tum kaun ho")
    is_identity = any(phrase in q_lower for phrase in [
        'who are you', 'tum kaun ho', 'aap kaun ho', 'apna parichay', 'introduce yourself', 'tumhara naam kya hai'
    ])
    if is_identity:
        return {
            "answer": "Tashi Delek! 🙏 Main Monastery360 ka AI Heritage Assistant hoon. Mera uddeshya Sikkim ke centuries-old monasteries ke digital sanrakshan aur tourism ko promote karna hai. Main aapko monasteries ka itihas, 360° virtual tours, real-time weather, pilgrimage routes, aur festivals ki authentic jankari deta hoon.",
            "sources": [{"title": "Monastery360 Identity", "topic": "Platform Purpose"}]
        }

    # 0.2 Conversational: Greetings
    clean_q = q_lower.replace("?", "").replace("!", "").replace(".", "").strip()
    if clean_q in ['hello', 'hi', 'hey', 'namaste', 'tashi delek', 'pranam', 'good morning']:
        return {
            "answer": "Tashi Delek! 🙏 Welcome to Monastery360! Main Sikkim ke sacred monasteries ka AI Heritage Guide hoon. Main aapki yatra, monastery history, live weather, ya kisi festival ke baare me kya madad kar sakta hoon? Aap mujhse kuch bhi puch sakte hain!",
            "sources": [{"title": "Monastery360 Welcome Guide", "topic": "Interactive Greeting"}]
        }

    # 1. Real-time Weather trigger (avoid matching 'train')
    is_weather = any(k in q_lower for k in ["weather", "mausam", "temperature", "barish"]) or ("rain" in q_lower and "train" not in q_lower)
    if is_weather:
        city = "Gangtok"
        if "pelling" in q_lower:
            city = "Pelling"
        elif "namchi" in q_lower:
            city = "Namchi"
        elif "yuksom" in q_lower:
            city = "Yuksom"
        weather_res = fetch_realtime_weather(city)
        if weather_res:
            return weather_res

    # 2. Check Master Knowledge (State Symbols, 1975 Accession, Districts, Chogyal, Bhumchu, Lakes)
    is_hi = any(w in q_lower for w in ['kya', 'hai', 'hain', 'kaise', 'kab', 'kahan', 'kisne', 'kitne', 'rajya', 'rajkiya'])

    # State Symbols
    if any(k in q_lower for k in ['state animal', 'rajya pashu', 'rajkiya pashu', 'state bird', 'rajya pakshi', 'state flower', 'rajya phool', 'state tree', 'state fish']):
        return {
            "answer": (
                "🌿 सिक्किम के आधिकारिक राजकीय प्रतीक (State Symbols of Sikkim):\n\n"
                "🐾 राजकीय पशु (State Animal): लाल पांडा (Red Panda - Ailurus fulgens)।\n"
                "🕊️ राजकीय पक्षी (State Bird): चिलिम / ब्लड तीतर (Blood Pheasant - Ithaginis cruentus)।\n"
                "🌸 राजकीय पुष्प (State Flower): नोबल ऑर्किड (Noble Dendrobium / Dendrobium nobile)।\n"
                "🌲 राजकीय वृक्ष (State Tree): स्नो रोडोडेंड्रोन (Rhododendron niveum / सफेद बुरांश)।\n"
                "🐟 राजकीय मछली (State Fish): कतली / कॉपर महसीर (Copper Mahseer - Neolissochilus hexagonolepis)।"
                if is_hi else
                "🌿 Official State Symbols of Sikkim:\n\n"
                "🐾 State Animal: Red Panda (Ailurus fulgens).\n"
                "🕊️ State Bird: Blood Pheasant (Ithaginis cruentus).\n"
                "🌸 State Flower: Noble Orchid (Dendrobium nobile).\n"
                "🌲 State Tree: Rhododendron niveum.\n"
                "🐟 State Fish: Copper Mahseer / Katley (Neolissochilus hexagonolepis)."
            ),
            "sources": [{"title": "Official State Symbols of Sikkim", "topic": "State Symbols"}]
        }

    # 1975 Accession into India
    if any(k in q_lower for k in ['bharat ka hissa', 'join india', 'accession', '1975', '36th amendment', 'kab bana bharat', 'kab mila india']):
        return {
            "answer": (
                "🇮🇳 सिक्किम का भारत में विलय और राज्य का दर्जा (Integration into India):\n\n"
                "• तिथि: 16 मई 1975 को सिक्किम आधिकारिक रूप से भारतीय संघ का 22वां राज्य बना।\n"
                "• संविधान संशोधन: भारतीय संसद द्वारा 36वें संविधान संशोधन अधिनियम (36th Constitutional Amendment Act, 1975) के तहत पूर्ण राज्य का दर्जा मिला।\n"
                "• पृष्ठभूमि: 1642 से लेकर 1975 तक नामग्याल राजवंश के चोग्याल का शासन था। 1975 में जनता ने जनमत संग्रह (Referendum) में 97.5% बहुमत से भारत में विलय का निर्णय लिया।"
                if is_hi else
                "🇮🇳 Sikkim's Accession to India (16 May 1975):\n\n"
                "• Date: On 16 May 1975, Sikkim formally became the 22nd state of the Republic of India.\n"
                "• Constitutional Status: Enacted through the 36th Constitutional Amendment Act of 1975.\n"
                "• Background: Monarchy abolished via a 97.5% historic referendum vote following 333 years of Namgyal Dynasty rule."
            ),
            "sources": [{"title": "Sikkim Accession & Constitutional History", "topic": "History 1975"}]
        }

    # Districts of Sikkim
    if any(k in q_lower for k in ['kitne jile', 'districts of sikkim', 'how many districts', 'jila', 'zilla']):
        return {
            "answer": (
                "🗺️ सिक्किम के 6 जिले (Districts of Sikkim):\n\n"
                "दिसंबर 2021 के आधिकारिक पुनर्गठन के बाद सिक्किम में 6 जिले हैं:\n"
                "1. गंगटोक जिला (Gangtok): राजधानी और प्रशासनिक केंद्र।\n"
                "2. मंगन जिला (Mangan): उत्तर सिक्किम, क्षेत्रफल में सबसे बड़ा जिला (गुरुडोंगमार झील, युमथांग)।\n"
                "3. नामची जिला (Namchi): दक्षिण सिक्किम, चार धाम और रवंगला बुद्ध पार्क।\n"
                "4. ग्यालशिंग जिला (Gyalshing): पश्चिम सिक्किम, ऐतिहासिक युक्सोम, पेमायांगत्से, ताशीदिंग।\n"
                "5. पाकयोंग जिला (Pakyong): हवाई अड्डा और सिल्क रूट।\n"
                "6. सोरेंग जिला (Soreng): नवगठित कृषि और ईको-टूरिज्म जिला।"
                if is_hi else
                "🗺️ Districts of Sikkim:\n\n"
                "Following the December 2021 reorganization, Sikkim comprises 6 districts:\n"
                "1. Gangtok District (Capital & central hub)\n"
                "2. Mangan District (North Sikkim, largest by area, Gurudongmar Lake)\n"
                "3. Namchi District (South Sikkim, Char Dham & Buddha Park)\n"
                "4. Gyalshing District (West Sikkim, Dubdi, Pemayangtse, Tashiding)\n"
                "5. Pakyong District (Pakyong Airport)\n"
                "6. Soreng District (Eco-tourism and scenic hill valleys)"
            ),
            "sources": [{"title": "Districts of Sikkim", "topic": "Administrative Geography"}]
        }

    # Chogyal Monarchy
    if any(k in q_lower for k in ['chogyal', 'namgyal dynasty', 'pehla chogyal', 'first king', 'king of sikkim', 'phuntsog namgyal']):
        return {
            "answer": (
                "👑 चोग्याल और नामग्याल राजवंश (The Chogyals of Sikkim):\n\n"
                "• चोग्याल का अर्थ: 'धर्मराज' (Dharma King)।\n"
                "• प्रथम चोग्याल: फुंतसोग नामग्याल (Phuntsog Namgyal)। 1642 ईस्वी में युक्सोम के नोरबुगांग में तीन महान लामाओं द्वारा राज्याभिषेक किया गया था।\n"
                "• शासन काल: 1642 से 1975 तक 333 वर्षों तक 12 चोग्यालों का शासन रहा।\n"
                "• अंतिम चोग्याल: पाल्डेन थोंदुप नामग्याल (12वें चोग्याल, 1963-1975)।"
                if is_hi else
                "👑 The Chogyals of Sikkim (1642–1975):\n\n"
                "• Meaning: 'Dharma King'.\n"
                "• First King: Phuntsog Namgyal was consecrated in 1642 AD at Norbugang, Yuksom, by three pioneer Tibetan lamas.\n"
                "• Dynasty: Ruled continuously for 333 years across 12 Chogyals until 1975.\n"
                "• Final King: Palden Thondup Namgyal (12th Chogyal)."
            ),
            "sources": [{"title": "Namgyal Dynasty & Chogyal Monarchy", "topic": "Monarchy History"}]
        }

    # 2. Check grounded documents with positive relevance
    retrieved_docs = search_grounded_documents(question, query.monastery_slug, top_k=2)

    # 2.1 Deep Domain Intent Resolution (Philosophy, Photography, Dress Code, Permits, Transport, Safety, Food)
    if any(p in q_lower for p in ['four noble truths', 'char aarya satya', 'aarya satya', 'eightfold path', 'ashtangik', 'meditation', 'dhyan']):
        is_hi = any(w in q_lower for w in ['kya', 'hai', 'hain', 'kaise', 'char', 'satya'])
        return {
            "answer": (
                "☸️ बौद्ध दर्शन: चार आर्य सत्य और अष्टांगिक मार्ग:\n\n"
                "🌟 चार आर्य सत्य (Four Noble Truths):\n"
                "1. दुःख (Dukkha): संसार में जन्म, रोग और परिवर्तन में दुःख समाहित है।\n"
                "2. दुःख समुदय (Samudaya): दुःख का मूल कारण तृष्णा (इच्छा) और आसक्ति है।\n"
                "3. दुःख निरोध (Nirodha): तृष्णा की समाप्ति से दुःख से पूर्ण मुक्ति (निर्वाण) संभव है।\n"
                "4. दुःख निरोध मार्ग (Magga): दुःख मुक्ति का मार्ग 'आर्य अष्टांगिक मार्ग' है।\n\n"
                "🌿 आर्य अष्टांगिक मार्ग: सम्यक दृष्टि, सम्यक संकल्प, सम्यक वाक, सम्यक कर्म, सम्यक आजीव, सम्यक व्यायाम, सम्यक स्मृति, सम्यक समाधि।"
                if is_hi else
                "☸️ Buddhist Philosophy: The Four Noble Truths & Eightfold Path:\n\n"
                "1. Dukkha (Suffering): Unsatisfactoriness is inherent in conditioned existence.\n"
                "2. Samudaya (Origin): Craving and attachment are the root causes.\n"
                "3. Nirodha (Cessation): Liberation (Nirvana) is attainable by relinquishing craving.\n"
                "4. Magga (The Path): The Noble Eightfold Path leads to liberation."
            ),
            "sources": [{"title": "Vajrayana Dharma Canon", "topic": "Buddhist Philosophy"}]
        }

    if any(p in q_lower for p in ['photo', 'photography', 'camera', 'drone', 'video']):
        is_hi = any(w in q_lower for w in ['kya', 'hai', 'sakte', 'le', 'khich', 'milti'])
        return {
            "answer": (
                "📷 सिक्किम के बौद्ध मठों में फोटोग्राफी और ड्रोन के नियम:\n\n"
                "• बाहरी प्रांगण (Outer Courtyards): आप मठ के बाहरी परिसर, प्रार्थना चक्रों, और वास्तुकला की तस्वीरें आराम से ले सकते हैं।\n"
                "• गर्भगृह / मुख्य प्रार्थना कक्ष (Inner Sanctum): मूर्तियों, प्राचीन थंग्का (Thangkas) और ध्यानमग्न लामाओं की फोटोग्राफी सख्त वर्जित है। अनुमति होने पर कभी भी फ्लैश (Flash) का उपयोग न करें।\n"
                "• लामाओं की तस्वीरें: किसी भी भिक्षु की तस्वीर लेने से पहले हाथ जोड़कर 'Tashi Delek' कहें और विनम्रतापूर्वक अनुमति लें।\n"
                "• 🚁 ड्रोन नियम (Drones): सिक्किम सीमावर्ती राज्य है। मठों और पर्यटन क्षेत्रों के ऊपर बिना रक्षा मंत्रालय/सिक्किम पुलिस की अनुमति के ड्रोन उड़ाना पूर्णतः प्रतिबंधित है।"
                if is_hi else
                "📷 Photography & Drone Rules in Sikkim Monasteries:\n\n"
                "• Courtyards: Exterior architecture, prayer wheels, and mountain vistas can be freely photographed.\n"
                "• Inner Sanctum: Photography of main deities, sacred thangkas, and meditation halls is strictly prohibited. Never use flash.\n"
                "• Respecting Monks: Always greet with 'Tashi Delek' and ask politely before capturing portraits.\n"
                "• 🚁 Drones: Flying drones over monasteries or sacred hills is strictly prohibited without prior defense clearance."
            ),
            "sources": [{"title": "Monastic Heritage Protocol", "topic": "Photography Guidelines"}]
        }

    if any(p in q_lower for p in ['dress code', 'kapde', 'pehanna', 'rules', 'niyam', 'shoes', 'joote']):
        is_hi = any(w in q_lower for w in ['kya', 'hai', 'chahiye', 'kaise', 'pehne'])
        return {
            "answer": (
                "👕 मठ यात्रा के लिए ड्रेस कोड और पवित्र शिष्टाचार:\n\n"
                "1. शालीन वस्त्र: कंधे और घुटने ढके होने चाहिए। शॉर्ट्स या अत्यधिक तंग कपड़ों से बचें।\n"
                "2. जूते उतारें: मुख्य प्रार्थना कक्ष में प्रवेश से पहले जूते बाहर उतारना अनिवार्य है।\n"
                "3. परिक्रमा (Clockwise / Kora): मठों और स्तूपों की परिक्रमा हमेशा घड़ी की दिशा में करें।\n"
                "4. प्रार्थना चक्र (Prayer Wheels): चक्रों को हमेशा बाएं से दाएं (घड़ी की दिशा) घुमाएं।\n"
                "5. मौन और शांति: गर्भगृह में फोन साइलेंट रखें और मूर्तियों की ओर पैर न फैलाएं।"
                if is_hi else
                "👕 Dress Code & Sanctum Etiquette:\n\n"
                "1. Modest Attire: Ensure shoulders and knees are covered.\n"
                "2. Footwear: Remove shoes before entering any shrine hall.\n"
                "3. Kora: Walk clockwise around all monasteries and stupas.\n"
                "4. Prayer Wheels: Spin clockwise with a reverent mindset.\n"
                "5. Decorum: Maintain quietude and keep phones on silent mode."
            ),
            "sources": [{"title": "Monastic Heritage Protocol", "topic": "Dress Code & Etiquette"}]
        }

    if any(p in q_lower for p in ['snow', 'snowfall', 'barf', 'best time', 'kab jana', 'season']):
        is_hi = any(w in q_lower for w in ['kya', 'hai', 'kab', 'hoti', 'hota', 'mausam'])
        return {
            "answer": (
                "📅 सिक्किम जाने का सबसे अच्छा समय और बर्फबारी (Best Time & Snowfall):\n\n"
                "🌸 वसंत (मार्च-मई): रोडोडेंड्रोन और आर्किड के खिले हुए फूल, सुहावना तापमान (12°C - 20°C)।\n"
                "☀️ शरद ऋतु (अक्टूबर-दिसंबर): कंचनजंगा के क्रिस्टल क्लियर दृश्य, ट्रैकिंग के लिए सर्वोत्तम।\n"
                "❄️ बर्फबारी (जनवरी-फरवरी): उत्तर सिक्किम (लाचुंग, युमथांग) और त्सोमगो झील/नाथू ला में भारी बर्फबारी होती है।\n"
                "⚠️ मानसून (जुलाई-अगस्त): भूस्खलन के कारण यात्रा से बचें।"
                if is_hi else
                "📅 Best Season & Snowfall in Sikkim:\n\n"
                "🌸 Spring (March–May): Rhododendron blooms and comfortable weather (12°C – 20°C).\n"
                "☀️ Autumn (October–December): Crystal clear mountain skies offering panoramic Kanchenjunga vistas.\n"
                "❄️ Winter Snowfall (January–February): Heavy snow blankets North Sikkim (Lachung, Yumthang) and Tsomgo Lake.\n"
                "⚠️ Monsoon (July–August): Heavy mountain rains; travel not recommended."
            ),
            "sources": [{"title": "Sikkim Tourism Calendar", "topic": "Seasons & Snowfall"}]
        }

    if any(p in q_lower for p in ['permit', 'ilp', 'pap', 'inner line']):
        is_hi = any(w in q_lower for w in ['kya', 'hai', 'chahiye', 'kaise', 'lagta'])
        return {
            "answer": (
                "📑 सिक्किम यात्रा के लिए आवश्यक परमिट:\n\n"
                "🇮🇳 भारतीय नागरिक: सामान्य सिक्किम (गंगटोक, पेलिंग, युक्सोम) के लिए किसी परमिट की आवश्यकता नहीं। नाथू ला दर्रा, त्सोमगो और उत्तर सिक्किम के लिए Protected Area Permit (PAP) अनिवार्य है जो गंगटोक में आईडी और 2 फोटो से आसानी से बन जाता है।\n"
                "🌍 विदेशी नागरिक: सिक्किम प्रवेश के लिए 30-दिवसीय Inner Line Permit (ILP) अनिवार्य है जो बागडोगरा एयरपोर्ट या रंगपो चेकपोस्ट पर निःशुल्क तुरंत मिलता है।"
                if is_hi else
                "📑 Permits Guide:\n\n"
                "🇮🇳 Indian Citizens: No permit needed for Gangtok/Pelling/Yuksom. Protected Area Permit (PAP) required for Nathu La, Tsomgo Lake, and North Sikkim.\n"
                "🌍 Foreign Nationals: Require an Inner Line Permit (ILP), obtainable free of charge on arrival at Rangpo/Bagdogra."
            ),
            "sources": [{"title": "Sikkim Travel Regulations", "topic": "Permits"}]
        }

    if any(p in q_lower for p in ['how to reach', 'kaise pahunche', 'kaise jaye', 'airport', 'railway', 'njp', 'bagdogra']):
        is_hi = any(w in q_lower for w in ['kya', 'hai', 'kaise', 'jaye', 'pahunche'])
        return {
            "answer": (
                "🚗 सिक्किम कैसे पहुँचें:\n\n"
                "✈️ हवाई मार्ग: बागडोगरा एयरपोर्ट (IXB, सिलिगुड़ी, 124 किमी) और पाक्योंग एयरपोर्ट (PYG, गंगटोक से 30 किमी)।\n"
                "🚆 रेल मार्ग: न्यू जलपाईगुड़ी (NJP) या सिलिगुड़ी जंक्शन निकटतम प्रमुख रेलवे स्टेशन हैं।\n"
                "🚕 सड़क मार्ग: NJP/बागडोगरा से गंगटोक के लिए शेयर्ड सूमो (₹350-₹500) या प्राइवेट टैक्सी (₹3,500-₹4,500) उपलब्ध हैं। NH-10 मार्ग तीस्ता नदी के साथ चलता है।"
                if is_hi else
                "🚗 How to Reach Sikkim:\n\n"
                "✈️ Flights: Bagdogra Airport (IXB, 124 km from Gangtok) or Pakyong Airport (PYG, 30 km).\n"
                "🚆 Trains: New Jalpaiguri (NJP) is the primary connecting railhead (120 km).\n"
                "🚕 Roads: Shared Sumo cabs (₹350–₹500) or private taxis (₹3,500–₹4,500) traverse scenic highway NH-10."
            ),
            "sources": [{"title": "Sikkim Route Atlas", "topic": "Transportation"}]
        }

    if any(p in q_lower for p in ['safe', 'safety', 'solo', 'akele', 'ladki']):
        is_hi = any(w in q_lower for w in ['kya', 'hai', 'surakshit', 'safe', 'akele'])
        return {
            "answer": (
                "🛡️ क्या सिक्किम सोलो और महिला यात्रियों के लिए सुरक्षित है?\n\n"
                "हाँ, बिल्कुल! सिक्किम भारत के सबसे सुरक्षित और अपराध-मुक्त राज्यों में से एक है।\n"
                "यहाँ महिलाओं को विशेष सम्मान प्राप्त है। सोलो बैगपैकर्स बेझिझक गंगटोक, पेलिंग और युक्सोम में घूम सकते हैं। स्थानीय लोग शांतिप्रिय और अत्यधिक मददगार हैं।"
                if is_hi else
                "🛡️ Safety & Solo Travel in Sikkim:\n\n"
                "Yes, absolutely! Sikkim is consistently ranked among India's safest and most peaceful states with high respect for female and solo travelers."
            ),
            "sources": [{"title": "Sikkim Tourism Safety", "topic": "Safety"}]
        }

    gemini_key = os.getenv("GEMINI_KEY") or os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if gemini_key and gemini_key.strip() != "" and gemini_key != "your_gemini_api_key_here":
        try:
            from langchain_google_genai import ChatGoogleGenerativeAI
            from langchain.schema import HumanMessage

            llm = ChatGoogleGenerativeAI(
                model="gemini-1.5-flash",
                google_api_key=gemini_key.strip(),
                temperature=0.2
            )

            history_str = ""
            if query.history:
                for h in query.history[-6:]:
                    r = "Assistant" if h.get("role") == "assistant" else "User"
                    history_str += f"{r}: {h.get('content')}\n"

            context_str = "\n\n".join([f"[{d.get('monastery')} - {d.get('topic')}]: {d.get('text')}" for d in retrieved_docs]) if retrieved_docs else "General Sikkim Monasteries & Heritage Knowledge"
            prompt = (
                f"You are the real-time AI Heritage Specialist for Monastery360, dedicated to Sikkim's sacred Buddhist monasteries, culture, geography, and responsible travel.\n"
                f"Answer the user's specific question directly, concisely, and politely in the language they used (English, Hindi, Nepali, or Hinglish).\n"
                f"If the user asks for a comparison between monasteries, compare their founding dates, sects, and key features side-by-side using clear bullet points.\n"
                f"Do NOT invent facts, dates, or prices not present in the context.\n"
                f"{f'[Recent History]:\n{history_str}\n' if history_str else ''}"
                f"[Grounded Facts]:\n{context_str}\n\n"
                f"Question: {question}\n"
                f"Answer:"
            )

            response = llm.invoke([HumanMessage(content=prompt)])
            sources = [
                {
                    "monastery": d.get("monastery"),
                    "monastery_slug": d.get("monastery_slug"),
                    "topic": d.get("topic"),
                    "sect": d.get("sect")
                }
                for d in retrieved_docs
            ] if retrieved_docs else [{"title": "Monastery360 Heritage Intelligence", "topic": "Real-Time AI Response"}]
            return {"answer": response.content, "sources": sources}
        except Exception as e:
            print(f"[AI Service Warning] Gemini error: {e}")

    # If we have relevant grounded documents
    if retrieved_docs:
        # Check if comparative
        if len(retrieved_docs) >= 2 and any(w in q_lower for w in ["compare", "difference", "versus", "vs", "antar"]):
            m1 = retrieved_docs[0]
            m2 = retrieved_docs[1]
            return {
                "answer": (
                    f"⚖️ Comparison between {m1.get('monastery')} and {m2.get('monastery')}:\n\n"
                    f"• {m1.get('monastery')} ({m1.get('sect', 'Nyingma')}, {m1.get('era', 'Historic')}): {m1.get('text')}\n\n"
                    f"• {m2.get('monastery')} ({m2.get('sect', 'Kagyu')}, {m2.get('era', 'Historic')}): {m2.get('text')}"
                ),
                "sources": [
                    {"monastery": m1.get("monastery"), "topic": m1.get("topic")},
                    {"monastery": m2.get("monastery"), "topic": m2.get("topic")}
                ]
            }

        top_doc = retrieved_docs[0]
        sources = [
            {
                "monastery": d.get("monastery"),
                "monastery_slug": d.get("monastery_slug"),
                "topic": d.get("topic"),
                "sect": d.get("sect"),
                "era": d.get("era")
            }
            for d in retrieved_docs
        ]
        return {
            "answer": f"📌 **{top_doc.get('monastery')} ({top_doc.get('topic')})**:\n\n{top_doc['text']}",
            "sources": sources
        }

    # 3. Live Web Search fallback
    web_res = search_live_web(question)
    if web_res:
        return web_res

    # Query-specific fallback
    is_hindi = any(w in q_lower for w in ['kya', 'hai', 'kahan', 'kaise', 'batao', 'kisne', 'bana', 'kab', 'kitna', 'kon', 'lagta', 'sakte', 'tum'])
    if is_hindi:
        return {
            "answer": f"आपके प्रश्न '{question}' के संबंध में प्रमाणित अभिलेखीय जानकारी नहीं मिली। आप सिक्किम के 20 ऐतिहासिक बौद्ध मठों, पवित्र उत्सवों, मौसम, या यात्रा मार्गों के बारे में पूछ सकते हैं!",
            "sources": [{"title": "Monastery360 Digital Heritage Platform", "topic": "Verified Heritage Directory"}]
        }

    return {
        "answer": f"I could not find verified historical records specifically for '{question}'. You can ask about Sikkim's 20 heritage monasteries, sacred festivals, high-altitude permits, or live mountain weather!",
        "sources": [{"title": "Monastery360 Digital Heritage Platform", "topic": "Verified Heritage Directory"}]
    }

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    should_reload = os.getenv("RELOAD", "false").lower() in ("true", "1")
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=should_reload)
