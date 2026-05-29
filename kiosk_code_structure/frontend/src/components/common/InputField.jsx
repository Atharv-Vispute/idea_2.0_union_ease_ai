// src/components/common/InputField.jsx
import React from 'react';

export default function InputField({ label, error, ...props }) {
  return (
    <div className="flex flex-col w-full mb-4">
      {label && (
        <label className="text-sm font-bold text-gray-700 mb-1.5">{label}</label>
      )}
      
      <input
        className={`w-full border-2 rounded-xl px-4 py-3.5 outline-none transition-all font-medium ${
          error 
            ? 'border-red-400 focus:ring-4 focus:ring-red-400/10' 
            : 'border-gray-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10'
        }`}
        {...props}
      />
      
      {error && (
        <span className="text-xs font-bold text-red-500 mt-1.5">{error}</span>
      )}
    </div>
  );
}