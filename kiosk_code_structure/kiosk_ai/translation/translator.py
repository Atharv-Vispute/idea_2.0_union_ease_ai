from googletrans import Translator

translator = Translator()

def translate_text(text, dest_language):

    translated = translator.translate(
        text,
        dest=dest_language
    )

    return translated.text