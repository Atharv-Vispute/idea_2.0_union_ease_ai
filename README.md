# [Your Project Name]
Replace with your project name. Example: # SentinelAI — Insider Fraud Detection System

## Problem Statement
Write one sentence identifying which Union Bank problem statement you are addressing and what your solution does.

Example:
This project addresses PS1: AI-Driven Early Warning System for Internal & Privileged User Fraud. SentinelAI monitors simulated bank employee activity logs and uses machine learning to detect anomalous behaviour in real time.

## Live Demo
Provide your Streamlit / web app / Colab link here.

🔗 Live Demo: [https://youtube//]
🎥 Demo Video: [https://youtube//]

If no live deployment: 'Run locally using instructions below.'

## Tech Stack
List every major technology used:
React + Vite
Node.js + Express
JavaScript (ES6+)
Tailwind CSS
Web Speech API (speech recognition + synthesis)
Local AI intent/chat helper modules
Lucide-react icons
Browser session + M-PIN lock handling
JSON-backed demo banking routes

## How to Run Locally
Step-by-step instructions:

Clone the repo: git clone https://github.com/your-team/unionease-ai
Open the frontend folder: cd kiosk_code_structure/frontend
Install frontend dependencies: npm install
Start the frontend: npm run dev
In a second terminal, open the backend folder: cd kiosk_code_structure/backend
Install backend dependencies: npm install
Start the backend server: npm start (or node src/index.js)
Open your browser at the Vite URL shown in the terminal (typically http://localhost:5173)

Open AI_voice_agent_for_call_center/backend
Install Python dependencies:
pip install -r requirements.txt
Create and configure environment variables:
 .env
Fill in your Deepgram, ElevenLabs, and Gemini API keys
Start the backend:\
python main.py
Open the frontend:
serve it with python -m http.server 3000 inside frontend


## Project Structure

- `/kiosk_code_structure/frontend`
  - React + Vite kiosk UI
  - voice assistant modal, banking pages, hooks, AI helper modules

- `/kiosk_code_structure/backend`
  - Express API routes and controllers
  - card/block status, authentication, complaints, loans, statements

- `/kiosk_code_structure/kiosk_ai`
  - experimental kiosk AI utilities
  - speech-to-text, text-to-speech, chatbot, fraud detection

- `/AI_voice_agent_for_call_center`
  - call center voice AI
  - FastAPI backend with Deepgram/Gemini/ElevenLabs integration
  - frontend static UI for voice bot

- `/README.md`
  - project overview, setup, tech stack, and documentation

## Dataset
Describe the data used:

Demo data is synthetic and meant for kiosk banking workflows
Includes sample account info, transaction history, card status, loan requests, and complaint records
Simulates common kiosk interactions like balance checks, card block/unblock, mini statements, and loan inquiries
No real customer data is used; the dataset is for UI and feature demonstration only

## Model Performance (on Synthetic Test Set)
This project does not use a production ML model; it uses demo data and rule-based AI intent matching.
Example performance note:
Demo voice assistant and kiosk workflows were validated on simulated banking interactions.
Response accuracy for core intents (balance, card block/unblock, loans, complaints) is estimated at 80–90% in controlled tests.

Note: These results are on synthetic data. Performance on real bank data would require re-training and fine-tuning.

## Known Limitations
Be honest — evaluators respect honesty:

The kiosk AI is rule-based and uses simple intent matching, not a full NLP model.
Voice recognition depends on browser Web Speech API support and may vary by device/language.
The demo backend uses sample data and stubbed routes, not real bank systems.
Session security and M-PIN flow are simulated for demo purposes.
Production readiness requires real data, stronger authentication, and robust AI model training.

## Team
List team members and their contributions:

[Atharv Avinash Vispute] — Team leader and bakend devloper 
[jagdish sonawane ] — AI (Multiligual and Interaactive) + STT + TTS
[Piyush Prashant Savale] — Frontend and Backend Integration

## Contact
For any queries about this submission:
Team Name: Uniontrust AI
Institute: Karmaveer Adv. Baburao Ganpatrao Thakare College of Engineering
Email: visputeatharvvispute@gmail.com
iDEA 2.0 Phase 2 Submission
