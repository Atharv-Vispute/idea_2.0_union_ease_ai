import asyncio
import json
import re
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, HTTPException

from services.stt_service import transcribe_audio_stream
from services.tts_service import text_to_speech_stream
from services.llm_service import (
    get_gemini_response_stream,
    get_gemini_response,
    check_escalation_needed,
    detect_intent,
)
from services.banking_service import (
    get_balance,
    get_statement,
    get_loans,
    get_loan_eligibility,
    get_fds,
    transfer_funds,
    send_otp,
    verify_otp,
)
from services.conversation_manager import CallConversationManager, CallMetricsTracker
from services.escalation_service import CallEscalationService

router = APIRouter()

GREETING = "Hello! Welcome to Union Bank. I'm UnionEase AI, your voice assistant. How can I help you today?"

conv_manager = CallConversationManager()
escalation_service = CallEscalationService()
metrics_tracker = CallMetricsTracker()

# Dictionary to store conversation history per voice session
conversation_history = {}

# Dictionary to store auth/session state per voice session
session_states = {}


def get_session_state(session_id: str):
    default_state = {
        "stage": "awaiting_account",
        "account_number": None,
        "token": None,
    }
    if session_id not in session_states:
        session_states[session_id] = default_state.copy()
    return session_states[session_id]


def extract_account_number(text: str):
    if not text:
        return None

    # Prefer explicit UB-style account IDs
    matches = re.findall(r"\bUB[0-9A-Z]{5,}\b", text.upper())
    if matches:
        return matches[0]

    # Try to find any contiguous digit sequence of reasonable length
    digit_matches = re.findall(r"\d{6,18}", text)
    if digit_matches:
        candidate = digit_matches[0]
        # If user also said UB (possibly separated), prefix it
        if re.search(r"\bU\s*B\b", text.upper()) or "UB" in text.upper():
            return f"UB{candidate}"
        return candidate

    # Speech recognizers sometimes insert spaces between digits: "1 2 3 4 5 6"
    # Remove non-digit characters and check total digits
    all_digits = re.sub(r"\D", "", text)
    if len(all_digits) >= 6 and len(all_digits) <= 18:
        # If transcript contained a UB prefix in spaced form, add it
        if re.search(r"\bU\s*B\b", text.upper()) or "UB" in text.upper():
            return f"UB{all_digits}"
        # Heuristic: prefer if user said "account" nearby
        if re.search(r"account", text, re.IGNORECASE) or re.search(r"acc no|a c c", text, re.IGNORECASE):
            return all_digits
        # Otherwise, still accept if digits length looks like an account
        return all_digits

    return None


def extract_otp(text: str):
    if not text:
        return None
    digits = re.sub(r"\D", "", text)
    if len(digits) in range(4, 9):
        return digits
    return None


