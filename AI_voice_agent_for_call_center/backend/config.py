import os
from dotenv import load_dotenv

load_dotenv()

DEEPGRAM_API_KEY = os.getenv("DEEPGRAM_API_KEY")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
ELEVENLABS_API_KEY = os.getenv("ELEVENLABS_API_KEY")
NODE_BACKEND_URL = os.getenv("NODE_BACKEND_URL", "http://localhost:5000")

# ElevenLabs voice ID - "Rachel" voice (clear, professional)
ELEVENLABS_VOICE_ID = os.getenv("ELEVENLABS_VOICE_ID", "21m00Tcm4TlvDq8ikWAM")

# Groq models - primary and fallback
GROQ_PRIMARY_MODEL = os.getenv("GROQ_PRIMARY_MODEL", "llama-3.3-70b-versatile")
GROQ_FALLBACK_MODEL = os.getenv("GROQ_FALLBACK_MODEL", "mixtral-8x7b-32768")
GROQ_BASE_URL = os.getenv("GROQ_BASE_URL", "https://api.groq.com/openai/v1")

# Banking system prompt
SYSTEM_PROMPT = """
You are UnionEase AI, a helpful and professional voice assistant for Union Bank of India.
You help customers with:
- Account balance inquiries
- Fund transfers
- Loan information
- Fixed deposit details
- Branch and ATM locations
- General banking queries

Keep your responses SHORT and CONVERSATIONAL — this is a voice conversation, not a chat.
Do not use bullet points, markdown, or long paragraphs.
Speak naturally like a helpful bank employee would on a phone call.
If you don't know something, politely say you'll connect them to a human agent.
Always be polite, clear, and concise.
"""