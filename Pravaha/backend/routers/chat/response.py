from utils.vectorbase import query_index

async def respond(chatbot, message: str):
    # Fetch relevant document data
    document_data = query_index(message)
    
    # Call the chatbot's invoke method WITHOUT user_id
    ai_msg = chatbot.invoke(
        text=message,
        document_data=document_data[:150]  # limit to first 150 characters
    )
    
    return ai_msg