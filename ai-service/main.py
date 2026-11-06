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

class ChatResponse(BaseModel):
    answer: str
    sources: List[Dict[str, Any]]

# Import comprehensive seeded knowledge documents
from data import MONASTERY_DOCS

def search_grounded_documents(question: str, monastery_slug: Optional[str] = None, top_k: int = 2):
    """
    Intelligent keyword and semantic matching over authentic Sikkim monastery and travel records.
    Requires confident relevance score (threshold >= 8) to prevent false positives on general queries.
    """
    candidates = MONASTERY_DOCS
    if monastery_slug:
        filtered = [d for d in candidates if d.get("monastery_slug") == monastery_slug]
        if filtered:
            candidates = filtered

    q_lower = question.lower()
    # Normalize stop words and domain-wide background words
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
                score += 10

        for w in q_words:
            if w in topic:
                score += 5
            if w in monastery:
                score += 6
            if w in text:
                score += 1

        if monastery_slug and doc.get("monastery_slug") == monastery_slug:
            score += 10

        if score >= 8:
            scored.append((score, doc))

    scored.sort(key=lambda x: x[0], reverse=True)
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
    Real-time Wikipedia & encyclopedia live internet search.
    """
    try:
        cleaned = query.replace("?", "").replace("!", "").strip()
        search_url = f"https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch={urllib.parse.quote(cleaned)}&utf8=&format=json"
        
        req = urllib.request.Request(
            search_url, 
            headers={'User-Agent': 'Monastery360Heritage/2.0 (contact@monastery360.org)'}
        )
        with urllib.request.urlopen(req, timeout=4) as response:
            data = json.loads(response.read().decode('utf-8'))
            search_results = data.get("query", {}).get("search", [])
            if search_results:
                top_title = search_results[0].get("title")
                summary_url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{urllib.parse.quote(top_title)}"
                summary_req = urllib.request.Request(
                    summary_url,
                    headers={'User-Agent': 'Monastery360Heritage/2.0 (contact@monastery360.org)'}
                )
                with urllib.request.urlopen(summary_req, timeout=4) as sum_res:
                    sum_data = json.loads(sum_res.read().decode('utf-8'))
                    extract = sum_data.get("extract")
                    if extract:
                        page_url = sum_data.get("content_urls", {}).get("desktop", {}).get("page", f"https://en.wikipedia.org/wiki/{urllib.parse.quote(top_title)}")
                        return {
                            "answer": extract,
                            "sources": [{
                                "title": f"Live Web Knowledge: {top_title}",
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

@app.post("/chat", response_model=ChatResponse)
async def chat(query: Query):
    question = query.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    q_lower = question.lower()

    # 1. Real-time Weather trigger
    if any(k in q_lower for k in ["weather", "mausam", "temperature", "temp", "barish", "rain"]):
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

    # 2. Check grounded documents with positive relevance
    retrieved_docs = search_grounded_documents(question, query.monastery_slug, top_k=2)

    gemini_key = os.getenv("GEMINI_KEY") or os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if gemini_key and gemini_key != "your_gemini_api_key_here":
        try:
            from langchain_google_genai import ChatGoogleGenerativeAI
            from langchain.schema import HumanMessage

            llm = ChatGoogleGenerativeAI(
                model="gemini-1.5-flash",
                google_api_key=gemini_key,
                temperature=0.2
            )

            context_str = "\n\n".join([f"[{d.get('monastery')} - {d.get('topic')}]: {d.get('text')}" for d in retrieved_docs]) if retrieved_docs else "General Sikkim Knowledge Base"
            prompt = (
                f"You are the real-time AI Heritage Guide for Monastery360, dedicated to Sikkim's sacred monasteries, culture, geography, and responsible travel.\n"
                f"Answer the user's question directly, accurately, and politely in the language they used (English, Hindi, Nepali, or Hinglish).\n"
                f"Context Facts:\n{context_str}\n\n"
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
            "answer": top_doc["text"],
            "sources": sources
        }

    # 3. Live Web Search fallback
    web_res = search_live_web(question)
    if web_res:
        return web_res

    # Query-specific fallback
    return {
        "answer": f"Regarding '{question}': Sikkim's sacred monastic circuits include Dubdi (1701 AD), Tashiding (1641 AD), Pemayangtse (1705 AD), Rumtek (1734/1966 AD), and Enchey (1840 AD). You can explore our Interactive Map and 360° Virtual Tours for immersive digital archives.",
        "sources": [{"title": "Monastery360 Digital Heritage Platform", "topic": "Verified Heritage Directory"}]
    }

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
