// src/components/features/ai/VoiceAssistantModal.jsx
import React, { useState, useEffect } from 'react';
import { X, Mic, Volume2, User, Loader2 } from 'lucide-react';
import BaseModal from '../../common/BaseModal';
import useVoiceAssistant from '../../../hooks/useVoiceAssistant'; // Import your logic hook

export default function VoiceAssistantModal({ isOpen, onClose, t, languageCode = 'en-IN', showToast, accountNumber = null, balance = 0, onBlockCard = null, onUnblockCard = null, cardStatus = 'Active' }) {
  const { isListening, transcript, aiResponse, isThinking, toggleVoice } = useVoiceAssistant(languageCode, showToast, accountNumber, balance, onBlockCard, onUnblockCard, cardStatus);  return (
    <BaseModal isOpen={isOpen} onClose={onClose} title={t?.help_call || "UnionEase AI"}>
      <div className="flex flex-col items-center py-4">
        
        {/* Chat Display Area */}
        <div className="w-full h-64 bg-gray-50 rounded-2xl border border-gray-100 p-4 mb-6 overflow-y-auto flex flex-col gap-4">
          
          {/* User's Transcript Bubble */}
          {transcript && (
            <div className="flex items-end gap-2 self-end max-w-[85%]">
              <div className="bg-blue-600 text-white p-3 rounded-2xl rounded-br-none shadow-sm text-sm">
                {transcript}
              </div>
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-blue-700" />
              </div>
            </div>
          )}

          {/* AI's Thinking State */}
          {isThinking && (
            <div className="flex items-end gap-2 self-start max-w-[85%]">
              <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center shrink-0">
                <Volume2 className="w-4 h-4 text-gray-600" />
              </div>
              <div className="bg-white border border-gray-200 text-gray-800 p-3 rounded-2xl rounded-bl-none shadow-sm text-sm flex gap-2 items-center">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600" /> Thinking...
              </div>
            </div>
          )}

          {/* AI's Response Bubble */}
          {aiResponse && !isThinking && (
            <div className="flex items-end gap-2 self-start max-w-[85%]">
              <div className="w-6 h-6 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center shrink-0 shadow-md">
                <span className="text-[10px] text-white font-bold">AI</span>
              </div>
              <div className="bg-white border border-gray-200 text-gray-800 p-3 rounded-2xl rounded-bl-none shadow-sm text-sm">
                {aiResponse}
              </div>
            </div>
          )}
        </div>

        {/* The Big Microphone Button */}
        <button
          onClick={toggleVoice} // Call the hook's function!
          disabled={isListening || isThinking}
          className={`relative flex items-center justify-center w-20 h-20 rounded-full shadow-2xl transition-all duration-300 ${
            isListening 
              ? 'bg-red-500 scale-110 shadow-red-500/40 animate-pulse' 
              : 'bg-blue-600 hover:bg-blue-700 hover:scale-105 shadow-blue-500/30'
          }`}
        >
          <Mic className={`w-8 h-8 text-white ${isListening ? 'animate-bounce' : ''}`} />
          {isListening && <div className="absolute inset-0 rounded-full border-4 border-red-400 animate-ping opacity-75"></div>}
        </button>
        
        <p className="mt-4 font-bold text-gray-600 text-sm">
          {isListening ? "Listening..." : "Tap to Speak"}
        </p>

      </div>
    </BaseModal>
  );
}