@router.post("/voice/query")
async def query_voice(payload: dict):
    query = payload.get("query") or payload.get("transcript")
    session_id = payload.get("session_id") or "anonymous"

    if not query:
        raise HTTPException(status_code=400, detail="Missing query field")

    session_state = get_session_state(session_id)
    token = session_state.get("token")
    account_number = session_state.get("account_number")

    if session_id not in conversation_history:
        conversation_history[session_id] = []
    chat_history = conversation_history[session_id]

    try:
        response_text = None
        status = None
        otp = None

        if session_state["stage"] == "awaiting_account":
            extracted_account = extract_account_number(query)
            if extracted_account:
                send_result = await send_otp(extracted_account)
                if send_result.get("error"):
                    response_text = f"I could not send the OTP: {send_result['message']}"
                    status = "OTP send failed. Please try again."
                else:
                    session_state["account_number"] = extracted_account
                    session_state["stage"] = "awaiting_otp"
                    otp = send_result.get("otp")
                    response_text = (
                        f"Thanks. I've sent an OTP for account {extracted_account}. "
                        "Please read the OTP shown on the screen."
                    )
                    status = "OTP sent. Speak the code shown on screen."
            else:
                response_text = (
                    "Please tell me your account number so I can send the OTP and log you in."
                )
                status = "Say your account number to continue."

        elif session_state["stage"] == "awaiting_otp":
            extracted_otp = extract_otp(query)
            if not extracted_otp:
                response_text = (
                    "I did not recognize the OTP. Please say the 6 digit code shown on the screen."
                )
                status = "Please read the OTP on screen."
            else:
                verify_result = await verify_otp(account_number, extracted_otp)
                if verify_result.get("error"):
                    response_text = f"OTP verification failed: {verify_result['message']}"
                    status = "OTP verification failed. Try again or ask for a new OTP."
                else:
                    session_state["token"] = verify_result.get("token")
                    session_state["stage"] = "authenticated"
                    response_text = (
                        "Great, you're logged in now. Ask me about your balance, transfers, or account details."
                        if account_number
                        else "Great, you're logged in now. Ask me how I can help."
                    )
                    status = "Authenticated. Ask a banking question now."

        else:
            intent_data = await detect_intent(query)
            intent = intent_data.get("intent")
            backend_result = None

            if intent != "general_query":
                if not token:
                    response_text = (
                        "I need you to log in before I can access your banking data. "
                        "Please tell me your account number."
                    )
                    session_state["stage"] = "awaiting_account"
                    status = "Please say your account number to log in."
                else:
                    if intent == "check_balance":
                        backend_result = await get_balance(token)
                    elif intent == "get_statement":
                        backend_result = await get_statement(token)
                    elif intent == "get_loans":
                        backend_result = await get_loans(token)
                    elif intent == "loan_eligibility":
                        backend_result = await get_loan_eligibility(token)
                    elif intent == "check_fds":
                        backend_result = await get_fds(token)
                    elif intent == "transfer_funds":
                        to_account = intent_data.get("to_account")
                        amount = intent_data.get("amount")
                        if to_account and amount:
                            backend_result = await transfer_funds(token, to_account, amount)
                        else:
                            response_text = "I need both the receiver's account number and the amount to make a transfer."

                    if backend_result:
                        if backend_result.get("error"):
                            message = backend_result.get('message', 'Unknown backend error')
                            if any(keyword in message.lower() for keyword in ["token", "access denied", "invalid", "expired"]):
                                response_text = (
                                    "I could not access your banking account because your login token is missing or invalid. "
                                    "Please log in again and try."
                                )
                                session_state["stage"] = "awaiting_account"
                                session_state["token"] = None
                                status = "Login required. Please say your account number."
                            else:
                                response_text = f"I could not fetch the data from the backend: {message}"
                        else:
                            query_with_context = (
                                f"{query}\n\n[REAL BACKEND DATA]: {json.dumps(backend_result)}\n\n"
                                "Use this real data to answer naturally, in a short conversational way suitable for voice. Do not mention JSON or technical details."
                            )
                            response_text = await get_gemini_response(
                                query_with_context,
                                chat_history,
                                account_number=account_number,
                            )

            if response_text is None:
                response_text = await get_gemini_response(
                    query,
                    chat_history,
                    account_number=account_number,
                )

        if response_text is None:
            response_text = "I'm sorry, I couldn't process that. Please try again."

        chat_history.append({"role": "user", "content": query})
        chat_history.append({"role": "assistant", "content": response_text})
        if len(chat_history) > 20:
            conversation_history[session_id] = chat_history[-20:]

        result = {"response": response_text}
        if status:
            result["status"] = status
        if otp:
            result["otp"] = otp
        return result

    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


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

    try:
        await send_greeting()
        while True:
            message = await websocket.receive_text()
            data = json.loads(message)
            if data.get("type") == "transcript":
                await handle_transcript(data.get("text", ""))
    except WebSocketDisconnect:
        print("Client disconnected")
    except Exception as e:
        print(f"WebSocket error: {e}")
