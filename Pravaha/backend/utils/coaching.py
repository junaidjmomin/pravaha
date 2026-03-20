"""
Real-time sales coaching engine.
Receives live call transcript chunks via VAPI webhook,
detects objections/signals with LLM, and pushes coaching tips via WebSocket.
"""
import json
import os
from langchain_groq.chat_models import ChatGroq
from langchain.prompts import ChatPromptTemplate
from langchain.chains import LLMChain

llm = ChatGroq(temperature=0, model_name="llama-3.1-8b-instant")

COACHING_PROMPT = ChatPromptTemplate.from_template("""
You are an expert real-time sales coach. A sales rep is on a live call.

Latest customer utterance: "{utterance}"

Analyze if this contains:
1. A price/budget objection → type: "objection", subtype: "price"
2. A competitor mention → type: "objection", subtype: "competitor"
3. A timeline concern → type: "objection", subtype: "timing"
4. A feature/product question → type: "question"
5. A buying signal (interest, urgency, positive reaction) → type: "signal"
6. A request for more information → type: "info_request"
7. Nothing significant → type: "none"

If something significant is detected, respond with ONLY valid JSON (no markdown, no extra text):
{{
  "type": "objection|question|signal|info_request|none",
  "subtype": "price|competitor|timing|feature|general",
  "detected": "one sentence describing what you detected",
  "suggested_response": "what the rep should say next (max 2 sentences)",
  "urgency": "high|medium|low"
}}

If nothing significant, respond with exactly: {{"type": "none"}}
""")

coaching_chain = LLMChain(llm=llm, prompt=COACHING_PROMPT)


def analyze_utterance(utterance: str) -> dict:
    """
    Analyze a single customer utterance and return a coaching tip dict.
    Returns {"type": "none"} if nothing significant is detected.
    """
    if not utterance or len(utterance.strip()) < 10:
        return {"type": "none"}

    try:
        result = coaching_chain.run({"utterance": utterance})
        result = result.strip()
        # Strip markdown code fences if present
        if result.startswith("```"):
            result = result.split("```")[1]
            if result.startswith("json"):
                result = result[4:]
        tip = json.loads(result)
        return tip
    except Exception as e:
        print(f"[Coaching] LLM parse error: {e}")
        return {"type": "none"}
