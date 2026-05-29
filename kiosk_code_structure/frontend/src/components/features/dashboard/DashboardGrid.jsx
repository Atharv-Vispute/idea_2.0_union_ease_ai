import React from 'react';

export default function DashboardGrid({ handleTileClick, t }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {[
        { id: 'Account Summary', label: t.Account_Summary, icon: "💰" },
        { id: 'statement', label: t.mini_stmt, icon: "📋" },
        { id: 'transfer', label: t.fund_transfer, icon: "💸" },
        { id: 'block', label: t.block_card, icon: "🔒" },
        { id: 'fd', label: t.open_fd, icon: "🏛️" },
        { id: 'complaint', label: t.reg_complaint, icon: "📝" },
        { id: 'Loan', label: t.loan, icon: "🤖" },
        { id: 'Account Modification', label: t.account_modification, icon: "⚙️" }
      ].map((item, idx) => (
        <button 
          key={idx} 
          onClick={() => handleTileClick(item.id)}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex flex-col items-center justify-center gap-3 hover:shadow-md hover:border-red-200 transition-all"
        >
          <span className="text-3xl">{item.icon}</span>
          <span className="font-bold text-gray-700 text-center">{item.label}</span>
        </button>
      ))}
    </div>
  );
}