from utils.vectorbase import query_index


async def respond(chatbot, message: str, user_id: str | None = None):
    document_data = await query_index(message)
    ai_msg = chatbot.invoke(text=message, document_data=document_data[:400], user_id=user_id)
    return ai_msg
