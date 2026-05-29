// src/components/common/Loader.jsx
import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Loader({ text = "Processing..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-blue-600 w-full">
      <Loader2 className="w-10 h-10 animate-spin mb-3" />
      <p className="font-bold text-gray-500">{text}</p>
    </div>
  );
}