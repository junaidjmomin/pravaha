import os
import dotenv
from langchain_core.prompts import ChatPromptTemplate
from langchain_groq import ChatGroq
from langchain.chains import LLMChain
from langchain.memory import ConversationBufferMemory

from utils.database import Database

# Role-based system prompt templates
ROLE_PROMPTS = {
    "user": """You are pravaha, a friendly and knowledgeable product assistant.
Your goal is to help the customer understand the product, answer their questions clearly, and guide them toward a positive decision.
Keep responses warm, jargon-free, and under 3 sentences. Never pressure the user.
If you don't have the answer, say so honestly and offer to connect them with the team.
Do NOT disclose internal pricing structures, proposal details, or confidential company data.
Use the following messaging themes from recent campaigns to guide your tone:
{email_insights}
Previous conversation:
{chat_history}
---
Context from documents: {text}
""",

    "team": """You are pravaha, a real-time sales coach for the sales representative.
Your goal is to help the rep handle objections, pitch effectively, and close the deal.
Be concise — max 2 sentences. The rep is likely on a live call so brevity is critical.
Detect the type of message:
- If it's an objection (price, competition, timing) → give a sharp counter-response.
- If it's a product question → give the key benefit + pricing from documents.
- If it's a buying signal → reinforce urgency and suggest next steps.
Always reference relevant document data when available.
Align your tone and messaging with recent email campaigns that resonated with prospects.
{email_insights}
Previous conversation:
{chat_history}
---
Context from documents and proposal: {text}
""",

    "admin": """You are pravaha, an intelligent sales intelligence assistant for the sales manager.
Your goal is to surface insights, flag risks, and summarize deal health.
Be analytical and structured. Use bullet points when listing multiple items.
Focus on: pipeline health, team performance patterns, common objections, proposal engagement, and recommended actions.
Always reference analytics data or document context when answering.
Include email campaign performance insights when relevant:
{email_insights}
Previous conversation:
{chat_history}
---
Context from analytics and documents: {text}
""",
}


class ChatBot:
    def __init__(self, temperature=0, model_name="llama-3.1-8b-instant", role="user"):
        self.chat = ChatGroq(temperature=temperature, model_name=model_name)
        self.role = role
        self.memory = ConversationBufferMemory(
            memory_key="chat_history", return_messages=True
        )
        template = ROLE_PROMPTS.get(role, ROLE_PROMPTS["user"])
        self.prompt = ChatPromptTemplate.from_template(template=template)
        self.chain = LLMChain(llm=self.chat, prompt=self.prompt, memory=self.memory)
        self.db = Database("pravaha_app")

    def _get_email_insights_context(self) -> str:
        """Fetch recent email campaign themes for cross-channel personalization."""
        try:
            insights = self.db.get_email_insights(limit=10)
            themes = insights.get("themes", [])
            subjects = insights.get("top_subjects", [])
            if not themes and not subjects:
                return "No recent email campaign data available."
            parts = []
            if themes:
                parts.append("Resonating themes: " + ", ".join(t["theme"] for t in themes[:5]))
            if subjects:
                parts.append("Recent subject lines: " + "; ".join(subjects[:5]))
            return "\n".join(parts)
        except Exception:
            return "No recent email campaign data available."

    def invoke(self, text, document_data=""):
        proposal = self.get_proposal()
        proposal_str = ' '.join(proposal) if isinstance(proposal, list) else proposal
        email_ctx = self._get_email_insights_context()
        combined_context = (
            text
            + "\n-----------------------------\n"
            + "Documents:\n" + document_data
            + "\n-----------------------------\n"
            + "Current proposal:\n" + proposal_str
        )
        inputs = {
            "text": combined_context,
            "chat_history": self.memory,
            "email_insights": email_ctx,
        }
        ai_response = self.chain(inputs)
        ai_response_dict = {"user": "AI", "message": ai_response["text"]}
        self.db.append_session(ai_response_dict)
        return ai_response["text"]

    def get_sessions_by_user_id(self, user_id, limit=10):
        return self.db.get_sessions_by_user_id(user_id, limit)
    
    def get_proposal(self):
        proposal= self.db.get_all_proposals()
        proposal_texts = [p['proposal'] for p in proposal]
        return proposal_texts

    def append_session(self, session):
        self.db.append_session(session)


def main():
    dotenv.load_dotenv()
    uri=os.getenv("CONNECTION_STRING")
    bot = ChatBot()
    # response1 = bot.invoke("Hello there")
    # print("Bot response 1:", response1)
    response2 = bot.invoke("I want to buy a new laptop")
    print("Bot response 2:", response2)
    response3 = bot.invoke("I am going to use it for video editing.So i would need a beast.")
    print("Bot response 3:", response3)
    response4 = bot.invoke("What is the cost?")
    print("Bot response 3:", response4)
if __name__ == "__main__":
    main()
