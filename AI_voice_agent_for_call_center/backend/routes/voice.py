import asyncio
import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from services.stt_service import transcribe_audio_stream
from services.llm_service import get_gemini_response_stream
from services.tts_service import text_to_speech_stream

router = APIRouter()

GREETING = "Hello! Welcome to Union Bank. I'm UnionEase AI, your voice assistant. How can I help you today?"


@router.websocket("/ws/voice")
async def voice_websocket(websocket: WebSocket):
    await websocket.accept()
    print("Client connected")

    chat_history = []
    audio_queue = asyncio.Queue()
    is_connected = True

    async def safe_send_text(data: dict):
        try:
            if is_connected:
                await websocket.send_text(json.dumps(data))
        except Exception:
            pass

    async def safe_send_bytes(data: bytes):
        try:
            if is_connected:
                await websocket.send_bytes(data)
        except Exception:
            pass

    async def send_greeting():
        """Stream greeting audio to user on connect"""
        try:
            await safe_send_text({"type": "greeting", "text": GREETING})
            async for audio_bytes in text_to_speech_stream(GREETING):
                await safe_send_bytes(audio_bytes)
            await safe_send_text({"type": "ai_done"})
        except Exception as e:
            print(f"Greeting error: {e}")

    async def handle_transcript(transcript: str):
        """Called by STT when user finishes speaking"""
        print(f"User said: {transcript}")

        await safe_send_text({"type": "transcript", "text": transcript})
        chat_history.append({"role": "user", "content": transcript})

        try:
            full_response = ""
            async for text_chunk in get_gemini_response_stream(transcript, chat_history[:-1]):
                full_response += text_chunk
                async for audio_bytes in text_to_speech_stream(text_chunk):
                    await safe_send_bytes(audio_bytes)

            chat_history.append({"role": "model", "content": full_response})
            print(f"AI responded: {full_response}")

        except Exception as e:
            print(f"LLM/TTS error: {e}")
            error_msg = "Sorry, I'm having trouble connecting. Please try again."
            async for audio_bytes in text_to_speech_stream(error_msg):
                await safe_send_bytes(audio_bytes)

        await safe_send_text({"type": "ai_done"})

    # Start STT in background
    stt_task = asyncio.create_task(
        transcribe_audio_stream(audio_queue, handle_transcript)
    )

    # Send greeting immediately on connect
    asyncio.create_task(send_greeting())

    try:
        while True:
            data = await websocket.receive()

            if "bytes" in data:
                await audio_queue.put(data["bytes"])

            elif "text" in data:
                msg = json.loads(data["text"])
                if msg.get("type") == "stop":
                    await audio_queue.put(None)
                    break

    except WebSocketDisconnect:
        print("Client disconnected")
    except RuntimeError:
        print("WebSocket already closed")
    finally:
        is_connected = False
        await audio_queue.put(None)
        stt_task.cancel()