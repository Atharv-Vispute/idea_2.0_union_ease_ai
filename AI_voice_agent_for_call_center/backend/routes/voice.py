import asyncio
import json
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException

from services.stt_service import transcribe_audio_stream
from services.tts_service import text_to_speech_stream
from services.llm_service import (
    get_gemini_response_stream,
    get_gemini_response,
    check_escalation_needed,
)
from services.conversation_manager import CallConversationManager, CallMetricsTracker
from services.escalation_service import CallEscalationService

router = APIRouter()

GREETING = "Hello! Welcome to Union Bank. I'm UnionEase AI, your voice assistant. How can I help you today?"

conv_manager = CallConversationManager()
escalation_service = CallEscalationService()
metrics_tracker = CallMetricsTracker()

# Dictionary to store conversation history per session
# Key: token (user session), Value: list of chat turns
conversation_history = {}


@router.post("/voice/query")
async def query_voice(payload: dict):
    query = payload.get("query") or payload.get("transcript")
    account_number = payload.get("account_number")  # Get account context
    token = payload.get("token")  # Get session token for conversation history
    
    if not query:
        raise HTTPException(status_code=400, detail="Missing query field")

    # Get conversation history for this user/session
    session_key = token if token else "anonymous"
    if session_key not in conversation_history:
        conversation_history[session_key] = []
    
    chat_history = conversation_history[session_key]

    try:
        # Pass account_number and chat history to maintain context
        response_text = await get_gemini_response(
            query, 
            chat_history,  # Include conversation history
            account_number=account_number
        )
        
        # Store both user message and AI response in conversation history
        chat_history.append({"role": "user", "content": query})
        chat_history.append({"role": "assistant", "content": response_text})
        
        # Keep only last 10 exchanges (20 messages) to avoid token limits
        if len(chat_history) > 20:
            conversation_history[session_key] = chat_history[-20:]
            
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    return {"response": response_text}


@router.websocket("/ws/voice")
async def voice_websocket(websocket: WebSocket):
    await websocket.accept()
    print("🎧 Client connected")

    call = conv_manager.start_call(
        customer_id="CUST_VOICE",
        phone_number="unknown",
        language="en"
    )

    chat_history = []
    audio_queue = asyncio.Queue()
    is_connected = True
    escalation_requested = False

    async def safe_send_text(data: dict):
        try:
            if is_connected:
                await websocket.send_text(json.dumps(data))
        except Exception as e:
            print(f"Send text error: {e}")

    async def safe_send_bytes(data: bytes):
        try:
            if is_connected:
                await websocket.send_bytes(data)
        except Exception as e:
            print(f"Send bytes error: {e}")

    async def send_greeting():
        try:
            await safe_send_text({"type": "greeting", "text": GREETING})
            async for audio_bytes in text_to_speech_stream(GREETING):
                await safe_send_bytes(audio_bytes)
            await safe_send_text({"type": "ai_done"})
        except Exception as e:
            print(f"Greeting error: {e}")

    async def handle_escalation():
        nonlocal escalation_requested
        escalation_requested = True

        print("📞 Escalating to human agent...")

        ticket = await escalation_service.escalate_call(
            call,
            customer_info={"phone": call.get("phone_number")},
            reason="AI unable to resolve, customer needs assistance"
        )

        escalation_msg = (
            f"Thank you for your patience. I'm connecting you to a human agent now. "
            f"Your reference number is {ticket['ticket_id']}"
        )

        await safe_send_text({
            "type": "escalation",
            "ticket_id": ticket["ticket_id"],
            "message": escalation_msg,
        })

        async for audio_bytes in text_to_speech_stream(escalation_msg):
            await safe_send_bytes(audio_bytes)

        await safe_send_text({"type": "ai_done"})
        call_summary = conv_manager.end_call()
        metrics_tracker.update_with_call(call_summary)

    async def handle_transcript(transcript: str):
        if escalation_requested:
            return

        print(f"🎤 Customer said: {transcript}")
        # Detect repeated identical transcripts to avoid clarification loops
        repeat_count = call.get("repeat_count", 0)
        if repeat_count >= 3:
            print("🔁 Detected repeated customer input — escalating to human to break loop")
            conv_manager.set_escalation_needed(True, "Repeated customer input loop")
            await handle_escalation()
            return

        conv_manager.add_turn("customer", transcript)
        await safe_send_text({"type": "transcript", "text": transcript})
        chat_history.append({"role": "user", "content": transcript})

        try:
            full_response = ""
            response_confidence = 0.8

            async for text_chunk in get_gemini_response_stream(transcript, chat_history[:-1]):
                full_response += text_chunk
                async for audio_bytes in text_to_speech_stream(text_chunk):
                    await safe_send_bytes(audio_bytes)

            conv_manager.add_turn("ai", full_response, confidence=response_confidence)
            chat_history.append({"role": "assistant", "content": full_response})
            print(f"✅ AI responded: {full_response[:100]}...")

            if check_escalation_needed(full_response, transcript, call["attempt_count"]):
                conv_manager.set_escalation_needed(True, "AI determined escalation needed")
                await handle_escalation()
                return

        except Exception as e:
            print(f"❌ LLM/TTS error: {e}")
            error_msg = "Sorry, I'm having trouble with that. Let me connect you to a human agent."
            conv_manager.add_turn("ai", error_msg, confidence=0.2)
            conv_manager.set_escalation_needed(True, f"Technical error: {str(e)}")
            async for audio_bytes in text_to_speech_stream(error_msg):
                await safe_send_bytes(audio_bytes)
            await handle_escalation()
            return

        await safe_send_text({"type": "ai_done"})

    stt_task = asyncio.create_task(
        transcribe_audio_stream(audio_queue, handle_transcript)
    )
    print("[VOICE] STT task started")
    asyncio.create_task(send_greeting())

    try:
        while True:
            data = await websocket.receive()

            if "bytes" in data:
                print("[VOICE] Received bytes frame from websocket, size:", len(data["bytes"]))
                await audio_queue.put(data["bytes"])
            elif "text" in data:
                msg = json.loads(data["text"])
                if msg.get("type") == "stop":
                    await audio_queue.put(None)
                    break

    except WebSocketDisconnect:
        print("📵 Client disconnected")
    except RuntimeError as e:
        print(f"WebSocket error: {e}")
    finally:
        is_connected = False
        await audio_queue.put(None)

        if not escalation_requested:
            call_data = conv_manager.end_call()
            metrics_tracker.update_with_call(call_data)
            print(f"📊 Call ended - Duration: {call_data.get('duration_seconds')}s")

        stt_task.cancel()