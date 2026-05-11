from openai import AsyncOpenAI
from config import SYSTEM_PROMPT
import os

client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY"))


async def get_gemini_response_stream(transcript: str, chat_history: list):
    """
    Sends transcript to OpenAI GPT and streams response back.
    Function name kept same so voice.py doesn't need changes.
    """

    # Build messages list
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]

    for msg in chat_history:
        messages.append({
            "role": "user" if msg["role"] == "user" else "assistant",
            "content": msg["content"]
        })

    messages.append({"role": "user", "content": transcript})

    # Stream response
    stream = await client.chat.completions.create(
        model="gpt-3.5-turbo",
        messages=messages,
        stream=True,
        max_tokens=150,        # Keep responses short for voice
        temperature=0.7,
    )

    async for chunk in stream:
        text = chunk.choices[0].delta.content
        if text:
            yield text