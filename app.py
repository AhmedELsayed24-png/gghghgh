import os
import logging
from flask import Flask, render_template, request, jsonify
from googletrans import Translator, LANGUAGES

logging.basicConfig(level=logging.DEBUG)

app = Flask(__name__)
app.secret_key = os.environ.get("SESSION_SECRET", "translate-secret-key")

translator = Translator()

@app.route('/')
def index():
    return render_template('homepage.html')

@app.route('/translate', methods=['POST'])
def translate_text():
    try:
        data = request.get_json()
        text = data.get('text', '')
        source_lang = data.get('source', 'auto')
        target_lang = data.get('target', 'en')

        if not text.strip():
            return jsonify({'translation': '', 'detected': source_lang})

        if source_lang == 'auto':
            detection = translator.detect(text)
            source_lang = detection.lang

        translation = translator.translate(text, src=source_lang, dest=target_lang)

        return jsonify({'translation': translation.text, 'detected': source_lang})

    except Exception as e:
        logging.error(f"Translation error: {str(e)}")
        return jsonify({'error': 'Translation failed', 'message': str(e)}), 500

@app.route('/languages')
def get_languages():
    filtered_languages = {
        'ar': LANGUAGES.get('ar', 'Arabic'),
        'en': LANGUAGES.get('en', 'English')
    }
    return jsonify(filtered_languages)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
