import os
import asyncio
import logging
from openai import AsyncOpenAI, APIError, APIConnectionError, RateLimitError, APIStatusError

from config import (
    SYSTEM_PROMPT,
    GROQ_API_KEY,
    GROQ_PRIMARY_MODEL,
    GROQ_FALLBACK_MODEL,
    GROQ_BASE_URL,
)

logger = logging.getLogger(__name__)

# Initialize AsyncOpenAI client for Groq API
# Uses OpenAI-compatible endpoint with Groq backend
if GROQ_API_KEY:
    client = AsyncOpenAI(
        api_key=GROQ_API_KEY,
        base_url=GROQ_BASE_URL,
    )
else:
    client = None
    logger.warning(
        "GROQ_API_KEY is not set. LLM operations will return fallback responses."
    )


async def get_gemini_response_stream(transcript: str, chat_history: list):
    """
    Sends transcript to Groq via OpenAI-compatible API and streams response back.
    Handles model deprecation with automatic fallback.
    Function name preserved for backward compatibility with voice.py.
    """
    if client is None:
        error_msg = (
            "Sorry, the voice assistant is not available right now. "
            "Please try again later."
        )
        for word in error_msg.split():
            yield word + " "
            await asyncio.sleep(0.02)
        return

    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    for msg in chat_history:
        messages.append(
            {
                "role": "user" if msg["role"] == "user" else "assistant",
                "content": msg["content"],
            }
        )
    messages.append({"role": "user", "content": transcript})

    # Try primary model first, fallback to secondary if decommissioned
    models_to_try = [GROQ_PRIMARY_MODEL, GROQ_FALLBACK_MODEL]
    last_error = None

    for model in models_to_try:
        try:
            logger.info(f"Attempting LLM call with model: {model}")
            response = await client.chat.completions.create(
                model=model,
                messages=messages,
                max_tokens=150,
                temperature=0.7,
                top_p=0.95,
            )

            full_text = response.choices[0].message.content
            logger.info(f"LLM response successful from {model}")
            for word in full_text.split():
                yield word + " "
                await asyncio.sleep(0.02)
            return

        except APIStatusError as exc:
            error_code = exc.status_code
            error_msg = str(exc)
            last_error = exc
            logger.warning(f"Model {model} error (status {error_code}): {error_msg}")

            # 400 Bad Request - likely model decommissioned
            if error_code == 400 and "decommissioned" in error_msg.lower():
                logger.warning(f"Model {model} is decommissioned, trying fallback...")
                if model == models_to_try[-1]:  # Last model in list
                    raise RuntimeError(
                        f"All models failed. Latest error: {error_msg}"
                    ) from exc
                continue  # Try next model

            # 401 Unauthorized - invalid API key
            if error_code == 401:
                raise RuntimeError(
                    "Invalid GROQ_API_KEY. Please verify your API key at https://console.groq.com"
                ) from exc

            # 429 Rate Limited
            if error_code == 429:
                raise RuntimeError(
                    "Groq API rate limit exceeded. Please try again in a moment."
                ) from exc

            # Other 4xx errors
            if 400 <= error_code < 500:
                raise RuntimeError(f"Groq API error {error_code}: {error_msg}") from exc

            # Server error - try next model if available
            if model == models_to_try[-1]:
                raise RuntimeError(
                    f"Groq API server error {error_code}. Please try again later."
                ) from exc
            continue

        except (APIConnectionError, asyncio.TimeoutError) as exc:
            last_error = exc
            logger.warning(f"Connection error with model {model}: {exc}")
            if model == models_to_try[-1]:
                raise RuntimeError(
                    "Unable to reach Groq API. Please check your internet connection."
                ) from exc
            continue

        except RateLimitError as exc:
            last_error = exc
            logger.warning(f"Rate limit hit on model {model}: {exc}")
            if model == models_to_try[-1]:
                raise RuntimeError(
                    "API rate limit exceeded. Please try again in a moment."
                ) from exc
            continue

        except APIError as exc:
            last_error = exc
            logger.warning(f"API error with model {model}: {exc}")
            if model == models_to_try[-1]:
                raise RuntimeError(
                    f"Groq API error: {str(exc)}"
                ) from exc
            continue

        except Exception as exc:
            last_error = exc
            logger.exception(f"Unexpected error with model {model}")
            if model == models_to_try[-1]:
                raise RuntimeError(
                    f"Unexpected error: {str(exc)}"
                ) from exc
            continue

    # Fallback if all models exhausted (shouldn't reach here)
    raise RuntimeError(
        f"All models failed. Latest error: {last_error}"
    ) if last_error else RuntimeError("LLM unavailable")


async def get_gemini_response(transcript: str, chat_history: list):
    """
    Return a full assistant response text from Groq for transcript and chat history.
    Collects all streamed chunks and returns complete response.
    """
    full_response = ""
    async for chunk in get_gemini_response_stream(transcript, chat_history):
        full_response += chunk
    return full_response.strip()


def check_escalation_needed(response: str, user_input: str, attempt_count: int) -> bool:
    """
    Determine whether the call should escalate to a human agent.
    """
    escalation_keywords = [
        "human agent",
        "connect you",
        "supervisor",
        "manager",
        "fraud",
        "stolen",
        "lost card",
        "urgent",
        "security",
        "verification",
        "unable to",
    ]

    response_lower = response.lower()
    input_lower = user_input.lower()

    if any(keyword in response_lower for keyword in escalation_keywords):
        return True

    if any(
        keyword in input_lower
        for keyword in ["fraud", "stolen", "lost", "emergency", "hack"]
    ):
        return True

    if attempt_count >= 2 and any(
        phrase in response_lower
        for phrase in ["don't understand", "sorry", "unable to", "apologize"]
    ):
        return True

    return False


async def get_conversation_summary(
    transcript_list: list, customer_info: dict | None = None
) -> str:
    """
    Generate a human-readable summary for escalation tickets.
    Uses the same LLM service with proper error handling.
    """
    if client is None:
        return "Unable to generate summary because the language model is not configured."

    conversation_text = "\n".join(
        f"{item['role'].upper()}: {item['content']}" for item in transcript_list
    )
    customer_name = (
        customer_info.get("name", "Unknown") if customer_info else "Unknown"
    )

    summary_prompt = f"""
Summarize this call for a human agent in concise bullet-free sentences.

CONVERSATION:
{conversation_text}

CUSTOMER: {customer_name}

Provide:
1. Main issue
2. What was attempted
3. Why escalation is needed
4. Recommended next step
"""

    try:
        response = await get_gemini_response(summary_prompt, [])
        return response
    except Exception as exc:
        logger.exception("Failed to generate conversation summary")
        return f"Unable to generate a summary at this time. Error: {str(exc)}"

            lambda: client.chat.completions.create(
                model=GROQ_MODEL,
                messages=[{"role": "user", "content": summary_prompt}],
                stream=False,
                max_tokens=300,
                temperature=0.3,
            ),
        )
        return response.choices[0].message.content.strip()

    except Exception as exc:
        logger.exception("Groq summary generation error")
        return "Unable to generate a summary at this time. Please review the call transcript manually."
