from deepgram import DeepgramClient, LiveTranscriptionEvents, LiveOptions
from config import DEEPGRAM_API_KEY


async def transcribe_audio_stream(audio_queue, transcript_callback):
    """
    Connects to Deepgram, streams audio chunks from audio_queue,
    and calls transcript_callback with each final transcript.
    """
    deepgram = DeepgramClient(DEEPGRAM_API_KEY)

    options = LiveOptions(
        model="nova-2",           # Best accuracy model
        language="en-IN",         # Indian English
        smart_format=True,        # Auto punctuation
        interim_results=True,     # Get words as user speaks
        utterance_end_ms=1000,    # Detect when user stops speaking (1 sec silence)
        vad_events=True,          # Voice activity detection
    )

    connection = deepgram.listen.asynclive.v("1")

    final_transcript = ""

    async def on_transcript(self, result, **kwargs):
        nonlocal final_transcript
        sentence = result.channel.alternatives[0].transcript
        if result.is_final and sentence.strip():
            final_transcript += " " + sentence
            # If speech ended (utterance end), send full transcript
            await transcript_callback(final_transcript.strip())
            final_transcript = ""

    async def on_error(self, error, **kwargs):
        print(f"Deepgram error: {error}")

    connection.on(LiveTranscriptionEvents.Transcript, on_transcript)
    connection.on(LiveTranscriptionEvents.Error, on_error)

    await connection.start(options)

    # Keep feeding audio chunks from queue
    while True:
        audio_chunk = await audio_queue.get()
        if audio_chunk is None:  # None = stop signal
            break
        await connection.send(audio_chunk)

    await connection.finish()