// src/components/common/BaseModal.jsx
import React from 'react';
import { X } from 'lucide-react';

export default function BaseModal({ isOpen, onClose, title, children }) {
  // If the modal isn't supposed to be open, don't render anything
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
        
        {/* Modal Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close modal"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Modal Content (Your forms, summaries, etc. will inject here) */}
        <div>
          {children}
        </div>
        
      </div>
    </div>
  );
}