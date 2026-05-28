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
        try:
            sentence = result.channel.alternatives[0].transcript
            print(f"[STT] Deepgram transcript event: is_final={result.is_final} text=<{sentence[:80]}>")
            if result.is_final and sentence.strip():
                final_transcript += " " + sentence
                # If speech ended (utterance end), send full transcript
                await transcript_callback(final_transcript.strip())
                final_transcript = ""
        except Exception as e:
            print(f"[STT] Error processing transcript event: {e}")

    async def on_error(self, error, **kwargs):
        print(f"[STT] Deepgram error: {error}")

    connection.on(LiveTranscriptionEvents.Transcript, on_transcript)
    connection.on(LiveTranscriptionEvents.Error, on_error)

    await connection.start(options)
    print("[STT] Deepgram connection started")

    # Keep feeding audio chunks from queue
    sent_chunks = 0
    try:
        while True:
            audio_chunk = await audio_queue.get()
            if audio_chunk is None:  # None = stop signal
                print("[STT] Received stop signal; finishing connection")
                break
            try:
                await connection.send(audio_chunk)
                sent_chunks += 1
                if sent_chunks % 10 == 0:
                    print(f"[STT] Sent {sent_chunks} audio chunks to Deepgram")
            except Exception as e:
                print(f"[STT] Error sending chunk to Deepgram: {e}")
                # If sending fails repeatedly, attempt a graceful shutdown and notify
                # caller via transcript callback so flow can continue with fallback.
                try:
                    await transcript_callback("[STT] Error: unable to stream audio to provider")
                except Exception:
                    pass
                break
    except Exception as e:
        print(f"[STT] Unexpected error in audio loop: {e}")

    try:
        await connection.finish()
        print(f"[STT] Finished Deepgram connection after sending {sent_chunks} chunks")
    except Exception as e:
        print(f"[STT] Error finishing Deepgram connection: {e}")

    # If Deepgram didn't produce transcripts (or errored), provide a fallback message
    # so the rest of the voice flow can continue during testing.
    try:
        if sent_chunks == 0:
            await transcript_callback("[STT] No audio sent to provider; using fallback transcript")
    except Exception as e:
        print(f"[STT] Error invoking fallback transcript_callback: {e}")