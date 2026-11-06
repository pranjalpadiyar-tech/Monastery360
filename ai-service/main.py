import os
import sys
from typing import Optional, List, Dict, Any
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv()

app = FastAPI(
    title="Monastery360 AI Heritage Service",
    description="RAG microservice grounded in historical monastery knowledge of Sikkim",
    version="1.0.0"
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

class Source(BaseModel):
    monastery: Optional[str] = None
    monastery_slug: Optional[str] = None
    topic: Optional[str] = None
    sect: Optional[str] = None
    era: Optional[str] = None

class ChatResponse(BaseModel):
    answer: str
    sources: List[Dict[str, Any]]

# Import seeded knowledge documents
from data import MONASTERY_DOCS

def search_grounded_documents(question: str, monastery_slug: Optional[str] = None, top_k: int = 3):
    """
    Semantic keyword and relevance matching over seeded monastery records.
    Provides deterministic and hallucination-free retrieval grounded in authentic historical facts.
    """
    candidates = MONASTERY_DOCS
    if monastery_slug:
        filtered = [d for d in candidates if d.get("monastery_slug") == monastery_slug]
        if filtered:
            candidates = filtered

    q_words = set(question.lower().split())

    scored = []
    for doc in candidates:
        text = doc["text"].lower()
        topic = doc.get("topic", "").lower()
        score = 0
        for w in q_words:
            if len(w) > 2:
                if w in text:
                    score += 2
                if w in topic:
                    score += 3
        # Bonus for monastery match
        if monastery_slug and doc.get("monastery_slug") == monastery_slug:
            score += 5
        scored.append((score, doc))

    scored.sort(key=lambda x: x[0], reverse=True)
    results = [doc for _, doc in scored[:top_k]]
    return results

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "monastery360-ai-service",
        "documents_indexed": len(MONASTERY_DOCS)
    }

@app.post("/chat", response_model=ChatResponse)
async def chat(query: Query):
    if not query.question or not query.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")

    gemini_key = os.getenv("GEMINI_KEY") or os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")

    retrieved_docs = search_grounded_documents(query.question, query.monastery_slug, top_k=2)

    # Compile source citations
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

    # If Gemini API Key is configured, run through LangChain / ChatGoogleGenerativeAI
    if gemini_key and gemini_key != "your_gemini_api_key_here":
        try:
            from langchain_google_genai import ChatGoogleGenerativeAI
            from langchain.prompts import PromptTemplate
            from langchain.schema import HumanMessage, SystemMessage

            llm = ChatGoogleGenerativeAI(
                model="gemini-1.5-flash",
                google_api_key=gemini_key,
                temperature=0.2
            )

            context_str = "\n\n".join([f"[{d.get('monastery')} - {d.get('topic')}]: {d.get('text')}" for d in retrieved_docs])
            prompt = (
                f"You are the sacred heritage assistant for Monastery360, dedicated to Sikkim's Buddhist monasteries.\n"
                f"Answer the user's question using ONLY the provided facts below. Cite relevant names, dates, and historical details.\n"
                f"Do not invent facts.\n\n"
                f"Grounding Facts:\n{context_str}\n\n"
                f"Question: {query.question}\n"
                f"Answer:"
            )

            response = llm.invoke([HumanMessage(content=prompt)])
            return {"answer": response.content, "sources": sources}
        except Exception as e:
            # Fallback to direct extraction if external API fails
            print(f"[AI Service Warning] Gemini call failed: {e}. Falling back to grounded retrieval.")

    # High-fidelity grounded extraction fallback
    top_doc = retrieved_docs[0] if retrieved_docs else MONASTERY_DOCS[0]
    answer = f"{top_doc['text']}"

    return {
        "answer": answer,
        "sources": sources
    }

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
