UnionEase Voice Bot
Real-time voice AI for banking — built with Deepgram + Gemini + ElevenLabs.
Setup
1. Install dependencies
bashcd backend
pip install -r requirements.txt
2. Add API keys
bashcp .env.example .env
# Fill in your keys in .env
Get your keys from:

Deepgram: https://console.deepgram.com
ElevenLabs: https://elevenlabs.io
Gemini: https://aistudio.google.com

3. Run backend
bashcd backend
uvicorn main:app --reload --port 8000
4. Open frontend
Just open frontend/index.html in browser.
Or serve it:
bashcd frontend
python -m http.server 3000
Then visit: http://localhost:3000
How it works
User speaks → Deepgram (STT) → Gemini (LLM) → ElevenLabs (TTS) → User hears
                     all streaming simultaneously via WebSocket
Project Structure
voicebot/
├── backend/
│   ├── main.py              # FastAPI entry point
│   ├── config.py            # API keys + system prompt
│   ├── routes/voice.py      # WebSocket controller
│   ├── services/
│   │   ├── stt_service.py   # Deepgram streaming STT
│   │   ├── llm_service.py   # Gemini streaming LLM
│   │   └── tts_service.py   # ElevenLabs streaming TTS
│   └── requirements.txt
└── frontend/
    ├── index.html           # Kiosk UI
    └── app.js               # WebSocket + audio logic