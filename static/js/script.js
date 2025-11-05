document.addEventListener('DOMContentLoaded', () => {
    const sourceText = document.getElementById('sourceText');
    const targetText = document.getElementById('targetText');
    const translateButton = document.getElementById('translateButton');
    const detectedLanguage = document.getElementById('detectedLanguage');
    const errorAlert = document.getElementById('errorAlert');
    const errorMessage = document.getElementById('errorMessage');
    const translationStatus = document.getElementById('translationStatus');
    const copyTranslation = document.getElementById('copyTranslation');
    const clearSource = document.getElementById('clearSource');
    const swapLanguages = document.getElementById('swapLanguages');
    const voiceInput = document.getElementById('voiceInput');

    function getSelectedRadio(name) {
        const radios = document.getElementsByName(name);
        for (const radio of radios) {
            if (radio.checked) return radio.value;
        }
        return null;
    }

    function setRadioValue(name, value) {
        const radios = document.getElementsByName(name);
        for (const radio of radios) {
            radio.checked = radio.value === value;
        }
    }

    translateButton.addEventListener('click', () => {
        const text = sourceText.value.trim();
        if (!text) return;

        const source = getSelectedRadio('sourceLanguage') || 'auto';
        const target = getSelectedRadio('targetLanguage') || 'en';

        errorAlert.classList.add('d-none');
        translationStatus.textContent = 'Translating...';

        fetch('/translate', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({text, source, target})
        })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                errorMessage.textContent = data.message || 'Translation error';
                errorAlert.classList.remove('d-none');
                translationStatus.textContent = '';
            } else {
                targetText.value = data.translation;
                detectedLanguage.textContent = `Detected language: ${data.detected}`;
                translationStatus.textContent = 'Translation successful';
            }
        })
        .catch(err => {
            errorMessage.textContent = err.message || 'Translation error';
            errorAlert.classList.remove('d-none');
            translationStatus.textContent = '';
        });
    });

    copyTranslation.addEventListener('click', () => {
        if (!targetText.value) return;
        navigator.clipboard.writeText(targetText.value).then(() => {
            translationStatus.textContent = 'Copied to clipboard!';
            setTimeout(() => (translationStatus.textContent = ''), 2000);
        });
    });

    clearSource.addEventListener('click', () => {
        sourceText.value = '';
        targetText.value = '';
        detectedLanguage.textContent = '';
        translationStatus.textContent = '';
    });

    swapLanguages.addEventListener('click', () => {
        const currentSource = getSelectedRadio('sourceLanguage');
        const currentTarget = getSelectedRadio('targetLanguage');

        setRadioValue('sourceLanguage', currentTarget);
        setRadioValue('targetLanguage', currentSource);

        // Swap text areas content as well
        const tempText = sourceText.value;
        sourceText.value = targetText.value;
        targetText.value = tempText;

        detectedLanguage.textContent = '';
        translationStatus.textContent = '';
    });

    // Voice input setup
    if ('webkitSpeechRecognition' in window) {
        const recognition = new webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'ar-SA'; // default to Arabic, will update dynamically
        voiceInput.disabled = false;

        voiceInput.addEventListener('click', () => {
            recognition.lang = getSelectedRadio('sourceLanguage') === 'ar' ? 'ar-SA' : 'en-US';
            recognition.start();
            translationStatus.textContent = 'Listening...';
        });

        recognition.onresult = (event) => {
            const speechResult = event.results[0][0].transcript;
            sourceText.value = speechResult;
            translationStatus.textContent = 'Voice input received';
            recognition.stop();
        };

        recognition.onerror = (event) => {
            translationStatus.textContent = 'Voice input error';
            recognition.stop();
        };

        recognition.onend = () => {
            // Can add any behavior on end if needed
        };
    } else {
        voiceInput.disabled = true;
        voiceInput.title = 'Voice input not supported in this browser';
    }
});
