from gtts import gTTS
from playsound import playsound
import os
import uuid

def speak(message):

    print(f"\nAI Voice: {message}")

    filename = f"voice_{uuid.uuid4()}.mp3"

    tts = gTTS(text=message, lang='en')

    tts.save(filename)

    playsound(filename)

    os.remove(filename)