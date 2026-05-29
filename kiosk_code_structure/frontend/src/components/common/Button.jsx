// src/components/common/Button.jsx
import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Button({ children, onClick, type = 'button', variant = 'primary', isLoading = false, className = '', ...props }) {
  const baseStyle = "flex justify-center items-center gap-2 py-3 px-4 rounded-xl font-bold transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed w-full";
  
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/20",
    secondary: "bg-gray-100 text-gray-800 hover:bg-gray-200",
    danger: "bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/20"
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isLoading || props.disabled}
      className={`${baseStyle} ${variants[variant]} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
      {children}
    </button>
  );
}