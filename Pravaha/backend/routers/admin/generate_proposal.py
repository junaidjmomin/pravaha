import os
import dotenv
import requests
from langchain_core.prompts import ChatPromptTemplate
from langchain_groq import ChatGroq
from langchain.globals import set_llm_cache
from langchain_community.cache import InMemoryCache
import pypandoc

set_llm_cache(InMemoryCache())
from langchain.chains import LLMChain
from utils.markdown_to_html import markdown_to_html_file
from utils.database import APP_DB_NAME, Database
from utils.hubspot import sync_proposal_generation_to_crm

dotenv.load_dotenv()
from langchain.chains.summarize import load_summarize_chain
from langchain_community.document_loaders import PyPDFLoader, PyPDFDirectoryLoader

os.environ["LANGCHAIN_TRACING_V2"] = "true"
os.environ["LANGCHAIN_API_KEY"] = os.getenv("LANGCHAIN_API_KEY")
chat = ChatGroq(temperature=0, model_name="llama-3.1-8b-instant")


def generate_proposal(created_by: str = "admin", documents_used: list = None):
    files = os.listdir("./input_documents")
    if len(files) == 0:
        print("No files found in input_documents folder.")
        return {"message": "No files found in input_documents folder."}

    # Get the user's texts
    texts = get_user_texts()

    # Get the summary of the existing proposal
    summary = summarize_pdf("input_documents/")

    # ── Cross-channel intelligence: inject recent call insights ──
    call_insights_text = _get_call_insights_context()

    # Create a new LLMChain
    chain = LLMChain(llm=chat, prompt=prompt)

    # Generate the proposal
    md = chain.run({
        "user_queries": texts,
        "existing_proposal": summary,
        "call_insights": call_insights_text,
    })

    # Save the proposal (legacy single-doc store)
    save_proposal({"proposal": md})

    # Save with a UUID for buyer-facing sharing
    db = Database(APP_DB_NAME)
    docs_list = documents_used or files
    html = markdown_to_html_file(md)
    proposal_id = db.save_proposal_with_id(
        html_content=html,
        markdown_content=md,
        created_by=created_by,
        documents_used=docs_list,
    )

    # Best-effort HubSpot trace for generated proposals.
    try:
        sync_proposal_generation_to_crm(created_by, proposal_id, created_by, docs_list)
    except Exception:
        pass

    # Save the proposal as an HTML file
    with open("all_documents/proposal.html", "w", encoding="utf-8") as file:
        file.write(html)

    # Convert the proposal to PDF
    response = requests.post("https://md-to-pdf.fly.dev", data={"markdown": md})
    if response.status_code == 200:
        with open("all_documents/proposal.pdf", "wb") as f:
            f.write(response.content)
    else:
        print(f"Conversion to pdf failed with status code {response.status_code}")

    return {"message": "Proposal generated successfully.", "proposal_id": proposal_id}


def _get_call_insights_context() -> str:
    """Pull the last 3 call summaries and format them as context for the LLM."""
    try:
        db = Database(APP_DB_NAME)
        calls = db.get_recent_call_insights(limit=3)
        if not calls:
            return "No recent call insights available."
        lines = []
        for c in calls:
            lines.append(f"- Call with {c.get('phone_number', 'unknown')}: {c.get('summary', '')[:300]}")
        return "\n".join(lines)
    except Exception:
        return "No recent call insights available."


def summarize_pdf(path):
    loader = PyPDFDirectoryLoader(path)
    docs = loader.load_and_split()
    chain = load_summarize_chain(chat, chain_type="refine")
    summary = chain.run(docs)
    return summary


def get_user_texts():
    db = Database(APP_DB_NAME)
    return db.get_texts_by_user_id("human")


def save_proposal(proposal_data):
    db = Database(APP_DB_NAME)
    db.save_proposal(proposal_data)


prompt = ChatPromptTemplate.from_template(
    template="""You are a senior sales proposal writer. Create a professional sales proposal based STRICTLY on the uploaded document content below.
The uploaded document is the PRIMARY and authoritative source — extract all product/service details, company info, pricing, and features directly from it.
Do NOT invent information. Do NOT use content from unrelated domains.

The proposal must include (one section per topic, written verbosely and professionally):
1) Information about the firm / product / service (from the document)
2) Target clients / use cases
3) Our Solution (what is being offered)
4) Benefits
5) Pricing (use exact figures from the document if available)
6) Timeline (if applicable)
7) Next steps and contact information

Format in Markdown with clear headers, bullet lists, and tables where appropriate.

UPLOADED DOCUMENT CONTENT (primary source — use this to write the proposal):
---------------------------------
    {existing_proposal}
---------------------------------

Additional context from sales conversations (use only if directly relevant to the document content above):
---------------------------------
    {call_insights}
---------------------------------

Supplementary user notes (use only if they add clarity to the document content above, otherwise ignore):
---------------------------------
    {user_queries}
---------------------------------
"""
)

if __name__ == "__main__":
    generate_proposal()
