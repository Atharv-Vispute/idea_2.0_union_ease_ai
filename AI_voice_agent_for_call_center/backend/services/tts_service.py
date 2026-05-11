from elevenlabs.client import AsyncElevenLabs
from elevenlabs import VoiceSettings
from config import ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID

client = AsyncElevenLabs(api_key=ELEVENLABS_API_KEY)


async def text_to_speech_stream(text_chunk: str):
    """
    Converts text to audio using ElevenLabs streaming.
    Uses eleven_turbo_v2 for lowest possible latency.
    """
    # Skip empty or very short chunks
    if not text_chunk or len(text_chunk.strip()) < 2:
        return

    response = client.text_to_speech.convert(
        voice_id=ELEVENLABS_VOICE_ID,
        text=text_chunk,
        model_id="eleven_turbo_v2",       # Fastest model
        voice_settings=VoiceSettings(
            stability=0.4,
            similarity_boost=0.8,
            style=0.0,                     # Style=0 = faster
            use_speaker_boost=False        # Disabled = faster
        ),
        output_format="mp3_22050_32",      # Lower quality = faster delivery
    )

    async for audio_chunk in response:
        if audio_chunk:
            yield audio_chunk