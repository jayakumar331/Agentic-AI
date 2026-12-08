import os
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import SystemMessage, HumanMessage

load_dotenv()

# Free-tier Gemini model (change this to try another one, e.g. "gemini-3.5-flash")
MODEL = "gemini-3.5-flash-lite"

llm = ChatGoogleGenerativeAI(
    model=MODEL,
    google_api_key=os.getenv("GEMINI_API_KEY"),
)

# System prompt: sets the model's role and rules for the whole conversation
system_prompt = "You are a helpful QA assistant. Answer in 2-3 short sentences."

# User prompt: the actual question
user_prompt = "What is the difference between smoke testing and regression testing?"

messages = [
    SystemMessage(content=system_prompt),  # sent with role "system"
    HumanMessage(content=user_prompt),     # sent with role "user"
]

response = llm.invoke(messages)

print(f"Model: {MODEL}\n")
print(response.text)  # .text joins the response's text blocks into one string
