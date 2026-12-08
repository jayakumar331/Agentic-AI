from langchain_qdrant import QdrantVectorStore
from langchain_google_genai import GoogleGenerativeAIEmbeddings, ChatGoogleGenerativeAI
from langchain_core.messages import SystemMessage, HumanMessage
from dotenv import load_dotenv
import os
load_dotenv()

# Embeddings Model
embeddings = GoogleGenerativeAIEmbeddings(
    model="gemini-embedding-001",
    google_api_key=os.getenv("GEMINI_API_KEY"),
)


# retrival from vector store
qdrant = QdrantVectorStore.from_existing_collection(
    embedding=embeddings,
    url=os.getenv("QDRANT_URL"),
    api_key=os.getenv("QDRANT_API_KEY"),
    collection_name="e-commerce-website",
)

user_input = "What is the product requirement for the e-commerce website about Key Functional Areas & Requirements?"

system_prompt = "You are a helpful assistant that can answer questions about the e-commerce website. context: {context}"

context = "\n\n".join([doc.page_content for doc in qdrant.similarity_search(user_input)])
print(context)

# Chat model (free-tier Gemini)
llm = ChatGoogleGenerativeAI(
    model="gemini-3.5-flash-lite",
    google_api_key=os.getenv("GEMINI_API_KEY"),
)

messages = [
    SystemMessage(content=system_prompt.format(context=context)),  # role "system", with retrieved chunks filled in
    HumanMessage(content=user_input),                              # role "user"
]

response = llm.invoke(messages)
# print(response.text)

