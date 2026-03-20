from pinecone import Pinecone
import os
from dotenv import load_dotenv

from langchain_community.document_loaders import PyPDFDirectoryLoader, DirectoryLoader, TextLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_pinecone import PineconeVectorStore
from langchain_cohere import CohereEmbeddings
from langchain_groq import ChatGroq
from langchain.prompts import PromptTemplate
from langchain.retrievers.multi_query import MultiQueryRetriever

# Load env
load_dotenv()

# Keys
PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
INDEX_NAME = os.getenv("INDEX_NAME")
DIRECTORY = "input_documents"

# Pinecone init
pc = Pinecone(api_key=PINECONE_API_KEY)

# LLM
llm = ChatGroq(
    temperature=0,
    model_name="llama-3.1-8b-instant"
)

# Embeddings - Force 1024 dimension to match Pinecone index
embeddings = CohereEmbeddings(model="embed-english-v3.0")

# Multi-query prompt
prompt_template = PromptTemplate(
    input_variables=["question"],
    template="""
Generate 3 alternative versions of the user's question to improve document retrieval.
Each query should be on a new line.

User question:
{question}
"""
)

# Processor
class PDFProcessor:
    def __init__(self, index_name):
        self.index_name = index_name
        self.index = None

    def load_docs(self, directory):
        # Support both PDF and Text files
        pdf_loader = PyPDFDirectoryLoader(directory)
        txt_loader = DirectoryLoader(directory, glob="**/*.md", loader_cls=TextLoader)
        
        docs = []
        try:
            docs.extend(pdf_loader.load())
        except Exception as e:
            print(f"PDF loading failed: {e}")
            
        try:
            docs.extend(txt_loader.load())
        except Exception as e:
            print(f"MD loading failed: {e}")
            
        return docs

    def split_docs(self, documents):
        splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=150
        )
        return splitter.split_documents(documents)

    def create_index(self, docs):
        if not docs:
            print("No documents to index.")
            return
        self.index = PineconeVectorStore.from_documents(
            docs,
            index_name=self.index_name,
            embedding=embeddings
        )

    def load_existing_index(self):
        self.index = PineconeVectorStore.from_existing_index(
            self.index_name,
            embeddings
        )

    def retrieve(self, question):
        retriever = MultiQueryRetriever.from_llm(
            retriever=self.index.as_retriever(),
            llm=llm,
            prompt=prompt_template
        )
        return retriever.invoke(question)

# Ingest
async def ingest_dir():
    pdf = PDFProcessor(INDEX_NAME)
    docs = pdf.load_docs(DIRECTORY)
    if not docs:
        print("No documents found in input_documents/")
        return None
    chunks = pdf.split_docs(docs)
    pdf.create_index(chunks)
    print(f"Index created/updated: {pdf.index_name} with {len(chunks)} chunks")
    return pdf.index_name

# Query
async def query_index(question):
    pdf = PDFProcessor(INDEX_NAME)
    pdf.load_existing_index()

    docs = pdf.retrieve(question)

    return "\n-----\n".join([doc.page_content for doc in docs])
