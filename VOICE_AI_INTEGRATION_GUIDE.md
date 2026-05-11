# UnionEase AI - Multilingual Voice Assistant Integration

## Overview
The AI voice agent has been successfully integrated with the kiosk system and now supports **multilingual** conversations in:
- **English (en-IN)**
- **Hindi (hi-IN)**

## Features

### 1. **Free, Browser-Based Voice**
- Uses browser's native `SpeechRecognition` API for speech-to-text
- Uses browser's native `SpeechSynthesis` API for text-to-speech
- **No paid API keys required** (Deepgram, OpenAI, ElevenLabs not needed)

### 2. **Multilingual Support**
- Voice input recognition in English and Hindi
- Voice output (synthesis) in both languages
- Language switching on the fly in both standalone and kiosk modes

### 3. **Kiosk Integration**
- "Help Call" button added to kiosk footer navigation (after login)
- Opens as a modal overlay with the voice AI interface
- Maintains the kiosk's blue and gray theme
- Language automatically matches the kiosk's selected language

## Project Structure

```
AI_voice_agent_for_call_center/
├── frontend/
│   ├── index.html              # HTML with language selector dropdown
│   ├── app.js                  # Multilingual voice logic (EN + HI)
│   ├── style.css               # Styling
│   └── app.py                  # Simple HTTP server

kiosk_code_structure/
├── frontend/
│   ├── src/
│   │   ├── Home.jsx            # Main dashboard with Help Call button
│   │   ├── components/
│   │   │   └── VoiceAssistant.jsx  # Reusable voice modal component
│   │   └── translation.json    # Translations for EN, HI, MR, TA, BN, GU, PA, TE
│   └── package.json
└── backend/
    ├── src/index.js            # Node.js server
    └── package.json
```

## How to Run

### Standalone Voice AI (No Kiosk)
```bash
cd AI_voice_agent_for_call_center/frontend
python -m http.server 3000
# Open: http://localhost:3000
```
- Select language from dropdown
- Click mic and speak
- AI responds in the same language

### With Kiosk Integration
```bash
# Terminal 1: Start kiosk backend
cd kiosk_code_structure/backend
npm install
npm run dev

# Terminal 2: Start kiosk frontend
cd kiosk_code_structure/frontend
npm install
npm run dev
```
- Log in to the kiosk
- Click "Help Call" button in the footer
- Voice AI modal opens with language matching the kiosk

## Banking Queries Supported

### In English & Hindi:
- **"Check balance"** / **"बैलेंस चेक करें"**
- **"Fund transfer"** / **"फंड ट्रांसफर"**
- **"Loan information"** / **"ऋण जानकारी"**
- **"Fixed deposit rates"** / **"सावधि जमा दर"**
- **"Nearest branch"** / **"निकटतम शाखा"**
- **"Thank you"** / **"धन्यवाद"**

## Browser Compatibility
✅ Chrome / Chromium (Full support)  
✅ Edge (Full support)  
✅ Firefox (Partial - speech recognition may vary)  
❌ Safari (Limited speech recognition support)  
❌ IE11 (Not supported)

## Architecture Diagram

```
Kiosk Frontend (React)
    ↓
[User Login] → [Footer Navigation]
    ↓
[Help Call Button]
    ↓
[VoiceAssistant Modal Component]
    ↓
Browser SpeechRecognition ← → Browser SpeechSynthesis
    ↓
    Demo Response Engine
    (Keyword-based banking responses)
```

## Customization Guide

### Adding More Languages
1. Edit `/kiosk_code_structure/frontend/src/translation.json` to add language codes
2. Update `VoiceAssistant.jsx`:
   ```javascript
   // Add language responses in getAssistantReply()
   if (currentLang === 'ta') {
       if (normalized.includes('balance')) {
           return 'உங்கள் தற்போதைய சாகுபடி ₹24,850 ஆகும்.';
       }
   }
   ```
3. Update `app.js` to include new language in the recognition logic

### Changing Banking Responses
Edit `getAssistantReply()` function in:
- `AI_voice_agent_for_call_center/frontend/app.js` (standalone)
- `kiosk_code_structure/frontend/src/components/VoiceAssistant.jsx` (kiosk modal)

### Styling the Voice Modal
Edit `VoiceAssistant.jsx` to match corporate branding:
- `from-slate-900 to-slate-800` → Change gradient colors
- `bg-blue-600` → Change button colors
- `shadow-2xl` → Adjust shadows

## Technical Implementation

### Speech Recognition Setup
```javascript
recognition.lang = currentLanguage === 'hi' ? 'hi-IN' : 'en-IN';
recognition.interimResults = true;  // Show words as user speaks
recognition.continuous = false;     // Stop after user finishes
```

### Speech Synthesis Setup
```javascript
utterance.lang = currentLanguage === 'hi' ? 'hi-IN' : 'en-IN';
utterance.rate = 1;      // Speed
utterance.pitch = 1;     // Tone
```

## Known Limitations
- Responses are pre-programmed (not AI-generated)
- Accuracy depends on ambient noise
- Hindi recognition may require clearer speech
- No persistent chat history between sessions

## Future Enhancements
1. ✨ Connect to real banking APIs for live data
2. 🔄 Add more Indian languages (Marathi, Tamil, Telugu, etc.)
3. 🧠 Integrate with actual LLM for dynamic responses
4. 📊 Add feedback/rating system for responses
5. 🔐 Session management and encryption
6. 📱 Mobile responsive design improvements

## Troubleshooting

**Voice not recognized?**
- Check browser microphone permissions
- Use Chrome or Edge (best support)
- Speak clearly in the selected language

**No audio output?**
- Check browser speaker volume
- Refresh the page to restart
- Check browser console for errors (F12)

**Language not changing?**
- Refresh the page
- Select language before clicking mic first time
- Use Chrome DevTools to check `currentLanguage` variable

## Support & Issues
For bugs or feature requests, please update:
- `AI_voice_agent_for_call_center/frontend/app.js` (standalone)
- `kiosk_code_structure/frontend/src/components/VoiceAssistant.jsx` (kiosk)

---

**Version:** 1.0 (Multilingual, Free, Browser-Based)  
**Last Updated:** May 2026
