from elevenlabs.client import AsyncElevenLabs
from elevenlabs import VoiceSettings
from config import ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID
client = AsyncElevenLabs(api_key=ELEVENLABS_API_KEY)


async def _pyttsx3_generate_wav(text: str, out_path: str):
    """Generate WAV using pyttsx3 in a thread to avoid blocking the event loop."""
    try:
        import pyttsx3
    except Exception:
        return False

    def _save():
        engine = pyttsx3.init()
        engine.setProperty('rate', 170)
        engine.save_to_file(text, out_path)
        engine.runAndWait()

    await asyncio.to_thread(_save)
    return True


async def text_to_speech_stream(text_chunk: str):
    """
    Converts text to audio using ElevenLabs streaming.
    Falls back to pyttsx3 (offline) when ElevenLabs fails.
    """
    # Skip empty or very short chunks
    if not text_chunk or len(text_chunk.strip()) < 2:
        return

    # Try ElevenLabs first
    try:
        response = client.text_to_speech.convert(
            voice_id=ELEVENLABS_VOICE_ID,
            text=text_chunk,
            model_id="eleven_turbo_v2",
            voice_settings=VoiceSettings(
                stability=0.4,
                similarity_boost=0.8,
                style=0.0,
                use_speaker_boost=False,
            ),
            output_format="mp3_22050_32",
        )

        async for audio_chunk in response:
            if audio_chunk:
                yield audio_chunk
        return

    except Exception as exc:
        print(f"[TTS] ElevenLabs TTS failed: {exc}. Falling back to pyttsx3 if available.")

    # Fallback: use pyttsx3 to generate WAV and stream bytes
    try:
        import tempfile
        out_file = tempfile.mktemp(suffix=".wav")
        ok = await _pyttsx3_generate_wav(text_chunk, out_file)
        if not ok:
            print("[TTS] pyttsx3 not available; cannot synthesize audio")
            return

        # Read WAV and yield bytes in chunks
        with open(out_file, 'rb') as f:
            while True:
                chunk = f.read(4096)
                if not chunk:
                    break
                yield chunk

    except Exception as e:
        print(f"[TTS] Fallback pyttsx3 failed: {e}")